<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('post_views', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained('posts')->cascadeOnDelete();
            $table->string('view_token')->nullable();
            $table->timestamp('viewed_at')->useCurrent();
            $table->timestamps();

            // Satu pembaca (berdasarkan token browser) hanya menghitung sekali per artikel.
            $table->unique(['post_id', 'view_token']);
            $table->index(['viewed_at', 'post_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('post_views');
    }
};
