<?php

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Halaman auth/statik. Proses login, register, dan CRUD artikel/kategori
// ditangani oleh frontend React melalui routes/api.php.
Route::view('/login', 'login.index')->name('login');
Route::view('/register', 'register.index')->name('register');

Route::get('/', function () {
    return view('home', [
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
        'title' => 'About Us',
    ]);
});

Route::get('/contact', function () {
    return view('contact', [
        'title' => 'Contact',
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

Route::get('/dashboard/authors', function () {
    return view('dashboard.authors', [
        'title' => 'Authors',
        'authors' => User::withCount('posts')
            ->latest()
            ->paginate(12),
    ]);
})->middleware(['auth', 'admin']);
