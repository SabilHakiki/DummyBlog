<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Category;

class DashboardController extends Controller
{
    public function index()
    {
        $totalArticles = Post::count();

        $publishedArticles = Post::where('status', 'published')->count();

        $draftArticles = Post::where('status', 'draft')->count();

        $totalCategories = Category::count();

        $recentArticles = Post::with(['author', 'category'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'total_articles' => $totalArticles,
            'published_articles' => $publishedArticles,
            'draft_articles' => $draftArticles,
            'total_categories' => $totalCategories,
            'recent_articles' => $recentArticles,
        ]);
    }
}
