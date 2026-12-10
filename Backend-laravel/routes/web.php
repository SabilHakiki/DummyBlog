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
        'publishedArticles' => Post::visiblePublished()->count(),
        'draftArticles' => Post::where('status', 'draft')->count(),
        'totalCategories' => Category::count(),
        'recentArticles' => Post::with(['author', 'category'])
            ->visiblePublished()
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
            request(['search', 'category', 'author', 'tag'])
        )
            ->visiblePublished()
            ->latest()
            ->paginate(9)
            ->withQueryString(),
    ]);
});

Route::get('/posts/{post}', function (string $post) {
    // Hanya artikel terpublikasi yang boleh dibuka publik lewat Blade.
    $postModel = Post::visiblePublished()
        ->where(function ($query) use ($post) {
            $query->where('slug', $post);
            if (ctype_digit($post)) {
                $query->orWhere('id', $post);
            }
        })
        ->with(['author', 'category', 'tags'])
        ->firstOrFail();

    return view('post', [
        'title' => 'Single Post',
        'post' => $postModel,
    ]);
});

Route::get('/author/{user:username}', function (User $user) {
    $posts = $user->posts()->visiblePublished()->latest()->get();

    return view('posts', [
        'title' => $posts->count() . ' Article by ' . $user->name,
        'posts' => $posts,
    ]);
});

Route::get('/category/{category:slug}', function (Category $category) {
    return view('posts', [
        'title' => 'Article Categories: ' . $category->name,
        'posts' => $category->posts()->visiblePublished()->latest()->get(),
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

Route::get('/sitemap.xml', function () {
    $frontend = rtrim(config('app.frontend_url'), '/');
    $posts = Post::visiblePublished()->latest()->get(['id', 'slug', 'updated_at']);

    $urls = collect([
        ['loc' => $frontend.'/blog', 'lastmod' => now()->toDateString()],
    ])->merge($posts->map(fn (Post $post) => [
        'loc' => $frontend.'/blog/'.$post->slug,
        'lastmod' => ($post->updated_at ?? now())->toDateString(),
    ]));

    $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n"
        .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
    foreach ($urls as $url) {
        $xml .= '  <url><loc>'.e($url['loc']).'</loc><lastmod>'.$url['lastmod'].'</lastmod></url>'."\n";
    }
    $xml .= '</urlset>';

    return response($xml, 200, ['Content-Type' => 'application/xml']);
});

Route::get('/rss', function () {
    $frontend = rtrim(config('app.frontend_url'), '/');
    $posts = Post::visiblePublished()->with('author:id,name')->latest()->take(20)->get();

    $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n"
        .'<rss version="2.0"><channel>'
        .'<title>DummyBlog</title>'
        .'<link>'.e($frontend.'/blog').'</link>'
        .'<description>Artikel terbaru DummyBlog</description>';

    foreach ($posts as $post) {
        $link = $frontend.'/blog/'.$post->slug;
        $xml .= '<item>'
            .'<title>'.e($post->title).'</title>'
            .'<link>'.e($link).'</link>'
            .'<guid>'.e($link).'</guid>'
            .'<pubDate>'.($post->published_at ?? $post->created_at)?->toRfc2822String().'</pubDate>'
            .'<description>'.e($post->excerpt ?: \App\Http\Resources\ArticleResource::excerpt((string) $post->body)).'</description>'
            .'</item>';
    }

    $xml .= '</channel></rss>';

    return response($xml, 200, ['Content-Type' => 'application/rss+xml']);
});
