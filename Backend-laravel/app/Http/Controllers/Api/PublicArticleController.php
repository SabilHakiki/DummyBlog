<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PublicArticleController extends Controller
{
    public function index(Request $request)
    {
        $query = Post::query()
            ->with(['author:id,name,avatar', 'category:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('status', 'published');

        $query->when($request->filled('search'), function ($query) use ($request) {
            $query->where('title', 'like', '%' . $request->search . '%');
        });

        $query->when($request->filled('category'), function ($query) use ($request) {
            $query->whereHas('category', function ($query) use ($request) {
                $query->where('slug', $request->category);
            });
        });

        $articles = $query->latest()
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString()
            ->through(fn(Post $post) => [
                'id' => $post->id,
                'slug' => $post->slug,
                'title' => $post->title,
                'excerpt' => $this->makeExcerpt($post->body),
                'image' => $post->image,
                'category' => $post->category,
                'author' => $post->author,
                'created_at' => $post->created_at,
                'comments_count' => $post->comments_count,
                'likes_count' => $post->likes_count,
                'bookmarks_count' => $post->bookmarks_count,
            ]);

        return response()->json($articles);
    }

    // Terima slug, tapi id lama tetap didukung supaya link lama tidak rusak
    public function show(string $key)
    {
        $post = $this->findPublishedPost($key)
            ->load(['author:id,name,avatar', 'category:id,name,slug'])
            ->loadCount([
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ]);

        return response()->json([
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $post->title,
            'body' => $post->body,
            'image' => $post->image,
            'category' => $post->category,
            'author' => $post->author,
            'created_at' => $post->created_at,
            'likes_count' => $post->likes_count,
            'bookmarks_count' => $post->bookmarks_count,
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

    private function makeExcerpt(string $html, int $limit = 160): string
    {
        // Ganti tag dengan spasi supaya kata antarparagraf tidak menyatu
        $text = preg_replace('/<[^>]*>/', ' ', $html);
        $text = html_entity_decode($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/', ' ', $text));

        return Str::limit($text, $limit);
    }
}
