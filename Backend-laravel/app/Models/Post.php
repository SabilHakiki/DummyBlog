<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;


class Post extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = ['id'];

    protected $casts = [
        'views_count' => 'integer',
        'published_at' => 'datetime',
    ];

    // Slug dibuat otomatis dari judul saat artikel baru dibuat.
    // Setelah itu slug TIDAK berubah hanya karena judul diedit, supaya
    // URL lama tetap hidup. Bila slug diganti manual, slug lama disimpan
    // sebagai redirect.
    protected static function booted(): void
    {
        static::creating(function (Post $post) {
            $post->slug = $post->makeUniqueSlug($post->slug ?: $post->title);
        });

        static::updating(function (Post $post) {
            if (empty($post->slug)) {
                $post->slug = $post->makeUniqueSlug($post->title);
                return;
            }

            $post->slug = Str::slug($post->slug) ?: $post->slug;

            if ($post->isDirty('slug') && ! empty($post->getOriginal('slug'))) {
                try {
                    DB::table('slug_redirects')->insertOrIgnore([
                        'post_id' => $post->id,
                        'old_slug' => $post->getOriginal('slug'),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } catch (\Throwable) {
                    // Tabel redirect tidak ada (mis. migrasi belum jalan) — abaikan.
                }

                try {
                    DB::table('slug_redirects')
                        ->where('old_slug', $post->slug)
                        ->delete();
                } catch (\Throwable) {
                }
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

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * Artikel yang boleh dilihat publik: sudah published, atau scheduled
     * yang waktunya sudah tiba. `published_at` kosong diperlakukan terbit.
     */
    public function scopeVisiblePublished(Builder $query): Builder
    {
        $now = now();

        return $query->where(function (Builder $query) use ($now) {
            $query->where(function (Builder $query) use ($now) {
                $query->where('status', 'published')
                    ->where(fn (Builder $q) => $q->whereNull('published_at')->orWhere('published_at', '<=', $now));
            })->orWhere(function (Builder $query) use ($now) {
                $query->where('status', 'scheduled')
                    ->where('published_at', '<=', $now);
            });
        });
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

        $query->when(
            $filters['tag'] ?? false,
            fn($query, $tag) =>
            $query->whereHas('tags', fn($query) => $query->where('slug', $tag))
        );
    }
}
