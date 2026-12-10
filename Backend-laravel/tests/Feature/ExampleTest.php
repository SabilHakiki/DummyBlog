<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Halaman Blade '/' tidak lagi menjadi pintu masuk utama;
     * sitemap adalah endpoint publik dasar yang selalu tersedia.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertStatus(200);
        $response->assertSee('<urlset', escape: false);
    }
}
