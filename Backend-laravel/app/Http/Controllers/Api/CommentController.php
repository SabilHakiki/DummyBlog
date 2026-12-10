<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Post;
use App\Notifications\NewCommentNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CommentController extends Controller
{
    public function index(string $key)
    {
        $post = $this->findPublishedPost($key);

        $comments = $post->comments()
            ->approved()
            ->whereNull('parent_id')
            ->with(['user:id,name,username,avatar', 'replies' => function ($query) {
                $query->approved()->with('user:id,name,username,avatar')->oldest()->orderBy('id');
            }])
            ->latest()
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(fn (Comment $comment) => $this->present($comment, true));

        return response()->json($comments);
    }

    public function store(Request $request, string $key)
    {
        $post = $this->findPublishedPost($key);

        $validated = $request->validate([
            'body' => 'required|string|max:1000',
            'parent_id' => [
                'nullable',
                'integer',
                Rule::exists('comments', 'id')->where(function ($query) use ($post) {
                    $query->where('post_id', $post->id)->whereNull('parent_id');
                }),
            ],
        ]);

        $user = $request->user();

        // Komentar dari reader dimoderasi dulu; author/admin langsung tampil.
        $status = $user->isAuthorOrAdmin() ? Comment::STATUS_APPROVED : Comment::STATUS_PENDING;

        $comment = Comment::create([
            'post_id' => $post->id,
            'user_id' => $user->id,
            'parent_id' => $validated['parent_id'] ?? null,
            'body' => $validated['body'],
            'status' => $status,
        ]);

        $comment->load('user:id,name,username,avatar');

        if ($comment->isApproved()) {
            $parent = $comment->parent_id ? $comment->parent : null;

            if ($parent && $parent->user_id !== $user->id) {
                $parent->user->notify(new NewCommentNotification($comment, $post));
            } elseif (! $comment->parent_id && $post->author_id !== $user->id) {
                $post->author->notify(new NewCommentNotification($comment, $post));
            }
        }

        return response()->json($this->present($comment), 201);
    }

    public function update(Request $request, Comment $comment)
    {
        abort_unless($comment->user_id === $request->user()->id, 403, 'Kamu hanya bisa mengubah komentarmu sendiri.');

        $validated = $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        $comment->update($validated);
        $comment->load('user:id,name,username,avatar');

        return response()->json($this->present($comment));
    }

    public function destroy(Request $request, Comment $comment)
    {
        $user = $request->user();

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

    /** Antrean moderasi (admin): komentar yang belum disetujui / semua komentar. */
    public function moderation(Request $request)
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $status = $request->query('status', Comment::STATUS_PENDING);

        $query = Comment::query()
            ->with(['user:id,name,username,avatar', 'post:id,title,slug'])
            ->latest();

        if (in_array($status, [Comment::STATUS_APPROVED, Comment::STATUS_PENDING, Comment::STATUS_HIDDEN], true)) {
            $query->where('status', $status);
        }

        // Semua komentar (termasuk balasan) tampil, urut terbaru dulu.
        $comments = $query->limit(100)->get()->map(fn (Comment $comment) => $this->present($comment));

        return response()->json($comments);
    }

    public function setStatus(Request $request, Comment $comment)
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in([Comment::STATUS_APPROVED, Comment::STATUS_PENDING, Comment::STATUS_HIDDEN])],
        ]);

        $comment->update(['status' => $validated['status']]);
        $comment->load('user:id,name,username,avatar');

        return response()->json($this->present($comment));
    }

    private function findPublishedPost(string $key)
    {
        $query = Post::query()->visiblePublished();

        if (ctype_digit($key)) {
            $post = (clone $query)->where(function ($query) use ($key) {
                $query->where('slug', $key)->orWhere('id', $key);
            })->first();
        } else {
            $post = (clone $query)->where('slug', $key)->first();
            if (! $post) {
                $redirectPostId = DB::table('slug_redirects')->where('old_slug', $key)->value('post_id');
                $post = $redirectPostId ? (clone $query)->find($redirectPostId) : null;
            }
        }

        abort_unless($post, 404);

        return $post;
    }

    private function present(Comment $comment, bool $withReplies = false): array
    {
        $data = [
            'id' => $comment->id,
            'body' => $comment->body,
            'parent_id' => $comment->parent_id,
            'status' => $comment->status,
            'created_at' => $comment->created_at,
            'user' => $comment->user,
        ];

        if ($comment->relationLoaded('post') && $comment->post) {
            $data['post'] = [
                'id' => $comment->post->id,
                'title' => $comment->post->title,
                'slug' => $comment->post->slug,
            ];
        }

        if ($withReplies) {
            $data['replies'] = $comment->relationLoaded('replies')
                ? $comment->replies->map(fn (Comment $reply) => $this->present($reply))->values()
                : [];
        }

        return $data;
    }
}
