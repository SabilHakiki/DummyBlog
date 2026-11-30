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
                                src="https://flowbite.com/docs/images/people/profile-picture-2.jpg" alt="Jese Leos">
                            <div>
                                <h1 class="text-2xl font-bold text-gray-900">
                                    {{ $article->title }}
                                </h1>

                                <div class="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">

                                    <span>
                                        By {{ $article->author->name }}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        {{ $article->category->name }}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        {{ $article->created_at->format('d M Y') }}
                                    </span>

                                </div>
                            </div>
                        </div>

                        {{-- Status --}}
                        @if ($article->status === 'published')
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
                        @if ($article->image)
                            <img src="{{ asset('storage/' . $article->image) }}" alt="{{ $article->title }}"
                                class="mb-6 h-80 w-full rounded-lg object-cover">
                        @endif

                        {!! $article->body !!}

                    </div>

                </article>

                {{-- Footer --}}
                <div class="flex items-center justify-between border-t border-gray-200 px-6 py-4">

                    <a href="/dashboard/articles"
                        class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                        Back
                    </a>

                    <div class="flex gap-2">

                        <a href="/dashboard/articles/{{ $article->id }}/edit"
                            class="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
                            Edit Article
                        </a>

                    </div>

                </div>

            </div>

        </div>

    </section>

</x-layout>
