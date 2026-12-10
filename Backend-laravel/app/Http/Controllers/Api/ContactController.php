<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'message' => ['required', 'string', 'max:3000'],
        ]);

        $recipient = config('mail.contact_recipient')
            ?: config('mail.from.address')
            ?: config('app.support_email')
            ?: 'hello@example.com';

        try {
            Mail::to($recipient)->send(new ContactMessage(
                $validated['name'],
                $validated['email'],
                $validated['message'],
            ));
        } catch (\Throwable) {
            return response()->json([
                'message' => 'Gagal mengirim pesan saat ini. Silakan coba lagi nanti.',
            ], 500);
        }

        return response()->json([
            'message' => 'Pesan terkirim. Terima kasih sudah menghubungi kami!',
        ], 201);
    }
}
