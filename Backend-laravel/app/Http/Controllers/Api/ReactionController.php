<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\PostReaction;
use Illuminate\Http\Request;

class ReactionController extends Controller
{
    public function like(Request $request, Post $post)
    {
        return $this->toggle($request, $post, PostReaction::LIKE);
    }

    public function bookmark(Request $request, Post $post)
    {
        return $this->toggle($request, $post, PostReaction::BOOKMARK);
    }

    private function toggle(Request $request, Post $post, string $type)
    {
        $user = $request->user();

        abort_unless(
            $post->status === 'published' || $user->isAdmin() || $post->author_id === $user->id,
            404
        );

        $reaction = PostReaction::firstOrNew([
            'user_id' => $user->id,
            'post_id' => $post->id,
            'type' => $type,
        ]);

        if ($reaction->exists) {
            $reaction->delete();
            $active = false;
        } else {
            $reaction->save();
            $active = true;
        }

        return response()->json([
            'type' => $type,
            'active' => $active,
            'count' => $post->reactions()->where('type', $type)->count(),
        ]);
    }

    public function bookmarks(Request $request)
    {
        $user = $request->user();

        $bookmarkedIds = $user->reactions()
            ->where('type', PostReaction::BOOKMARK)
            ->select('post_id');

        $posts = Post::whereIn('id', $bookmarkedIds)
            ->where('status', 'published')
            ->with(['author:id,name,avatar', 'category:id,name,slug'])
            ->withCount([
                'reactions as likes_count' => fn($query) => $query->where('type', PostReaction::LIKE),
                'reactions as bookmarks_count' => fn($query) => $query->where('type', PostReaction::BOOKMARK),
            ])
            ->latest()
            ->paginate(12);

        return response()->json($posts->through(fn(Post $post) => [
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $post->title,
            'image' => $post->image,
            'category' => $post->category,
            'author' => $post->author,
            'created_at' => $post->created_at,
            'likes_count' => $post->likes_count,
            'liked' => $post->likes()->where('user_id', $user->id)->exists(),
        ]));
    }
}
