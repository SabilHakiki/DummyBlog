<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('headline')->nullable()->after('bio');
            $table->string('location')->nullable()->after('headline');
            $table->string('website')->nullable()->after('location');
            $table->string('github')->nullable()->after('website');
            $table->string('twitter')->nullable()->after('github');
            $table->string('linkedin')->nullable()->after('twitter');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['headline', 'location', 'website', 'github', 'twitter', 'linkedin']);
        });
    }
};
