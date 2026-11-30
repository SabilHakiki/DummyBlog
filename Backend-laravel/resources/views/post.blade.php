<x-layout>

    <x-slot:title>
        Show Article
    </x-slot:title>

    <section class="bg-gray-50 p-1 sm:p-5">

        <div class="mx-auto max-w-5xl px-4 lg:px-2">

            <div class="rounded-lg bg-white shadow-md">

                {{-- Header --}}
                <div class="border-b border-gray-200 px-6 py-5">

                    <div class="flex items-center justify-between gap-4">

                        <div class="flex items-center justify-between gap-4">
                            <img class="mr-4 w-16 h-16 rounded-full object-cover"
                                src="{{ asset('storage/' . $post->author->avatar) }}" alt="Jese Leos">
                            <div>
                                <h1 class="text-2xl font-bold text-gray-900">
                                    {{ $post->title }}
                                </h1>

                                <div class="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">

                                    <span>
                                        By {{ $post->author->name }}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        {{ $post->category->name }}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        {{ $post->created_at->format('d M Y') }}
                                    </span>

                                </div>
                            </div>
                        </div>

                        {{-- Status --}}
                        @if ($post->status === 'published')
                            <span class="rounded bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                                Published
                            </span>
                        @else
                            <span class="rounded bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
                                Draft
                            </span>
                        @endif

                    </div>

                </div>

                {{-- Article Body --}}
                <article class="px-6 py-5">

                    <div class="prose max-w-none text-gray-700">
                        @if ($post->image)
                            <img src="{{ asset('storage/' . $post->image) }}" alt="{{ $post->title }}"
                                class="mb-6 h-80 w-full rounded-lg object-cover">
                        @endif

                        {!! $post->body !!}

                    </div>

                </article>

                {{-- Footer --}}
                <div class="flex items-center justify-between border-t border-gray-200 px-6 py-4">

                    <a href="/posts"
                        class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                        Back
                    </a>

                </div>

            </div>

        </div>

    </section>

</x-layout>
