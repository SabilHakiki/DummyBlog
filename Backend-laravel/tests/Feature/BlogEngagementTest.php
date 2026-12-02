<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Post;
use App\Models\PostReaction;
use App\Models\PostView;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BlogEngagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_showing_article_records_each_view_token_once(): void
    {
        $post = $this->publishedPost();
        $url = "/api/public/articles/{$post->slug}";

        $this->withHeader('X-View-Token', 'token-a')
            ->getJson($url)
            ->assertOk()
            ->assertJsonPath('data.views_count', 1);

        $this->withHeader('X-View-Token', 'token-a')
            ->getJson($url)
            ->assertOk()
            ->assertJsonPath('data.views_count', 1);

        $this->withHeader('X-View-Token', 'token-b')
            ->getJson($url)
            ->assertOk()
            ->assertJsonPath('data.views_count', 2);

        $this->assertSame(2, $post->fresh()->views_count);
        $this->assertSame(2, PostView::where('post_id', $post->id)->count());
    }

    public function test_popular_articles_use_views_and_reactions(): void
    {
        $this->publishedPost(['title' => 'Sedang', 'views_count' => 5]);
        $this->publishedPost(['title' => 'Paling Banyak Dibaca', 'views_count' => 50]);

        $liked = $this->publishedPost(['title' => 'Paling Populer', 'views_count' => 40]);

        for ($i = 0; $i < 5; $i++) {
            $user = User::factory()->create();

            PostReaction::create([
                'user_id' => $user->id,
                'post_id' => $liked->id,
                'type' => PostReaction::LIKE,
            ]);
        }

        $this->getJson('/api/public/articles/popular')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Paling Populer')
            ->assertJsonPath('data.0.likes_count', 5);
    }

    public function test_dashboard_returns_live_view_statistics(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $post = $this->publishedPost();

        PostView::create([
            'post_id' => $post->id,
            'viewed_at' => now(),
        ]);
        $post->increment('views_count');

        $reactor = User::factory()->create();
        PostReaction::create([
            'user_id' => $reactor->id,
            'post_id' => $post->id,
            'type' => PostReaction::LIKE,
        ]);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('total_views', 1)
            ->assertJsonPath('total_likes', 1)
            ->assertJsonCount(7, 'views_trend')
            ->assertJsonPath('views_trend.6.total', 1)
            ->assertJsonCount(1, 'popular_articles');
    }

    private function publishedPost(array $attributes = []): Post
    {
        return Post::factory()->create(array_merge([
            'author_id' => User::factory(),
            'category_id' => Category::factory(),
            'status' => 'published',
        ], $attributes));
    }
}
