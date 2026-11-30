<?php

namespace App\Notifications;

use App\Models\Comment;
use App\Models\Post;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Str;

class NewCommentNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Comment $comment,
        public Post $post,
    ) {}

    public function via(object $notifiable): array
    {
        // Tambahkan 'mail' ke array ini kalau penulis juga ingin email
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $frontend = rtrim(config('app.frontend_url'), '/');

        return [
            'title' => 'Komentar baru di artikelmu',
            'body' => ($this->comment->user?->name ?? 'Seseorang').': '.Str::limit($this->comment->body, 120),
            'post_title' => $this->post->title,
            'url' => $frontend.'/dashboard/blog/'.$this->post->slug.'#comments',
            'comment_id' => $this->comment->id,
        ];
    }

    public function toArray(object $notifiable): array
    {
        return $this->toDatabase($notifiable);
    }

    public function toMail(object $notifiable): MailMessage
    {
        $data = $this->toDatabase($notifiable);

        return (new MailMessage)
            ->subject($data['title'])
            ->line($data['post_title'])
            ->line($data['body'])
            ->action('Lihat komentar', $data['url']);
    }
}
