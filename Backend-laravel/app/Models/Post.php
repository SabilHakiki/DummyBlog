<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;


class Post extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = ['id'];

    protected $casts = [
        'views_count' => 'integer',
    ];

    // Slug dibuat otomatis dari judul, jadi URL tidak memakai id angka
    protected static function booted(): void
    {
        static::creating(function (Post $post) {
            if (empty($post->slug)) {
                $post->slug = $post->makeUniqueSlug($post->title);
            }
        });

        static::updating(function (Post $post) {
            if ($post->isDirty('title') || empty($post->slug)) {
                $post->slug = $post->makeUniqueSlug($post->title);
            }
        });
    }

    private function makeUniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'artikel';
        $slug = $base;
        $suffix = 2;

        while (static::withTrashed()
            ->where('slug', $slug)
            ->when($this->id, fn($query) => $query->where('id', '!=', $this->id))
            ->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function reactions(): HasMany
    {
        return $this->hasMany(PostReaction::class);
    }

    public function likes(): HasMany
    {
        return $this->reactions()->where('type', PostReaction::LIKE);
    }

    public function bookmarks(): HasMany
    {
        return $this->reactions()->where('type', PostReaction::BOOKMARK);
    }

    public function views(): HasMany
    {
        return $this->hasMany(PostView::class);
    }

    // Skor popular menggabungkan pembacaan dan interaksi, bukan hanya jumlah artikel.
    public function popularityScore(): int
    {
        return (int) ($this->views_count ?? 0)
            + 3 * (int) ($this->likes_count ?? 0)
            + 2 * (int) ($this->bookmarks_count ?? 0)
            + 2 * (int) ($this->comments_count ?? 0);
    }

    public function scopeFilter(Builder $query, array $filters): void
    {
        $query->when(
            $filters['search'] ?? false,
            fn($query, $search) =>
            $query->where('title', 'like', '%' . $search . '%')
        );

        $query->when(
            $filters['category'] ?? false,
            fn($query, $category) =>
            $query->whereHas('category', fn($query) => $query->where('slug', $category))
        );

        $query->when(
            $filters['author'] ?? false,
            fn($query, $author) =>
            $query->whereHas('author', fn($query) => $query->where('username', $author))
        );
    }
}
