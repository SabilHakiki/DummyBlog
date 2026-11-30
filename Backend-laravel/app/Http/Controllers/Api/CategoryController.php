<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('posts')->orderBy('name')->get();

        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
        ]);

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => $this->makeSlug($validated['name']),
        ]);

        $category->loadCount('posts');

        return response()->json($category, 201);
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
        ]);

        $category->update([
            'name' => $validated['name'],
            'slug' => $this->makeSlug($validated['name'], $category->id),
        ]);

        $category->loadCount('posts');

        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        // posts.category_id adalah foreign key, jadi kategori yang masih dipakai
        // artikel (termasuk yang ada di Trash) tidak boleh dihapus
        if ($category->posts()->withTrashed()->exists()) {
            return response()->json([
                'message' => 'Kategori ini masih dipakai artikel (termasuk di Trash), jadi tidak bisa dihapus',
            ], 409);
        }

        $category->delete();

        return response()->json([
            'message' => 'Kategori berhasil dihapus',
        ]);
    }

    private function makeSlug(string $name, ?int $ignoreId = null): string
    {
        $slug = Str::slug($name);

        if ($slug === '') {
            throw ValidationException::withMessages([
                'name' => 'Nama harus mengandung huruf atau angka',
            ]);
        }

        $exists = Category::where('slug', $slug)
            ->when($ignoreId, fn($query) => $query->where('id', '!=', $ignoreId))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'name' => 'Nama kategori sudah ada',
            ]);
        }

        return $slug;
    }
}
