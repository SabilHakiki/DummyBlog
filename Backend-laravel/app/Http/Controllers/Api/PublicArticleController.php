<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\UserResource;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;
use App\Models\User;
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
            'author' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:latest,popular,oldest'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('status', 'published');

        $query->when($validated['search'] ?? null, function ($query, $search) {
            $term = trim($search);
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $term) . '%';
            $query->where(function ($query) use ($like) {
                $query->where('title', 'like', $like)
                    ->orWhere('body', 'like', $like)
                    ->orWhereHas('author', fn($q) => $q->where('name', 'like', $like)->orWhere('username', 'like', $like))
                    ->orWhereHas('category', fn($q) => $q->where('name', 'like', $like));
            });
        });

        $query->when($validated['category'] ?? null, function ($query, $category) {
            $query->whereHas('category', fn($q) => $q->where('slug', $category));
        });

        $query->when($validated['author'] ?? null, function ($query, $author) {
            $query->whereHas('author', fn($q) => $q->where('username', $author));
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
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('status', 'published')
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
            ->load(['author:id,name,username,avatar,bio,headline,website,github,twitter,linkedin,location,created_at', 'category:id,name,slug'])
            ->loadCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ]);

        $request->attributes->set('include_body', true);
        return new ArticleResource($post);
    }

    public function author(string $username)
    {
        $author = User::query()
            ->where('username', $username)
            ->withCount(['posts as published_posts_count' => fn($q) => $q->where('status', 'published')])
            ->firstOrFail();

        $totalViews = (int) Post::where('author_id', $author->id)->where('status', 'published')->sum('views_count');
        $totalLikes = (int) PostReaction::where('type', PostReaction::LIKE)
            ->whereHas('post', fn($q) => $q->where('author_id', $author->id)->where('status', 'published'))
            ->count();
        $author->total_views = $totalViews;
        $author->total_likes = $totalLikes;

        $articles = Post::query()
            ->with(['author:id,name,username,avatar,bio,headline', 'category:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('author_id', $author->id)
            ->where('status', 'published')
            ->latest()
            ->paginate(9)
            ->withQueryString();

        return response()->json([
            'author' => (new UserResource($author))->resolve(),
            'articles' => ArticleResource::collection($articles)->response()->getData(true),
        ]);
    }

    private function findPublishedPost(string $key)
    {
        $query = Post::where('status', 'published');

        if (ctype_digit($key)) {
            $query->where(function ($query) use ($key) {
                $query->where('slug', $key)->orWhere('id', $key);
            });
        } else {
            $query->where('slug', $key);
        }

        return $query->firstOrFail();
    }

    private function recordView(Request $request, Post $post): void
    {
        $token = $request->header('X-View-Token');
        $token = is_string($token) ? trim(Str::limit($token, 100, '')) : '';
        $token = $token !== '' ? $token : null;

        $alreadyViewed = $token !== null
            && $post->views()->where('view_token', $token)->exists();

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
            'posts' => fn($query) => $query->where('status', 'published'),
        ])->orderBy('name')->get();

        return response()->json(
            $categories
                ->filter(fn(Category $category) => $category->posts_count > 0)
                ->map(fn(Category $category) => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'posts_count' => $category->posts_count,
                ])
                ->values()
        );
    }
}
