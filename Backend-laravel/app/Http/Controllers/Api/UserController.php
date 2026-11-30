<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::withCount('posts')->get();

        if ($request->user()->isAdmin()) {
            return response()->json($users);
        }

        return response()->json($users->map(fn(User $user) => [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'role' => $user->role,
            'avatar' => $user->avatar,
            'posts_count' => $user->posts_count,
        ])->values());
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk membuat user',
            ], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users,username',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:5',
            'role' => 'required|in:admin,author',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
        ]);

        return response()->json($user, 201);
    }

    public function update(Request $request, User $user)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk mengedit user',
            ], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',

            'username' => [
                'required',
                'string',
                'max:255',
                Rule::unique('users', 'username')->ignore($user->id),
            ],

            'email' => [
                'required',
                'email',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'role' => 'required|in:admin,author',
        ]);

        $user->update([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'role' => $validated['role'],
        ]);

        return response()->json($user);
    }

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses untuk menghapus user',
            ], 403);
        }

        if ($request->user()->is($user)) {
            return response()->json(['message' => 'Kamu tidak bisa menghapus akunmu sendiri'], 403);
        }

        if ($user->posts()->withTrashed()->exists()) {
            return response()->json(['message' => 'User ini masih memiliki artikel, jadi tidak bisa dihapus'], 409);
        }

        $user->tokens()->delete();

        $user->delete();

        return response()->json([
            'message' => 'User berhasil dihapus',
        ]);
    }
}
