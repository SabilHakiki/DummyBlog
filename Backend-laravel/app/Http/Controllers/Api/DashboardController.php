<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;

class DashboardController extends Controller
{
    public function index()
    {
        $totalArticles = Post::count();
        $publishedArticles = Post::visiblePublished()->count();
        $draftArticles = Post::where('status', 'draft')->count();
        $scheduledArticles = Post::where('status', 'scheduled')->count();
        $totalCategories = Category::count();

        $totalViews = (int) PostView::count();
        $totalLikes = (int) PostReaction::where('type', PostReaction::LIKE)->count();
        $totalBookmarks = (int) PostReaction::where('type', PostReaction::BOOKMARK)->count();

        $today = now()->startOfDay();
        $viewsByDate = PostView::query()
            ->where('viewed_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('date(viewed_at) as view_date, count(*) as total')
            ->groupBy('view_date')
            ->pluck('total', 'view_date');

        $viewsTrend = collect(range(6, 0))->map(function ($daysAgo) use ($today, $viewsByDate) {
            $date = $today->copy()->subDays($daysAgo);
            return [
                'date' => $date->toDateString(),
                'total' => (int) ($viewsByDate[$date->toDateString()] ?? 0),
            ];
        })->values();

        $viewsByCategory = Category::query()
            ->leftJoin('posts', 'posts.category_id', '=', 'categories.id')
            ->selectRaw('categories.id, categories.name, coalesce(sum(posts.views_count), 0) as total')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total')
            ->get()
            ->map(fn($row) => ['name' => $row->name, 'total' => (int) $row->total])
            ->values();

        $popularArticles = Post::query()
            ->with(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug'])
            ->withCount([
                'comments',
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->visiblePublished()
            ->orderByRaw('(views_count + (likes_count * 3) + (bookmarks_count * 2) + (comments_count * 2)) desc')
            ->limit(5)
            ->get();

        $recentArticles = Post::with(['author:id,name,username,avatar', 'category:id,name,slug', 'tags:id,name,slug'])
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
            'scheduled_articles' => $scheduledArticles,
            'total_categories' => $totalCategories,
            'total_views' => $totalViews,
            'total_likes' => $totalLikes,
            'total_bookmarks' => $totalBookmarks,
            'views_trend' => $viewsTrend,
            'views_by_category' => $viewsByCategory,
            'popular_articles' => ArticleResource::collection($popularArticles)->resolve(),
            'recent_articles' => ArticleResource::collection($recentArticles)->resolve(),
        ]);
    }
}
