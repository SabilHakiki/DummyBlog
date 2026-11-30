<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\PostReaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class PostReactionSeeder extends Seeder
{
    /**
     * Dummy like/bookmark untuk artikel yang sudah published.
     * Aman dijalankan ulang: kombinasi user + post + type tidak akan dobel.
     */
    public function run(): void
    {
        $users = User::orderBy('id')->get();
        $posts = Post::where('status', 'published')->orderBy('id')->get();

        if ($users->isEmpty() || $posts->isEmpty()) {
            return;
        }

        foreach ($posts as $index => $post) {
            $likeCount = min($users->count(), 1 + ($index % $users->count()));
            $bookmarkCount = min($users->count(), 1 + (($index * 5) % $users->count()));

            $likers = $this->pickUsers($users, $post->id, 'like');
            $bookmarkers = $this->pickUsers($users, $post->id, 'bookmark');

            foreach ($likers->take($likeCount) as $user) {
                PostReaction::firstOrCreate([
                    'user_id' => $user->id,
                    'post_id' => $post->id,
                    'type' => PostReaction::LIKE,
                ]);
            }

            foreach ($bookmarkers->take($bookmarkCount) as $user) {
                PostReaction::firstOrCreate([
                    'user_id' => $user->id,
                    'post_id' => $post->id,
                    'type' => PostReaction::BOOKMARK,
                ]);
            }
        }
    }

    /**
     * Urutan pseudo-acak yang stabil supaya seeder bisa dijalankan ulang.
     */
    private function pickUsers($users, int $postId, string $type)
    {
        return $users->sortByDesc(
            fn(User $user) => crc32("{$postId}:{$user->id}:{$type}")
        )->values();
    }
}
