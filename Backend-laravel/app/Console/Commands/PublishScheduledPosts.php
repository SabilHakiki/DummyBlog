<?php

namespace App\Console\Commands;

use App\Models\Post;
use App\Notifications\NewPostNotification;
use Illuminate\Console\Command;

class PublishScheduledPosts extends Command
{
    protected $signature = 'posts:publish-scheduled';

    protected $description = 'Terbitkan artikel terjadwal yang waktunya sudah tiba';

    public function handle(): int
    {
        $posts = Post::query()
            ->with(['author:id,name'])
            ->where('status', 'scheduled')
            ->where('published_at', '<=', now())
            ->get();

        foreach ($posts as $post) {
            $post->update(['status' => 'published']);

            $followers = $post->author?->followers()->get() ?? collect();
            foreach ($followers as $follower) {
                $follower->notify(new NewPostNotification($post));
            }
        }

        $this->info("{$posts->count()} artikel terjadwal diterbitkan.");

        return self::SUCCESS;
    }
}
