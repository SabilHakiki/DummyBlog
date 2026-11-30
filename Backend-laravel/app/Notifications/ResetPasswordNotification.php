<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends ResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        $frontend = rtrim(config('app.frontend_url'), '/');

        $url = $frontend.'/reset-password?token='.urlencode($this->token)
            .'&email='.urlencode($notifiable->getEmailForPasswordReset());

        return (new MailMessage)
            ->subject('Reset Password Akun Anda')
            ->line('Kamu menerima email ini karena ada permintaan reset password.')
            ->action('Reset Password', $url)
            ->line('Tautan ini akan kedaluwarsa dalam '.config('auth.passwords.users.expire').' menit.')
            ->line('Jika kamu tidak meminta reset password, abaikan email ini.');
    }
}
