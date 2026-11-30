<x-layout>

    <x-slot:title>
        Authors
    </x-slot:title>

    <section class="bg-gray-50 p-1 sm:p-5">

        <div class="mx-auto max-w-7xl px-4 lg:px-6">

            {{-- Header --}}
            <div class="mb-6">

                <h1 class="text-2xl font-bold text-gray-900">
                    Authors
                </h1>

                <p class="mt-1 text-sm text-gray-500">
                    Manage and view all authors.
                </p>

            </div>

            {{-- Author Grid --}}
            <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                @forelse ($authors as $author)
                    <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        {{-- Avatar --}}
                        <div class="flex justify-center">

                            @if ($author->avatar)
                                <img class="h-20 w-20 rounded-full object-cover"
                                    src="{{ asset('storage/' . $author->avatar) }}" alt="{{ $author->name }}">
                            @else
                                <img class="h-20 w-20 rounded-full object-cover"
                                    src="https://ui-avatars.com/api/?name={{ urlencode($author->name) }}"
                                    alt="{{ $author->name }}">
                            @endif
                        </div>

                        {{-- Author Info --}}
                        <div class="mt-4 text-center">

                            <h2 class="text-lg font-semibold text-gray-900">
                                {{ $author->name }}
                            </h2>

                            <p class="mt-1 text-sm text-gray-500">
                                {{ $author->username }}
                            </p>

                        </div>

                        {{-- Statistics --}}
                        <div class="mt-5 border-t border-gray-200 pt-4">

                            <div class="flex items-center justify-center">

                                <div class="text-center">

                                    <p class="text-xl font-bold text-gray-900">
                                        {{ $author->posts_count }}
                                    </p>

                                    <p class="text-sm text-gray-500">
                                        Articles
                                    </p>

                                </div>

                            </div>

                        </div>

                        {{-- Button --}}
                        <div class="mt-5">

                            <a href="/posts?author={{ $author->username }}"
                                class="block rounded-lg bg-primary-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300">
                                View Articles
                            </a>

                        </div>

                    </div>

                @empty

                    <div class="col-span-full rounded-lg border border-gray-200 bg-white p-10 text-center">

                        <p class="text-gray-500">
                            No authors found.
                        </p>

                    </div>
                @endforelse

            </div>

            {{-- Pagination --}}
            @if ($authors->hasPages())
                <div class="mt-6">
                    {{ $authors->links() }}
                </div>
            @endif

        </div>

    </section>

</x-layout>
