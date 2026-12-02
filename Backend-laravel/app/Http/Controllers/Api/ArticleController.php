<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Resources\ArticleResource;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Stevebauman\Purify\Facades\Purify;

class ArticleController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:draft,published'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'sort' => ['nullable', 'in:title,status,created_at,views_count'],
            'direction' => ['nullable', 'in:asc,desc'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Post::query()->with(['author:id,name,username,avatar', 'category:id,name,slug']);

        $user = $request->user();
        if ($user?->isAuthor()) {
            $query->where('author_id', $user->id);
        }

        $query->when($validated['search'] ?? null, function ($query, $search) {
            $term = trim($search);
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $term) . '%';
            $query->where(function ($query) use ($like) {
                $query->where('title', 'like', $like)->orWhere('body', 'like', $like);
            });
        });
        $query->when($validated['status'] ?? null, fn($query, $status) => $query->where('status', $status));
        $query->when($validated['category_id'] ?? null, fn($query, $categoryId) => $query->where('category_id', $categoryId));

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

        $article->load(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug']);
        $request->attributes->set('include_body', true);
        return new ArticleResource($article);
    }

    public function store(StoreArticleRequest $request)
    {
        $validated = $request->validated();

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('articles', 'public');
        }

        $article = Post::create([
            'title' => $validated['title'],
            'author_id' => $request->user()->id,
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'image' => $imagePath,
        ]);

        $article->load(['author:id,name,username,avatar', 'category:id,name,slug']);

        $request->attributes->set('include_body', true);
        return (new ArticleResource($article))
            ->additional(['message' => 'Article berhasil dibuat'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateArticleRequest $request, Post $article)
    {
        $validated = $request->validated();

        $imagePath = $article->image;
        if ($request->hasFile('image')) {
            $newPath = $request->file('image')->store('articles', 'public');
            if ($article->image && ! filter_var($article->image, FILTER_VALIDATE_URL)) {
                Storage::disk('public')->delete($article->image);
            }
            $imagePath = $newPath;
        }

        $article->update([
            'title' => $validated['title'],
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'image' => $imagePath,
        ]);

        $article->load(['author:id,name,username,avatar', 'category:id,name,slug']);

        $request->attributes->set('include_body', true);
        return (new ArticleResource($article))->additional([
            'message' => 'Article berhasil diperbarui',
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

        $query = Post::onlyTrashed()->with(['author:id,name,username,avatar', 'category:id,name,slug']);

        if ($user->isAuthor()) {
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
}
