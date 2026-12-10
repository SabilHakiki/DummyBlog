<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SprintFeaturesTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_assigns_reader_role(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Pembaca Baru',
            'username' => 'pembaca-baru',
            'email' => 'pembaca@example.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated()->assertJsonPath('user.role', 'reader');
    }

    public function test_login_is_throttled(): void
    {
        User::factory()->create(['email' => 'pengguna@example.test']);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'email' => 'pengguna@example.test',
                'password' => 'salah',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/login', [
            'email' => 'pengguna@example.test',
            'password' => 'salah',
        ])->assertTooManyRequests();
    }

    public function test_reader_cannot_create_article_but_author_can_bulk_publish(): void
    {
        $reader = User::factory()->create(['role' => 'reader']);
        Sanctum::actingAs($reader);

        $this->postJson('/api/articles', [
            'title' => 'Artikel Pembaca',
            'category_id' => Category::factory()->create()->id,
            'body' => 'Isi',
            'status' => 'published',
        ])->assertForbidden();

        $author = User::factory()->create(['role' => 'author']);
        $draft = Post::factory()->create([
            'author_id' => $author->id,
            'status' => 'draft',
        ]);

        Sanctum::actingAs($author);
        $this->postJson('/api/articles/bulk', [
            'ids' => [$draft->id],
            'action' => 'publish',
        ])->assertOk()->assertJsonPath('updated', 1);

        $this->assertSame('published', $draft->fresh()->status);
    }

    public function test_slug_stays_stable_on_title_change_and_old_slug_redirects(): void
    {
        $author = User::factory()->create(['role' => 'author']);
        $post = Post::factory()->create([
            'author_id' => $author->id,
            'title' => 'Judul Pertama',
            'status' => 'published',
        ]);
        $originalSlug = $post->slug;

        Sanctum::actingAs($author);
        $this->putJson("/api/articles/{$post->id}", [
            'title' => 'Judul Berubah Total',
            'category_id' => $post->category_id,
            'body' => 'Isi baru',
            'status' => 'published',
        ])->assertOk()->assertJsonPath('data.slug', $originalSlug);

        $this->putJson("/api/articles/{$post->id}", [
            'title' => 'Judul Berubah Total',
            'slug' => 'slug-baru-resmi',
            'category_id' => $post->category_id,
            'body' => 'Isi baru',
            'status' => 'published',
        ])->assertOk()->assertJsonPath('data.slug', 'slug-baru-resmi');

        $this->getJson("/api/public/articles/{$originalSlug}")
            ->assertOk()
            ->assertJsonPath('data.id', $post->id)
            ->assertJsonPath('data.slug', 'slug-baru-resmi');
    }

    public function test_scheduled_article_is_only_visible_after_its_time(): void
    {
        $post = Post::factory()->create([
            'status' => 'scheduled',
            'published_at' => now()->addDay(),
        ]);

        $this->getJson('/api/public/articles')
            ->assertOk()
            ->assertJsonMissing(['id' => $post->id]);

        $this->getJson("/api/public/articles/{$post->slug}")->assertNotFound();

        $post->update(['published_at' => now()->subMinute()]);

        $this->getJson("/api/public/articles/{$post->slug}")->assertOk();
    }

    public function test_tags_are_saved_and_can_be_filtered(): void
    {
        $author = User::factory()->create(['role' => 'author']);
        Sanctum::actingAs($author);

        $response = $this->postJson('/api/articles', [
            'title' => 'Artikel Bertag',
            'category_id' => Category::factory()->create()->id,
            'body' => 'Isi artikel',
            'status' => 'published',
            'excerpt' => 'Ringkasan manual',
            'tags' => ['Laravel', 'React JS'],
        ])->assertCreated();

        $response->assertJsonPath('data.excerpt', 'Ringkasan manual');
        $slugs = collect($response->json('data.tags'))->pluck('slug')->all();
        $this->assertEqualsCanonicalizing(['laravel', 'react-js'], $slugs);

        $this->getJson('/api/public/articles?tag=react-js')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/public/tags')
            ->assertOk()
            ->assertJsonFragment(['slug' => 'laravel']);
    }

    public function test_related_articles_prefer_same_category_or_tag(): void
    {
        $category = Category::factory()->create();
        $main = Post::factory()->create([
            'category_id' => $category->id,
            'status' => 'published',
            'views_count' => 10,
        ]);
        $sameCategory = Post::factory()->create([
            'category_id' => $category->id,
            'status' => 'published',
            'views_count' => 5,
        ]);
        Post::factory()->create([
            'category_id' => Category::factory()->create()->id,
            'status' => 'published',
            'views_count' => 99,
        ]);

        $response = $this->getJson("/api/public/articles/{$main->slug}/related")->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->all();

        $this->assertContains($sameCategory->id, $ids);
        $this->assertNotContains($main->id, $ids);
        $this->assertCount(1, $ids);
    }

    public function test_reader_comment_is_pending_until_approved_replies_and_edit_work(): void
    {
        $author = User::factory()->create(['role' => 'author']);
        $reader = User::factory()->create(['role' => 'reader']);
        $admin = User::factory()->create(['role' => 'admin']);
        $post = Post::factory()->create([
            'author_id' => $author->id,
            'status' => 'published',
        ]);

        Sanctum::actingAs($reader);
        $commentResponse = $this->postJson("/api/articles/{$post->slug}/comments", [
            'body' => 'Komentar pembaca',
        ])->assertCreated();
        $commentId = $commentResponse->json('id');
        $this->assertSame(Comment::STATUS_PENDING, $commentResponse->json('status'));

        $this->getJson("/api/public/articles/{$post->slug}/comments")
            ->assertOk()
            ->assertJsonCount(0);

        Sanctum::actingAs($admin);
        $this->patchJson("/api/comments/{$commentId}/status", [
            'status' => Comment::STATUS_APPROVED,
        ])->assertOk()->assertJsonPath('status', Comment::STATUS_APPROVED);

        Sanctum::actingAs($author);
        $this->postJson("/api/articles/{$post->slug}/comments", [
            'body' => 'Balasan penulis',
            'parent_id' => $commentId,
        ])->assertCreated()->assertJsonPath('parent_id', $commentId);

        $comments = $this->getJson("/api/public/articles/{$post->slug}/comments")
            ->assertOk()
            ->json();
        $this->assertCount(1, $comments);
        $this->assertCount(1, $comments[0]['replies']);

        Sanctum::actingAs($reader);
        $this->putJson("/api/comments/{$commentId}", [
            'body' => 'Komentar pembaca (revisi)',
        ])->assertOk()->assertJsonPath('body', 'Komentar pembaca (revisi)');
    }

    public function test_follow_toggles_and_new_published_post_notifies_followers(): void
    {
        $author = User::factory()->create(['role' => 'author']);
        $follower = User::factory()->create(['role' => 'reader']);

        Sanctum::actingAs($follower);
        $this->postJson("/api/authors/{$author->id}/follow")
            ->assertOk()
            ->assertJsonPath('following', true)
            ->assertJsonPath('followers_count', 1);

        Sanctum::actingAs($author);
        $this->postJson('/api/articles', [
            'title' => 'Artikel Untuk Pengikut',
            'category_id' => Category::factory()->create()->id,
            'body' => 'Isi',
            'status' => 'published',
        ])->assertCreated();

        $this->assertDatabaseCount('notifications', 1);

        Sanctum::actingAs($follower);
        $this->postJson("/api/authors/{$author->id}/follow")
            ->assertOk()
            ->assertJsonPath('following', false);
    }

    public function test_sitemap_and_rss_only_contain_visible_articles(): void
    {
        $published = Post::factory()->create(['status' => 'published', 'title' => 'Terbit Terbaca']);
        $draft = Post::factory()->create(['status' => 'draft', 'title' => 'Draf Rahasia']);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertSee($published->slug)
            ->assertDontSee($draft->slug);

        $this->get('/rss')
            ->assertOk()
            ->assertSee('Terbit Terbaca')
            ->assertDontSee('Draf Rahasia');
    }

    public function test_contact_form_sends_mail(): void
    {
        \Illuminate\Support\Facades\Mail::fake();

        $this->postJson('/api/public/contact', [
            'name' => 'Pengunjung',
            'email' => 'pengunjung@example.test',
            'message' => 'Halo, ada usul artikel.',
        ])->assertCreated();

        \Illuminate\Support\Facades\Mail::assertSentCount(1);
    }
}
