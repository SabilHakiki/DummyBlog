<x-layout>
    <x-slot:title>
        Dashboard
    </x-slot:title>

    {{-- Statistics --}}
    <div class="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">

        {{-- Total Articles --}}
        <div class="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm text-gray-500">
                Total Your Articles
            </p>

            <h2 class="mt-2 text-2xl font-bold text-gray-900">
                {{ $totalArticles }}
            </h2>
        </div>


        {{-- Published --}}
        <div class="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm text-gray-500">
                Published
            </p>

            <h2 class="mt-2 text-2xl font-bold text-gray-900">
                {{ $publishedArticles }}
            </h2>
        </div>


        {{-- Draft --}}
        <div class="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm text-gray-500">
                Draft
            </p>

            <h2 class="mt-2 text-2xl font-bold text-gray-900">
                {{ $draftArticles }}
            </h2>
        </div>


        {{-- Categories --}}
        {{-- <div class="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p class="text-sm text-gray-500">
                Categories
            </p>

            <h2 class="mt-2 text-2xl font-bold text-gray-900">
                {{ $totalCategories }}
            </h2>
        </div> --}}

    </div>


    {{-- Recent Articles --}}
    <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

        <div class="mb-4 flex items-center justify-between">

            <div>
                <h2 class="text-lg font-semibold text-gray-900">
                    Recent Articles
                </h2>

                <p class="mt-1 text-sm text-gray-500">
                    Latest articles your added to website.
                </p>
            </div>

            <a href="/dashboard/articles"
                class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                View All
            </a>

        </div>


        {{-- Table --}}
        <div class="relative overflow-x-auto">

            <table class="w-full text-left text-sm text-gray-500">

                <thead class="bg-gray-50 text-xs uppercase text-gray-700">

                    <tr>
                        <th scope="col" class="px-6 py-3">
                            Article
                        </th>

                        <th scope="col" class="px-6 py-3">
                            Author
                        </th>

                        <th scope="col" class="px-6 py-3">
                            Category
                        </th>

                        <th scope="col" class="px-6 py-3">
                            Status
                        </th>

                        <th scope="col" class="px-6 py-3">
                            Date
                        </th>
                    </tr>

                </thead>


                <tbody>
                    @forelse ($recentArticles as $article)
                        <tr class="border-b bg-white">
                            <th scope="row" class="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                                {{ $article->title }}
                            </th>

                            <td class="px-6 py-4">
                                {{ $article->author->name }}
                            </td>

                            <td class="px-6 py-4">
                                {{ $article->category->name }}
                            </td>

                            <td class="px-6 py-4">

                                @if ($article->status === 'published')
                                    <span class="rounded bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                                        Published
                                    </span>
                                @else
                                    <span class="rounded bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800">
                                        Draft
                                    </span>
                                @endif

                            </td>

                            <td class="px-6 py-4">
                                {{ $article->created_at->format('d M Y') }}
                            </td>

                        </tr>

                    @empty

                        <tr>
                            <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                                Belum ada artikel.
                            </td>
                        </tr>
                    @endforelse

                </tbody>

            </table>

        </div>

    </div>

</x-layout>
