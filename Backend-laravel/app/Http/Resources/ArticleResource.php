<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class ArticleResource extends JsonResource
{
    public static function excerpt(string $html, int $limit = 160): string
    {
        $text = preg_replace('/<[^>]*>/', ' ', $html);
        $text = html_entity_decode($text ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/', ' ', $text));

        return Str::limit($text, $limit);
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'author_id' => $this->author_id,
            'category_id' => $this->category_id,
            'excerpt' => $this->when(
                ! empty($this->excerpt),
                $this->excerpt,
                $this->when($this->body !== null, fn () => self::excerpt((string) $this->body))
            ),
            'body' => $this->when($request->routeIs('articles.show', 'public.articles.show') || $request->attributes->get('include_body'), $this->body),
            'image' => $this->image,
            'image_alt' => $this->image_alt,
            'published_at' => $this->published_at,
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
            ])->values()),
            'status' => $this->when($request->user() !== null, $this->status),
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            'author' => $this->whenLoaded('author', fn () => [
                'id' => $this->author->id,
                'name' => $this->author->name,
                'username' => $this->author->username,
                'avatar' => $this->author->avatar,
                'avatar_url' => $this->author->avatar_url,
                'bio' => $this->author->bio,
                'headline' => $this->author->headline,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'comments_count' => $this->whenCounted('comments'),
            'likes_count' => $this->whenCounted('likes'),
            'bookmarks_count' => $this->whenCounted('bookmarks'),
            'views_count' => (int) ($this->views_count ?? 0),
            'popularity_score' => $this->when(isset($this->popularity_score), (int) ($this->popularity_score ?? 0)),
        ];
    }
}
