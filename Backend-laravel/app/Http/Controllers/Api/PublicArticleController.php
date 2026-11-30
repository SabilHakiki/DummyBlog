<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
            ->through(fn(Post $post) => $this->articlePayload($post));

        return response()->json($articles);
    }

    // Artikel teratas dihitung dari jumlah dibaca + like/bookmark/komentar.
    public function popular()
    {
        $articles = Post::query()
            ->with(['author:id,name,avatar', 'category:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->where('status', 'published')
            ->get()
            ->sortByDesc(fn(Post $post) => $post->popularityScore())
            ->take(5)
            ->map(fn(Post $post) => $this->articlePayload($post))
            ->values();

        return response()->json($articles);
    }

    // Terima slug, tapi id lama tetap didukung supaya link lama tidak rusak
    public function show(Request $request, string $key)
    {
        $post = $this->findPublishedPost($key);
        $this->recordView($request, $post);

        $post->refresh()
            ->load(['author:id,name,avatar', 'category:id,name,slug'])
            ->loadCount([
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ]);

        return response()->json(array_merge(
            $this->articlePayload($post),
            ['body' => $post->body],
        ));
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

    private function articlePayload(Post $post): array
    {
        return [
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $post->title,
            'excerpt' => $this->makeExcerpt($post->body),
            'image' => $post->image,
            'category' => $post->category,
            'author' => $post->author,
            'created_at' => $post->created_at,
            'comments_count' => (int) ($post->comments_count ?? 0),
            'likes_count' => (int) ($post->likes_count ?? 0),
            'bookmarks_count' => (int) ($post->bookmarks_count ?? 0),
            'views_count' => (int) ($post->views_count ?? 0),
        ];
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
