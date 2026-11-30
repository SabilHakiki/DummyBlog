<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    // Ganti password saat sudah login
    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        if (! Hash::check($validated['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Password lama tidak benar'],
            ]);
        }

        if (Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'password' => ['Password baru harus berbeda dari password lama'],
            ]);
        }

        $user->update(['password' => Hash::make($validated['password'])]);

        // Cabut token perangkat lain, biar password lama tidak dipakai lagi
        $currentTokenId = $user->currentAccessToken()?->id;

        if ($currentTokenId) {
            $user->tokens()->where('id', '!=', $currentTokenId)->delete();
        }

        return response()->json([
            'message' => 'Password berhasil diubah',
        ]);
    }

    // Kirim tautan reset ke email
    public function forgot(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $status = Password::broker()->sendResetLink($request->only('email'));

        // Jangan memberi tahu apakah email terdaftar atau tidak
        if (in_array($status, [Password::RESET_LINK_SENT, Password::INVALID_USER], true)) {
            return response()->json([
                'message' => 'Jika email terdaftar, tautan reset sudah dikirim.',
            ]);
        }

        return response()->json([
            'message' => 'Gagal mengirim tautan reset. Coba lagi sebentar.',
        ], 500);
    }

    // Proses token dari email + password baru
    public function reset(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $status = Password::broker()->reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->update(['password' => Hash::make($password)]);
                $user->tokens()->delete(); // paksa login ulang di semua perangkat
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Password berhasil direset. Silakan login.',
            ]);
        }

        return response()->json([
            'message' => 'Tautan reset tidak valid atau sudah kedaluwarsa.',
        ], 422);
    }
}
