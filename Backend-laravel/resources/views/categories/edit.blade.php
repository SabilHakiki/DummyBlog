<x-layout>

    <x-slot:title>
        {{ $title }}
    </x-slot:title>

    <div class="mx-auto max-w-2xl">

        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">
                Edit Category
            </h1>

            <p class="mt-1 text-sm text-gray-500">
                Update category information.
            </p>
        </div>


        <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

            <form action="/categories/{{ $category->id }}" method="POST">

                @csrf
                @method('PUT')


                <div class="mb-5">

                    <label for="name" class="mb-2 block text-sm font-medium text-gray-900">
                        Category Name
                    </label>

                    <input type="text" name="name" id="name" value="{{ old('name', $category->name) }}"
                        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500">

                    @error('name')
                        <p class="mt-2 text-sm text-red-600">
                            {{ $message }}
                        </p>
                    @enderror

                </div>


                <div class="mb-5">

                    <label class="mb-2 block text-sm font-medium text-gray-900">
                        Current Slug
                    </label>

                    <div class="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
                        {{ $category->slug }}
                    </div>

                </div>


                <div class="flex justify-end gap-3">

                    <a href="/categories"
                        class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                        Cancel
                    </a>

                    <button type="submit"
                        class="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
                        Update Category
                    </button>

                </div>

            </form>

        </div>

    </div>

</x-layout>
