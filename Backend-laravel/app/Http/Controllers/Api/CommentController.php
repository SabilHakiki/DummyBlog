<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Post;
use App\Notifications\NewCommentNotification;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(string $key)
    {
        $post = $this->findPublishedPost($key);

        $comments = $post->comments()
            ->with('user:id,name,avatar')
            ->latest()
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(fn(Comment $comment) => $this->present($comment));

        return response()->json($comments);
    }

    public function store(Request $request, string $key)
    {
        $post = $this->findPublishedPost($key);

        $validated = $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        $comment = Comment::create([
            'post_id' => $post->id,
            'user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        $comment->load('user:id,name,avatar');

        // Penulis dapat notifikasi lonceng (kecuali yang berkomentar adalah dirinya)
        if ($post->author_id !== $request->user()->id) {
            $post->author->notify(new NewCommentNotification($comment, $post));
        }

        return response()->json($this->present($comment), 201);
    }

    public function destroy(Request $request, Comment $comment)
    {
        $user = $request->user();

        // Boleh menghapus: admin, pemilik komentar, atau penulis artikelnya
        $allowed = $user->isAdmin()
            || $comment->user_id === $user->id
            || $comment->post?->author_id === $user->id;

        if (! $allowed) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk menghapus komentar ini',
            ], 403);
        }

        $comment->delete();

        return response()->json([
            'message' => 'Komentar berhasil dihapus',
        ]);
    }

    // Slug dipakai di URL, id lama tetap diterima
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

    private function present(Comment $comment): array
    {
        return [
            'id' => $comment->id,
            'body' => $comment->body,
            'created_at' => $comment->created_at,
            'user' => $comment->user,
        ];
    }
}
