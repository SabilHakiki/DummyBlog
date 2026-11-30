<x-layout>

    <x-slot:title>
        Articles
    </x-slot:title>

    @if (session('success'))
        <div id="alert-success"
            class="mx-auto mb-4 flex max-w-7xl items-center rounded-lg bg-green-100 p-4 text-sm text-green-800"
            role="alert">
            <svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none"
                viewBox="0 0 24 24">
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M10 11h2v5m-2 0h4m-2.592-8.5h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>

            <span class="sr-only">Success</span>

            <div class="ms-2">
                {{ session('success') }}
            </div>

            <button type="button"
                class="ms-auto -mx-1.5 -my-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg p-1.5 text-green-800 hover:bg-green-200 focus:ring-2 focus:ring-green-400"
                data-dismiss-target="#alert-success" aria-label="Close">
                <span class="sr-only">Close</span>

                <svg class="h-4 w-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke="currentColor" stroke-linejoin="round" stroke-width="2"
                        d="M6 18 17.94 6M18 18 6.06 6" />
                </svg>
            </button>
        </div>
        <script>
            setTimeout(() => {
                const alert = document.getElementById('alert-success');

                if (alert) {
                    alert.remove();
                }
            }, 3000);
        </script>
    @endif

    <section class="bg-gray-50 p-1 sm:p-5">

        <div class="mx-auto max-w-7xl px-4 lg:px-6">

            <div class="relative overflow-hidden rounded-lg bg-white shadow-md">

                {{-- Header --}}
                <div class="flex flex-col items-center justify-between gap-4 p-4 md:flex-row">

                    {{-- Search --}}
                    <div class="w-full md:w-1/2">

                        <form action="/dashboard/articles" method="GET">

                            <label for="search" class="sr-only">
                                Search
                            </label>

                            <div class="relative">

                                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">

                                    <svg class="h-5 w-5 text-gray-500" aria-hidden="true" fill="currentColor"
                                        viewBox="0 0 20 20">
                                        <path fill-rule="evenodd"
                                            d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                            clip-rule="evenodd" />
                                    </svg>

                                </div>

                                <input type="search" name="search" id="search" value="{{ request('search') }}"
                                    placeholder="Search article..." autocomplete="off"
                                    class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 pl-10 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500">

                            </div>

                        </form>

                    </div>


                    {{-- Action --}}
                    <div class="flex w-full items-center justify-end md:w-auto">

                        <a href="/dashboard/articles/create"
                            class="inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300">

                            <svg class="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                <path fill-rule="evenodd"
                                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                    clip-rule="evenodd" />
                            </svg>

                            Add Article

                        </a>

                    </div>

                </div>


                {{-- Table --}}
                <div class="overflow-x-auto">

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

                                <th scope="col" class="px-6 py-3">
                                    <span class="sr-only">
                                        Actions
                                    </span>
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            @forelse ($articles as $article)
                                <tr class="border-b bg-white">

                                    {{-- Article --}}
                                    <th scope="row" class="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                                        {{ $article->title }}
                                    </th>


                                    {{-- Author --}}
                                    <td class="px-6 py-4">
                                        {{ $article->author->name }}
                                    </td>


                                    {{-- Category --}}
                                    <td class="px-6 py-4">
                                        {{ $article->category->name }}
                                    </td>


                                    {{-- Status --}}
                                    <td class="px-6 py-4">

                                        @if ($article->status === 'published')
                                            <span
                                                class="rounded bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                                                Published
                                            </span>
                                        @else
                                            <span
                                                class="rounded bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800">
                                                Draft
                                            </span>
                                        @endif

                                    </td>


                                    {{-- Date --}}
                                    <td class="px-6 py-4">
                                        {{ $article->created_at->format('d M Y') }}
                                    </td>

                                    {{-- Action --}}
                                    <td class="px-6 py-4">

                                        <div class="flex items-center justify-end">

                                            {{-- Dropdown Button --}}
                                            <button id="dropdown-button-{{ $article->id }}"
                                                data-dropdown-toggle="dropdown-{{ $article->id }}"
                                                class="inline-flex items-center p-2 text-sm font-medium text-center text-gray-500 bg-white rounded-lg hover:bg-gray-100 focus:ring-4 focus:outline-none focus:ring-gray-200"
                                                type="button">
                                                <svg class="w-5 h-5" aria-hidden="true" fill="currentColor"
                                                    viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                                                </svg>
                                            </button>

                                            {{-- Dropdown Menu --}}
                                            <div id="dropdown-{{ $article->id }}"
                                                class="hidden z-10 w-40 bg-white rounded-lg shadow">

                                                <ul class="py-2 text-sm text-gray-700"
                                                    aria-labelledby="dropdown-button-{{ $article->id }}">

                                                    {{-- Show --}}
                                                    <li>
                                                        <a {{-- href="/dashboard/articles/{{ $article->id }}" --}}
                                                            href="/dashboard/articles/{{ $article->id }}"
                                                            class="block px-4 py-2 hover:bg-gray-100">
                                                            Show
                                                        </a>
                                                    </li>

                                                    {{-- Edit --}}
                                                    <li>
                                                        <a href="/dashboard/articles/{{ $article->id }}/edit"
                                                            class="block px-4 py-2 hover:bg-gray-100">
                                                            Edit
                                                        </a>
                                                    </li>

                                                </ul>

                                                {{-- Delete --}}
                                                <div class="border-t border-gray-100 py-2">

                                                    <button type="button"
                                                        data-modal-target="popup-modal-{{ $article->id }}"
                                                        data-modal-toggle="popup-modal-{{ $article->id }}"
                                                        class="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                                                        Delete
                                                    </button>

                                                </div>
                                            </div>
                                            {{-- DELETE MODAL --}}
                                            <div id="popup-modal-{{ $article->id }}" tabindex="-1"
                                                aria-hidden="true"
                                                class="hidden fixed inset-0 z-50 items-center justify-center w-full h-full overflow-y-auto overflow-x-hidden">

                                                <div class="relative w-full max-w-md p-4">

                                                    {{-- Modal Box --}}
                                                    <div class="relative rounded-lg bg-white shadow">

                                                        {{-- Close Button --}}
                                                        <button type="button"
                                                            data-modal-hide="popup-modal-{{ $article->id }}"
                                                            class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-900">

                                                            <svg class="h-5 w-5" aria-hidden="true"
                                                                xmlns="http://www.w3.org/2000/svg" fill="none"
                                                                viewBox="0 0 24 24">
                                                                <path stroke="currentColor" stroke-linecap="round"
                                                                    stroke-linejoin="round" stroke-width="2"
                                                                    d="M6 18 17.94 6M18 18 6.06 6" />
                                                            </svg>

                                                            <span class="sr-only">
                                                                Close modal
                                                            </span>

                                                        </button>


                                                        {{-- Modal Content --}}
                                                        <div class="p-6 text-center">

                                                            {{-- Warning Icon --}}
                                                            <svg class="mx-auto mb-4 h-12 w-12 text-gray-400"
                                                                aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
                                                                fill="none" viewBox="0 0 24 24">
                                                                <path stroke="currentColor" stroke-linecap="round"
                                                                    stroke-linejoin="round" stroke-width="2"
                                                                    d="M12 13V8m0 8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                                            </svg>


                                                            {{-- Title --}}
                                                            <h3 class="mb-2 text-lg font-semibold text-gray-900">
                                                                Delete this article?
                                                            </h3>


                                                            {{-- Article Name --}}
                                                            <p class="mb-2 text-sm text-gray-600">
                                                                Are you sure you want to delete:
                                                            </p>

                                                            <p class="mb-6 font-medium text-gray-900">
                                                                "{{ $article->title }}"
                                                            </p>


                                                            {{-- Buttons --}}
                                                            <div class="flex items-center justify-center gap-3">
                                                                {{-- NO --}}
                                                                <button type="button"
                                                                    data-modal-hide="popup-modal-{{ $article->id }}"
                                                                    class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-gray-200">
                                                                    No, cancel
                                                                </button>
                                                                {{-- YES --}}
                                                                <form action="/dashboard/articles/{{ $article->id }}"
                                                                    method="POST">
                                                                    @csrf
                                                                    @method('DELETE')
                                                                    <button type="submit"
                                                                        class="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-300">
                                                                        Yes, delete
                                                                    </button>
                                                                </form>

                                                            </div>

                                                        </div>

                                                    </div>

                                                </div>

                                            </div>
                                        </div>
                </div>
                </td>
                </tr>

            @empty

                <tr>

                    <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                        No articles found.
                    </td>

                </tr>
                @endforelse

                </tbody>

                </table>

            </div>


            {{-- Pagination --}}
            <div class="border-t border-gray-200 p-4">

                {{ $articles->links() }}

            </div>

        </div>

        </div>
    </section>


</x-layout>
