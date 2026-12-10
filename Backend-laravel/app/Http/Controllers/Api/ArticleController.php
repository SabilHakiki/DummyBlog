<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Resources\ArticleResource;
use App\Models\Post;
use App\Models\Tag;
use App\Notifications\NewPostNotification;
use App\Services\ImageOptimizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Stevebauman\Purify\Facades\Purify;

class ArticleController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:draft,published,scheduled'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'tag' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:title,status,created_at,views_count,published_at'],
            'direction' => ['nullable', 'in:asc,desc'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Post::query()
            ->with(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', \App\Models\PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', \App\Models\PostReaction::BOOKMARK),
            ]);

        $user = $request->user();
        if (! $user?->isAdmin()) {
            $query->where('author_id', $user->id);
        }

        $query->when($validated['search'] ?? null, function ($query, $search) {
            $term = trim($search);
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $term) . '%';
            $query->where(function ($query) use ($like) {
                $query->where('title', 'like', $like)->orWhere('body', 'like', $like);
            });
        });
        $query->when($validated['status'] ?? null, fn ($query, $status) => $query->where('status', $status));
        $query->when($validated['category_id'] ?? null, fn ($query, $categoryId) => $query->where('category_id', $categoryId));
        $query->when($validated['tag'] ?? null, fn ($query, $tag) => $query->whereHas('tags', fn ($q) => $q->where('slug', $tag)));

        $sort = $validated['sort'] ?? 'created_at';
        $direction = $validated['direction'] ?? 'desc';

        $articles = $query->orderBy($sort, $direction)
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function show(Request $request, Post $article)
    {
        $this->authorize('view', $article);

        $article->load(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug', 'tags:id,name,slug']);
        $request->attributes->set('include_body', true);
        return new ArticleResource($article);
    }

    public function store(StoreArticleRequest $request, ImageOptimizer $images)
    {
        $validated = $request->validated();

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $images->store($request->file('image'));
        }

        $article = Post::create([
            'title' => $validated['title'],
            'slug' => $validated['slug'] ?? null,
            'excerpt' => $validated['excerpt'] ?? null,
            'author_id' => $request->user()->id,
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'published_at' => $this->resolvePublishedAt($validated, null),
            'image' => $imagePath,
            'image_alt' => $validated['image_alt'] ?? null,
        ]);

        $this->syncTags($article, $validated['tags'] ?? []);
        $article->load(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug']);

        if ($article->status === 'published') {
            $this->notifyFollowers($article);
        }

        $request->attributes->set('include_body', true);
        return (new ArticleResource($article))
            ->additional(['message' => 'Article berhasil dibuat'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateArticleRequest $request, Post $article, ImageOptimizer $images)
    {
        $validated = $request->validated();
        $wasPublished = $article->status === 'published'
            || ($article->status === 'scheduled' && $article->published_at && $article->published_at->isPast());

        $imagePath = $article->image;
        if ($request->hasFile('image')) {
            $newPath = $images->store($request->file('image'));
            if ($article->image && ! filter_var($article->image, FILTER_VALIDATE_URL)) {
                Storage::disk('public')->delete($article->image);
            }
            $imagePath = $newPath;
        }

        $article->update([
            'title' => $validated['title'],
            'slug' => ($validated['slug'] ?? null) ?: $article->slug,
            'excerpt' => $validated['excerpt'] ?? null,
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'published_at' => $this->resolvePublishedAt($validated, $article),
            'image' => $imagePath,
            'image_alt' => $validated['image_alt'] ?? null,
        ]);

        $this->syncTags($article, $validated['tags'] ?? []);
        $article->load(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug']);

        if (! $wasPublished && $article->status === 'published') {
            $this->notifyFollowers($article);
        }

        $request->attributes->set('include_body', true);
        return (new ArticleResource($article))->additional([
            'message' => 'Article berhasil diperbarui',
        ]);
    }

    public function bulk(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:50'],
            'ids.*' => ['integer', 'exists:posts,id'],
            'action' => ['required', 'in:publish,draft,trash'],
        ]);

        $posts = Post::whereIn('id', $validated['ids'])->get();
        $updated = 0;
        $newlyPublished = [];

        foreach ($posts as $post) {
            if ($validated['action'] === 'trash') {
                if (! $request->user()->can('delete', $post)) {
                    continue;
                }
                $post->delete();
                $updated++;
                continue;
            }

            if (! $request->user()->can('update', $post)) {
                continue;
            }

            $wasPublished = $post->status === 'published';
            if ($validated['action'] === 'publish') {
                $post->update([
                    'status' => 'published',
                    'published_at' => $post->published_at ?? now(),
                ]);
                if (! $wasPublished) {
                    $newlyPublished[] = $post;
                }
            } else {
                $post->update(['status' => 'draft']);
            }
            $updated++;
        }

        foreach ($newlyPublished as $post) {
            $this->notifyFollowers($post);
        }

        return response()->json([
            'message' => "{$updated} artikel diperbarui",
            'updated' => $updated,
        ]);
    }

    public function destroy(Request $request, Post $article)
    {
        $this->authorize('delete', $article);

        $article->delete();

        return response()->json([
            'message' => 'Article berhasil dipindahkan ke Trash',
        ]);
    }

    public function trash(Request $request)
    {
        $user = $request->user();

        $query = Post::onlyTrashed()->with(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug']);

        if (! $user->isAdmin()) {
            $query->where('author_id', $user->id);
        }

        $articles = $query->latest('deleted_at')->paginate(10)->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function restore(Request $request, $id)
    {
        $article = Post::onlyTrashed()->findOrFail($id);
        $this->authorize('restore', $article);

        $article->restore();

        return response()->json([
            'message' => 'Article berhasil dikembalikan',
        ]);
    }

    public function forceDelete(Request $request, $id)
    {
        $article = Post::onlyTrashed()->findOrFail($id);
        $this->authorize('forceDelete', $article);

        if ($article->image && ! filter_var($article->image, FILTER_VALIDATE_URL)) {
            Storage::disk('public')->delete($article->image);
        }

        $article->forceDelete();

        return response()->json([
            'message' => 'Article berhasil dihapus permanen',
        ]);
    }

    private function resolvePublishedAt(array $validated, ?Post $existing): mixed
    {
        $status = $validated['status'] ?? 'draft';

        if ($status === 'scheduled') {
            return $validated['published_at'] ?? $existing?->published_at;
        }

        if ($status === 'published') {
            return $validated['published_at'] ?? $existing?->published_at ?? now();
        }

        return $validated['published_at'] ?? null;
    }

    private function syncTags(Post $post, ?array $tagNames): void
    {
        $names = collect($tagNames ?? [])
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->unique(fn ($name) => Str::slug($name))
            ->take(10)
            ->values();

        $tagIds = $names->map(function (string $name) {
            $slug = Str::slug($name) ?: 'tag';

            return Tag::firstOrCreate(['slug' => $slug], ['name' => $name])->id;
        })->all();

        $post->tags()->sync($tagIds);
    }

    private function notifyFollowers(Post $post): void
    {
        $post->loadMissing('author');
        $followers = $post->author?->followers()->get() ?? collect();

        foreach ($followers as $follower) {
            if ($follower->id !== $post->author_id) {
                $follower->notify(new NewPostNotification($post));
            }
        }
    }
}
