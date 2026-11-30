<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Stevebauman\Purify\Facades\Purify;

class ArticleController extends Controller
{
    public function index(Request $request)
    {
        $query = Post::with(['author', 'category']);

        $user = Auth::user();

        if ($user?->role === 'author') {
            $query->where('author_id', $user->id);
        }

        // FILTER SEARCH
        $query->when($request->filled('search'), function ($query) use ($request) {
            $query->where('title', 'like', '%' . $request->search . '%');
        });
        $query->when($request->filled('status'), function ($query) use ($request) {
            $query->where('status', $request->status);
        });
        $query->when($request->filled('category_id'), function ($query) use ($request) {
            $query->where('category_id', $request->category_id);
        });

        // SORTIR TABLE
        $sortable = ['title', 'status', 'created_at'];
        $sort = in_array($request->input('sort'), $sortable, true)
            ? $request->input('sort')
            : 'created_at';
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';

        $articles = $query->orderBy($sort, $direction)
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();


        return response()->json($articles);
    }

    public function show(Post $article)
    {
        $user = Auth::user();


        $article->load(['author', 'category']);

        return response()->json($article);
    }

    public function allArticles(Request $request)
    {
        $query = Post::with(['author', 'category']);

        $query->when($request->filled('search'), function ($query) use ($request) {
            $query->where('title', 'like', '%' . $request->search . '%');
        });

        $articles = $query
            ->where('status', 'published')
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return response()->json($articles);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'body' => 'required|string',
            'status' => 'required|in:draft,published',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = null;

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('articles', 'public');
        }

        $article = Post::create([
            'title' => $validated['title'],
            'author_id' => Auth::id(),
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'image' => $imagePath,
        ]);

        $article->load(['author', 'category']);

        return response()->json([
            'message' => 'Article berhasil dibuat',
            'article' => $article,
        ], 201);
    }

    public function update(Request $request, Post $article)
    {
        $user = Auth::user();

        if ($user->role === 'author' && $article->author_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk mengedit article ini',
            ], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'body' => 'required|string',
            'status' => 'required|in:draft,published',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = $article->image;

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('articles', 'public');
        }

        $article->update([
            'title' => $validated['title'],
            'category_id' => $validated['category_id'],
            'body' => Purify::clean($validated['body']),
            'status' => $validated['status'],
            'image' => $imagePath,
        ]);

        $article->load(['author', 'category']);

        return response()->json([
            'message' => 'Article berhasil diperbarui',
            'article' => $article,
        ]);
    }

    public function destroy(Post $article)
    {
        $user = Auth::user();

        if ($user->role === 'author' && $article->author_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk menghapus article ini',
            ], 403);
        }

        $article->delete();

        return response()->json([
            'message' => 'Article berhasil dipindahkan ke Trash',
        ]);
    }

    public function trash()
    {
        $user = Auth::user();

        $query = Post::onlyTrashed()
            ->with(['author', 'category']);

        if ($user->role === 'author') {
            $query->where('author_id', $user->id);
        }

        $articles = $query
            ->latest('deleted_at')
            ->paginate(10);

        return response()->json($articles);
    }

    public function restore($id)
    {
        $user = Auth::user();

        $article = Post::onlyTrashed()->findOrFail($id);

        if ($user->role === 'author' && $article->author_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk mengembalikan article ini',
            ], 403);
        }

        $article->restore();

        return response()->json([
            'message' => 'Article berhasil dikembalikan',
        ]);
    }

    public function forceDelete($id)
    {
        $user = Auth::user();
        $article = Post::onlyTrashed()->findOrFail($id);

        if ($user->role === 'author' && $article->author_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk menghapus article ini',
            ], 403);
        }
        $article = Post::onlyTrashed()->findOrFail($id);

        if ($article->image) {
            Storage::disk('public')->delete($article->image);
        }

        $article->forceDelete();

        return response()->json([
            'message' => 'Article berhasil dihapus permanen',
        ]);
    }
}
