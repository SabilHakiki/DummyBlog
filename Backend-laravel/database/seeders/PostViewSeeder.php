<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\PostView;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PostViewSeeder extends Seeder
{
    /**
     * Riwayat pembacaan dummy 7 hari terakhir untuk grafik & artikel populer.
     * Menjalankan ulang seeder akan membangun ulang riwayat demo ini.
     */
    public function run(): void
    {
        $posts = Post::where('status', 'published')->orderBy('id')->get();

        if ($posts->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($posts) {
            PostView::query()->delete();
            DB::table('posts')->update(['views_count' => 0]);

            $today = now()->startOfDay();

            foreach ($posts as $index => $post) {
                $dailyBase = 2 + (($index * 5) % 12);

                for ($daysAgo = 6; $daysAgo >= 0; $daysAgo--) {
                    $day = $today->copy()->subDays($daysAgo);
                    $count = max(0, intdiv($dailyBase, 7) + (($index + $daysAgo) % 3));

                    for ($i = 0; $i < $count; $i++) {
                        PostView::create([
                            'post_id' => $post->id,
                            'viewed_at' => $day->copy()
                                ->addHours(7 + (($index * 3 + $i) % 12))
                                ->addMinutes(($index * 7 + $i * 11) % 60),
                        ]);
                    }
                }

                DB::table('posts')
                    ->where('id', $post->id)
                    ->update([
                        'views_count' => PostView::where('post_id', $post->id)->count(),
                    ]);
            }
        });
    }
}
