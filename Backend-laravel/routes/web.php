<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\RegisterController;
use App\Http\Controllers\ProfileController;
use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/login', [LoginController::class, 'index'])->name('login');
Route::post('/login', [LoginController::class, 'login']);

Route::post('/logout', [LoginController::class, 'logout'])
    ->middleware('auth');

Route::get('/register', [RegisterController::class, 'index']);
Route::post('/register', [RegisterController::class, 'regist']);

Route::get('/', function () {
    return view('Home', [
        'title' => 'Home',
        'totalArticles' => Post::count(),
        'publishedArticles' => Post::where('status', 'published')->count(),
        'draftArticles' => Post::where('status', 'draft')->count(),
        'totalCategories' => Category::count(),
        'recentArticles' => Post::with(['author', 'category'])
            ->latest()
            ->take(5)
            ->get(),
    ]);
});

Route::get('/about', function () {
    return view('about', [
        'title' => 'About Us'
    ]);
});

Route::get('/posts', function () {
    return view('posts', [
        'title' => 'Articles',
        'posts' => Post::filter(
            request(['search', 'category', 'author'])
        )
            ->latest()
            ->paginate(9)
            ->withQueryString(),
    ]);
});

Route::get('/posts/{post}', function (Post $post) {
    return view('post', [
        'title' => 'Single Post',
        'post' => $post,
    ]);
});

Route::get('/author/{user:username}', function (User $user) {
    return view('posts', [
        'title' => count($user->posts) . ' Article by ' . $user->name,
        'posts' => $user->posts,
    ]);
});

Route::get('/category/{category:slug}', function (Category $category) {
    return view('posts', [
        'title' => 'Article Categories: ' . $category->name,
        'posts' => $category->posts,
    ]);
});

Route::get('/contact', function () {
    return view('contact', [
        'title' => 'Contact'
    ]);
});

Route::get('/dashboard', function () {

    $user = Auth::user();
    $query = Post::query();

    if ($user->role === 'author') {
        $query->where('author_id', $user->id);
    }

    return view('dashboard', [
        'title' => 'Dashboard',
        'totalArticles' => (clone $query)->count(),
        'publishedArticles' => (clone $query)
            ->where('status', 'published')
            ->count(),
        'draftArticles' => (clone $query)
            ->where('status', 'draft')
            ->count(),
        'totalCategories' => Category::count(),
        'recentArticles' => (clone $query)
            ->with(['author', 'category'])
            ->latest()
            ->take(5)
            ->get(),
    ]);
})->middleware('auth');


// ARTICLE
Route::resource('/dashboard/articles', ArticleController::class)
    ->middleware('auth');

Route::get('/dashboard/trash', [ArticleController::class, 'trash'])
    ->middleware('auth');

Route::patch('/dashboard/{article}/restore', [ArticleController::class, 'restore'])
    ->middleware('auth');

Route::delete('/dashboard/{article}/force-delete', [ArticleController::class, 'forceDelete'])
    ->middleware('auth');


// AUTHOR
Route::get('/dashboard/authors', function () {
    return view('dashboard.authors', [
        'title' => 'Authors',
        'authors' => User::withCount('posts')
            ->latest()
            ->paginate(12),
    ]);
});


Route::middleware(['auth', 'admin'])->group(function () {
    // CATEGORY 
    Route::resource('/categories', CategoryController::class)
        ->middleware('auth');
});


Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'show'])
        ->name('profile.show');

    Route::get('/setting', [ProfileController::class, 'edit'])
        ->name('profile.edit');

    Route::put('/setting', [ProfileController::class, 'update'])
        ->name('profile.update');

    Route::put('/setting/password', [ProfileController::class, 'updatePassword'])
        ->name('profile.password');
});
