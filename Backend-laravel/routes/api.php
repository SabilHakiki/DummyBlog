<?php

use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FollowController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PublicArticleController;
use App\Http\Controllers\Api\ReactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');

Route::middleware('throttle:6,1')->group(function () {
    Route::post('/forgot-password', [PasswordController::class, 'forgot']);
    Route::post('/reset-password', [PasswordController::class, 'reset']);
});

Route::prefix('public')->middleware('throttle:60,1')->group(function () {
    Route::get('/articles', [PublicArticleController::class, 'index'])->name('public.articles.index');
    Route::get('/articles/popular', [PublicArticleController::class, 'popular']);
    Route::get('/articles/{key}/related', [PublicArticleController::class, 'related']);
    Route::get('/articles/{key}', [PublicArticleController::class, 'show'])->name('public.articles.show');
    Route::get('/categories', [PublicArticleController::class, 'categories']);
    Route::get('/tags', [PublicArticleController::class, 'tags']);
    Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1');
    Route::get('/authors/{username}', [PublicArticleController::class, 'author']);
    Route::get('/articles/{key}/comments', [CommentController::class, 'index']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);

    Route::post('/profile', [ProfileController::class, 'update']);
    Route::put('/password', [PasswordController::class, 'update']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    Route::get('/me/reactions', function (Request $request) {
        $reactions = $request->user()->reactions();
        return response()->json([
            'liked' => (clone $reactions)->where('type', 'like')->pluck('post_id')->values(),
            'bookmarked' => (clone $reactions)->where('type', 'bookmark')->pluck('post_id')->values(),
        ]);
    });

    Route::get('/bookmarks', [ReactionController::class, 'bookmarks']);
    Route::post('/articles/{post}/like', [ReactionController::class, 'like']);
    Route::post('/articles/{post}/bookmark', [ReactionController::class, 'bookmark']);

    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::post('/articles/bulk', [ArticleController::class, 'bulk']);
    Route::get('/articles', [ArticleController::class, 'index'])->name('articles.index');
    Route::post('/articles', [ArticleController::class, 'store']);
    Route::post('/authors/{user}/follow', [FollowController::class, 'toggle']);
    Route::get('/authors/{user}/follow', [FollowController::class, 'status']);
    Route::get('/articles/{article}', [ArticleController::class, 'show'])->name('articles.show');
    Route::put('/articles/{article}', [ArticleController::class, 'update']);
    Route::delete('/articles/{article}', [ArticleController::class, 'destroy']);

    Route::get('/trash', [ArticleController::class, 'trash']);
    Route::post('/trash/{id}/restore', [ArticleController::class, 'restore']);
    Route::delete('/trash/{id}', [ArticleController::class, 'forceDelete']);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::middleware('admin')->group(function () {
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
    });

    Route::post('/articles/{id}/comments', [CommentController::class, 'store'])->middleware('throttle:10,1');
    Route::put('/comments/{comment}', [CommentController::class, 'update']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
    Route::get('/admin/comments', [CommentController::class, 'moderation']);
    Route::patch('/comments/{comment}/status', [CommentController::class, 'setStatus']);

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', fn(Request $request) => (new \App\Http\Resources\UserResource($request->user()))->resolve());
});
