<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->string('slug')->nullable()->after('title');
        });

        // Isi slug untuk artikel yang sudah ada sebelum kolom ini ada
        foreach (DB::table('posts')->orderBy('id')->get() as $post) {
            $base = Str::slug($post->title) ?: 'artikel-'.$post->id;
            $slug = $base;
            $suffix = 2;

            while (DB::table('posts')->where('slug', $slug)->where('id', '!=', $post->id)->exists()) {
                $slug = $base.'-'.$suffix++;
            }

            DB::table('posts')->where('id', $post->id)->update(['slug' => $slug]);
        }

        Schema::table('posts', function (Blueprint $table) {
            $table->unique('slug');
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropUnique(['posts_slug_unique']);
            $table->dropColumn('slug');
        });
    }
};
