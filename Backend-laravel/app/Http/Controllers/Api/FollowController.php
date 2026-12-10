<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    public function toggle(Request $request, User $user)
    {
        $current = $request->user();

        abort_if($current->id === $user->id, 422, 'Kamu tidak bisa mengikuti dirimu sendiri.');

        $following = $current->following()->toggle($user->id);

        return response()->json([
            'following' => ! empty($following['attached']),
            'followers_count' => $user->followers()->count(),
        ]);
    }

    public function status(Request $request, User $user)
    {
        return response()->json([
            'following' => $request->user()?->following()->whereKey($user->id)->exists() ?? false,
            'followers_count' => $user->followers()->count(),
        ]);
    }
}
