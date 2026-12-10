<?php

namespace App\Notifications;

use App\Models\Post;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewPostNotification extends Notification
{
    use Queueable;

    public function __construct(public Post $post) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $frontend = rtrim(config('app.frontend_url'), '/');

        return [
            'title' => 'Artikel baru dari '.$this->post->author?->name,
            'body' => $this->post->title,
            'post_title' => $this->post->title,
            'url' => $frontend.'/blog/'.$this->post->slug,
            'post_id' => $this->post->id,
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
            ->line($data['body'])
            ->action('Baca artikel', $data['url']);
    }
}
