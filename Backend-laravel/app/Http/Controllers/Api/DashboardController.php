<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;

class DashboardController extends Controller
{
    public function index()
    {
        $totalArticles = Post::count();
        $publishedArticles = Post::where('status', 'published')->count();
        $draftArticles = Post::where('status', 'draft')->count();
        $totalCategories = Category::count();

        $totalViews = PostView::count();
        $totalLikes = PostReaction::where('type', PostReaction::LIKE)->count();
        $totalBookmarks = PostReaction::where('type', PostReaction::BOOKMARK)->count();

        $today = now()->startOfDay();
        $viewsByDate = PostView::query()
            ->where('viewed_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('date(viewed_at) as view_date, count(*) as total')
            ->groupBy('view_date')
            ->pluck('total', 'view_date');

        $viewsTrend = collect(range(6, 0))
            ->map(function ($daysAgo) use ($today, $viewsByDate) {
                $date = $today->copy()->subDays($daysAgo);

                return [
                    'date' => $date->toDateString(),
                    'total' => (int) ($viewsByDate[$date->toDateString()] ?? 0),
                ];
            })
            ->values();

        $viewsByCategory = Post::query()
            ->with('category:id,name')
            ->get(['id', 'category_id', 'views_count'])
            ->groupBy('category_id')
            ->map(function ($posts) {
                return [
                    'name' => $posts->first()->category?->name ?? 'Tanpa kategori',
                    'total' => (int) $posts->sum('views_count'),
                ];
            })
            ->sortByDesc('total')
            ->values();

        $popularArticles = Post::query()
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
            ->map(fn(Post $post) => [
                'id' => $post->id,
                'slug' => $post->slug,
                'title' => $post->title,
                'image' => $post->image,
                'created_at' => $post->created_at,
                'views_count' => (int) $post->views_count,
                'likes_count' => (int) $post->likes_count,
                'bookmarks_count' => (int) $post->bookmarks_count,
                'comments_count' => (int) $post->comments_count,
            ])
            ->values();

        $recentArticles = Post::with(['author', 'category'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
            ])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'total_articles' => $totalArticles,
            'published_articles' => $publishedArticles,
            'draft_articles' => $draftArticles,
            'total_categories' => $totalCategories,
            'total_views' => $totalViews,
            'total_likes' => $totalLikes,
            'total_bookmarks' => $totalBookmarks,
            'views_trend' => $viewsTrend,
            'views_by_category' => $viewsByCategory,
            'popular_articles' => $popularArticles,
            'recent_articles' => $recentArticles,
        ]);
    }
}
