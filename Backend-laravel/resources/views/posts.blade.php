<x-layout>
    <x-slot:title>{{ $title }}</x-slot:title>

    <section class="bg-gray-100">

        <div class="py-4 px-4 mx-auto max-w-7xl lg:px-6">
            <div class="mx-auto max-w-xl sm:text-center">

                <form action="/posts" method="GET">

                    @if (request('category'))
                        <input type="hidden" name="category" value="{{ request('category') }}">
                    @endif

                    @if (request('author'))
                        <input type="hidden" name="author" value="{{ request('author') }}">
                    @endif

                    <div class="items-center mx-auto mb-3 space-y-4 max-w-screen-sm sm:flex sm:space-y-0">

                        <div class="relative w-full">

                            <label for="search" class="hidden mb-2 text-sm font-medium text-gray-900">
                                Search
                            </label>

                            <div class="flex absolute inset-y-0 left-0 items-center pl-3 pointer-events-none">
                                <svg class="w-6 h-6 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
                                    width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" stroke-linecap="round" stroke-width="2"
                                        d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                                </svg>
                            </div>

                            <input
                                class="block p-3 pl-10 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 sm:rounded-none sm:rounded-l-lg focus:ring-primary-500 focus:border-primary-500"
                                placeholder="Search Article" name="search" type="search" id="search"
                                autocomplete="off" value="{{ request('search') }}">

                        </div>

                        <div>
                            <button type="submit"
                                class="py-3 px-5 w-full text-sm font-medium text-center text-black bg-primary-400 rounded-lg border cursor-pointer border-primary-600 sm:rounded-none sm:rounded-r-lg hover:bg-primary-800 focus:ring-4 focus:ring-primary-300">
                                Search
                            </button>
                        </div>

                    </div>
                </form>

            </div>
        </div>




        <div class="py-8 mx-auto max-w-7xl lg:py-8 lg:px-6">

            <div class="my-4 grid gap-8 lg:grid-cols-3">

                @forelse ($posts as $post)
                    <div
                        class="bg-neutral-primary-soft block max-w-sm p-6 border border-default rounded-base shadow-xs">
                        <a href="/posts/{{ $post->id }}">
                            @if ($post->image)
                                <img class="aspect-video w-full rounded-base object-cover"
                                    src="{{ asset('storage/' . $post->image) }}" alt="{{ $post->title }}">
                            @else
                                <div
                                    class="flex aspect-video w-full items-center justify-center rounded-base bg-gray-100">
                                    {{-- <span class="text-gray-400">
                                        No Image
                                    </span> --}}
                                </div>
                            @endif
                        </a>
                        <a href="/posts/{{ $post->id }}">
                            <h5 class="mt-6 mb-2 text-2xl font-semibold tracking-tight text-heading">{{ $post->title }}
                            </h5>
                        </a>
                        <div class="flex justify-between items-center mb-2 text-gray-500">

                            <a href="/posts?category={{ $post->category->slug }}">
                                <span
                                    class="bg-blue-100 text-primary-800 text-xs font-medium inline-flex items-center px-2.5 py-0.5 rounded hover:underline">
                                    {{ $post->category->name }}
                                </span>
                            </a>

                            <span class="text-sm">
                                {{ $post->created_at->diffForHumans() }}
                            </span>

                        </div>
                        <p class="mb-6 text-body"> {{ Str::limit(strip_tags($post->body), 150) }}</p>
                        <a href="/posts/{{ $post->id }}"
                            class="inline-flex items-center text-body bg-neutral-secondary-medium box-border border border-default-medium hover:bg-neutral-tertiary-medium hover:text-heading focus:ring-4 focus:ring-neutral-tertiary shadow-xs font-medium leading-5 rounded-base text-sm px-4 py-2.5 focus:outline-none">
                            Read more
                            <svg class="w-4 h-4 ms-1.5 rtl:rotate-180 -me-0.5" aria-hidden="true"
                                xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
                                viewBox="0 0 24 24">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"
                                    stroke-width="2" d="M19 12H5m14 0-4 4m4-4-4-4" />
                            </svg>
                        </a>
                    </div>
                    {{-- <article class="p-6 bg-white rounded-lg border border-gray-200 shadow-md">

                        <div class="flex justify-between items-center mb-2 text-gray-500">

                            <a href="/posts?category={{ $post->category->slug }}">
                                <span
                                    class="bg-blue-100 text-primary-800 text-xs font-medium inline-flex items-center px-2.5 py-0.5 rounded hover:underline">
                                    {{ $post->category->name }}
                                </span>
                            </a>

                            <span class="text-sm">
                                {{ $post->created_at->diffForHumans() }}
                            </span>

                        </div>


                        <h2 class="mb-2 line-clamp-2 text-2xl font-bold tracking-tight text-gray-900">
                            <a href="/posts/{{ $post->id }}" class="hover:underline">
                                {{ $post->title }}
                            </a>
                        </h2>

                        <p class="mb-5  line-clamp-3 font-light text-gray-500">
                            {{ Str::limit(strip_tags($post->body), 150) }}
                        </p>


                        <div class="flex justify-between items-center">

                            <div class="flex items-center space-x-2">

                                <img class="h-8 w-8 rounded-full"
                                    src="https://ui-avatars.com/api/?name={{ urlencode($post->author->name) }}"
                                    alt="{{ $post->author->name }}">
                                <a href="/posts?author={{ $post->author->username }}"
                                    class="font-medium text-sm hover:underline">
                                    {{ $post->author->name }}
                                </a>

                            </div>


                            <a href="/posts/{{ $post->id }}"
                                class="inline-flex items-center font-medium text-sm text-primary-600 hover:underline">
                                Read more

                                <svg class="ml-2 w-4 h-4" fill="currentColor" viewBox="0 0 20 20"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd"
                                        d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                                        clip-rule="evenodd" />
                                </svg>

                            </a>

                        </div>

                    </article> --}}

                @empty

                    <p class="font-semibold text-xl my-4">
                        Article Not Found!
                    </p>
                @endforelse

            </div>

            {{ $posts->links() }}
        </div>

    </section>
</x-layout>
