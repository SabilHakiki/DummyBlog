<x-layout>

    <x-slot:title>
        Edit Article
    </x-slot:title>

    <section class="bg-gray-50 p-1 sm:p-5">

        <div class="mx-auto max-w-7xl px-4 lg:px-6">

            <div class="rounded-lg bg-white shadow-md">

                {{-- Header --}}
                <div class="border-b border-gray-200 px-6 py-4">

                    <h2 class="text-xl font-semibold text-gray-900">
                        Edit Article
                    </h2>

                    <p class="mt-1 text-sm text-gray-500">
                        Edit Your article.
                    </p>

                </div>

                {{-- Form --}}
                <form action="/dashboard/articles/{{ $article->id }}" method="POST" enctype="multipart/form-data">

                    @csrf
                    @method('PUT')

                    <div class="space-y-6 p-6">

                        {{-- Title --}}
                        <div>
                            <label for="title" class="mb-2 block text-sm font-medium text-gray-900">
                                Title
                            </label>

                            <input type="text" name="title" id="title"
                                value="{{ old('title', $article->title) }}" placeholder="Enter article title"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500">

                            @error('title')
                                <p class="mt-2 text-sm text-red-600">
                                    {{ $message }}
                                </p>
                            @enderror
                        </div>


                        {{-- Category --}}
                        <div>
                            <label for="category_id" class="mb-2 block text-sm font-medium text-gray-900">
                                Category
                            </label>

                            <select name="category_id" id="category_id"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500">

                                <option value="">
                                    Choose category
                                </option>

                                @foreach ($categories as $category)
                                    <option value="{{ $category->id }}"
                                        {{ old('category_id', $article->category_id) == $category->id ? 'selected' : '' }}>
                                        {{ $category->name }}
                                    </option>
                                @endforeach

                            </select>

                            @error('category_id')
                                <p class="mt-2 text-sm text-red-600">
                                    {{ $message }}
                                </p>
                            @enderror
                        </div>


                        {{-- Status --}}
                        <div>
                            <label for="status" class="mb-2 block text-sm font-medium text-gray-900">
                                Status
                            </label>

                            <select name="status" id="status"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500">

                                <option value="draft"
                                    {{ old('status', $article->status) === 'draft' ? 'selected' : '' }}>
                                    Draft
                                </option>

                                <option value="published"
                                    {{ old('status', $article->status) === 'published' ? 'selected' : '' }}>
                                    Published
                                </option>

                            </select>

                            @error('status')
                                <p class="mt-2 text-sm text-red-600">
                                    {{ $message }}
                                </p>
                            @enderror
                        </div>


                        {{-- IMAGE --}}
                        <div id="image-preview-container" class="mt-4">
                            <p class="mb-2 text-sm font-medium text-gray-700">
                                Preview
                            </p>
                            @if ($article->image)
                                <img id="image-preview" src="{{ asset('storage/' . $article->image) }}"
                                    alt="{{ $article->image }}" class="h-64 rounded-lg object-cover mb-3 col-sm-5 ">
                            @else
                                <img id="image-preview" src="" alt="Image Preview"
                                    class="h-64 rounded-lg object-cover mb-3 col-sm-5 ">
                            @endif
                        </div>

                        <div>
                            <label class="block mb-2.5 text-sm font-medium text-heading" for="file_input">Upload
                                Image</label>
                            <input
                                class="cursor-pointer bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand block w-full shadow-xs placeholder:text-body"
                                aria-describedby="file_input_help" id="image" type="file" name="image"
                                accept="image/*">
                            <p class="mt-2 text-sm text-gray-500 dark:text-gray-300" id="file_input_help">
                                JPEG, JPG or PNG.</p>

                            @error('image')
                                <p class="mt-2 text-sm text-red-600">
                                    {{ $message }}
                                </p>
                            @enderror
                        </div>


                        {{-- Body --}}
                        <div>
                            <label for="body" class="mb-2 block text-sm font-medium text-gray-900">
                                Content
                            </label>
                            @error('body')
                                <p class="mt-2 text-sm text-red-600">
                                    {{ $message }}
                                </p>
                            @enderror

                            <textarea name="body" id="body">{{ old('body', $article->body) }}</textarea>
                        </div>




                        {{-- Footer --}}
                        <div class="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">

                            <a href="/dashboard/articles"
                                class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                                Cancel
                            </a>

                            <button type="submit"
                                class="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300">
                                Update Article
                            </button>

                        </div>

                </form>

            </div>

        </div>

    </section>

</x-layout>
