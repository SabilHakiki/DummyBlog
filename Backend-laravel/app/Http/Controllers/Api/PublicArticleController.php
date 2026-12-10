<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\UserResource;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PublicArticleController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'tag' => ['nullable', 'string', 'max:100'],
            'author' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:latest,popular,oldest'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->visiblePublished();

        $query->when($validated['search'] ?? null, function ($query, $search) {
            $term = trim($search);
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $term) . '%';
            $query->where(function ($query) use ($like) {
                $query->where('title', 'like', $like)
                    ->orWhere('body', 'like', $like)
                    ->orWhereHas('author', fn ($q) => $q->where('name', 'like', $like)->orWhere('username', 'like', $like))
                    ->orWhereHas('category', fn ($q) => $q->where('name', 'like', $like))
                    ->orWhereHas('tags', fn ($q) => $q->where('name', 'like', $like));
            });
        });

        $query->when($validated['category'] ?? null, function ($query, $category) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        });

        $query->when($validated['tag'] ?? null, function ($query, $tag) {
            $query->whereHas('tags', fn ($q) => $q->where('slug', $tag));
        });

        $query->when($validated['author'] ?? null, function ($query, $author) {
            $query->whereHas('author', fn ($q) => $q->where('username', $author));
        });

        $sort = $validated['sort'] ?? 'latest';
        if ($sort === 'popular') {
            $query->orderByDesc('views_count')->orderByDesc('likes_count')->orderByDesc('created_at');
        } elseif ($sort === 'oldest') {
            $query->oldest()->orderBy('id');
        } else {
            $query->latest()->orderByDesc('id');
        }

        $articles = $query->paginate(9)->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function popular()
    {
        $articles = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->visiblePublished()
            ->orderByRaw('(views_count + (likes_count * 3) + (bookmarks_count * 2) + (comments_count * 2)) desc')
            ->orderByDesc('views_count')
            ->limit(5)
            ->get();

        return ArticleResource::collection($articles);
    }

    public function show(Request $request, string $key)
    {
        $post = $this->findPublishedPost($key);
        $this->recordView($request, $post);

        $post->refresh()
            ->load(['author:id,name,username,avatar,bio,headline,website,github,twitter,linkedin,location,created_at', 'category:id,name,slug', 'tags:id,name,slug'])
            ->loadCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', PostReaction::BOOKMARK),
            ]);

        $request->attributes->set('include_body', true);
        $request->attributes->set('canonical_slug', $post->slug);
        return new ArticleResource($post);
    }

    public function related(string $key)
    {
        $post = $this->findPublishedPost($key);
        $tagIds = $post->tags()->pluck('tags.id');

        $articles = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->visiblePublished()
            ->where('id', '!=', $post->id)
            ->where(function ($query) use ($post, $tagIds) {
                $query->where('category_id', $post->category_id);
                if ($tagIds->isNotEmpty()) {
                    $query->orWhereHas('tags', fn ($q) => $q->whereIn('tags.id', $tagIds));
                }
            })
            ->orderByDesc('views_count')
            ->latest()
            ->limit(3)
            ->get();

        return ArticleResource::collection($articles);
    }

    public function author(string $username)
    {
        $author = User::query()
            ->where('username', $username)
            ->withCount([
                'followers',
                'posts as published_posts_count' => fn ($q) => $this->applyVisible($q),
            ])
            ->firstOrFail();

        $visiblePostIds = Post::where('author_id', $author->id)->visiblePublished()->pluck('id');
        $author->total_views = (int) Post::whereIn('id', $visiblePostIds)->sum('views_count');
        $author->total_likes = (int) PostReaction::where('type', PostReaction::LIKE)
            ->whereIn('post_id', $visiblePostIds)
            ->count();

        $articles = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn ($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn ($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('author_id', $author->id)
            ->visiblePublished()
            ->latest()
            ->paginate(9)
            ->withQueryString();

        return response()->json([
            'author' => (new UserResource($author))->resolve(),
            'articles' => ArticleResource::collection($articles)->response()->getData(true),
        ]);
    }

    private function findPublishedPost(string $key): Post
    {
        $query = Post::query()->visiblePublished();

        if (ctype_digit($key)) {
            $post = (clone $query)->where(function ($query) use ($key) {
                $query->where('slug', $key)->orWhere('id', $key);
            })->first();

            if ($post) {
                return $post;
            }
        } else {
            $post = (clone $query)->where('slug', $key)->first();
            if ($post) {
                return $post;
            }
        }

        // Slug lama yang sudah diganti manual tetap menemukan artikelnya.
        $redirectPostId = DB::table('slug_redirects')->where('old_slug', $key)->value('post_id');
        if ($redirectPostId) {
            $post = (clone $query)->find($redirectPostId);
            if ($post) {
                return $post;
            }
        }

        abort(404);
    }

    private function recordView(Request $request, Post $post): void
    {
        $token = $request->header('X-View-Token');
        $token = is_string($token) ? trim(Str::limit($token, 100, '')) : '';

        // Tanpa token tidak dihitung: mencegah bot / muat ulang
        // menggelembungkan angka views.
        if ($token === '') {
            return;
        }

        $alreadyViewed = $post->views()->where('view_token', $token)->exists();

        if ($alreadyViewed) {
            return;
        }

        DB::transaction(function () use ($post, $token) {
            $post->increment('views_count');

            PostView::create([
                'post_id' => $post->id,
                'view_token' => $token,
                'viewed_at' => now(),
            ]);
        });
    }

    public function categories()
    {
        $categories = Category::withCount([
            'posts' => fn ($query) => $this->applyVisible($query),
        ])->orderBy('name')->get();

        return response()->json(
            $categories
                ->filter(fn (Category $category) => $category->posts_count > 0)
                ->map(fn (Category $category) => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'posts_count' => $category->posts_count,
                ])
                ->values()
        );
    }

    public function tags()
    {
        $tags = Tag::withCount([
            'posts' => fn ($query) => $this->applyVisible($query->whereColumn('posts.id', 'post_tag.post_id')),
        ])->orderBy('name')->get();

        return response()->json(
            $tags
                ->filter(fn (Tag $tag) => $tag->posts_count > 0)
                ->map(fn (Tag $tag) => [
                    'id' => $tag->id,
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                    'posts_count' => $tag->posts_count,
                ])
                ->values()
        );
    }

    private function applyVisible(Builder $query): Builder
    {
        $now = now();

        return $query->where(function (Builder $query) use ($now) {
            $query->where(function (Builder $query) use ($now) {
                $query->where('status', 'published')
                    ->where(fn (Builder $q) => $q->whereNull('published_at')->orWhere('published_at', '<=', $now));
            })->orWhere(function (Builder $query) use ($now) {
                $query->where('status', 'scheduled')
                    ->where('published_at', '<=', $now);
            });
        });
    }
}
