<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->when($request->user()?->isAdmin() || $request->user()?->id === $this->id, $this->email),
            'role' => $this->role,
            'avatar' => $this->avatar,
            'avatar_url' => $this->avatar_url,
            'bio' => $this->bio,
            'headline' => $this->headline,
            'location' => $this->location,
            'website' => $this->website,
            'github' => $this->github,
            'twitter' => $this->twitter,
            'linkedin' => $this->linkedin,
            'phone' => $this->when($request->user()?->id === $this->id || $request->user()?->isAdmin(), $this->phone),
            'posts_count' => $this->whenCounted('posts'),
            'published_posts_count' => $this->when(isset($this->published_posts_count), (int) ($this->published_posts_count ?? 0)),
            'total_views' => $this->when(isset($this->total_views), (int) ($this->total_views ?? 0)),
            'total_likes' => $this->when(isset($this->total_likes), (int) ($this->total_likes ?? 0)),
            'followers_count' => $this->when(isset($this->followers_count), (int) ($this->followers_count ?? 0)),
            'created_at' => $this->created_at,
        ];
    }
}
