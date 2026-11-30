<x-layout>

    <x-slot:title>
        Trash
    </x-slot:title>


    {{-- Success Alert --}}
    @if (session('success'))
        <div id="alert-success"
            class="mx-auto mb-4 flex max-w-7xl items-center rounded-lg bg-green-100 p-4 text-sm text-green-800"
            role="alert">
            <svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none"
                viewBox="0 0 24 24">
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M10 11h2v5m-2 0h4m-2.592-8.5h.01M21 12a9 9 0 1 1-18 0 9 9 0 1 1 0-18 9 9 0 0 1 18 0Z" />
            </svg>

            <span class="sr-only">
                Success
            </span>

            <div class="ms-2">
                {{ session('success') }}
            </div>

            <button type="button"
                class="ms-auto -mx-1.5 -my-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg p-1.5 text-green-800 hover:bg-green-200"
                data-dismiss-target="#alert-success" aria-label="Close">
                <span class="sr-only">
                    Close
                </span>

                <svg class="h-4 w-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M6 18 17.94 6M18 18 6.06 6" />
                </svg>
            </button>
        </div>

        {{-- Auto close after 3 seconds --}}
        <script>
            setTimeout(() => {
                const alert = document.getElementById('alert-success');

                if (alert) {
                    alert.classList.add(
                        'opacity-0',
                        'transition-opacity',
                        'duration-500'
                    );

                    setTimeout(() => {
                        alert.remove();
                    }, 500);
                }
            }, 3000);
        </script>
    @endif


    <section class="bg-gray-50 p-1 sm:p-5">

        <div class="mx-auto max-w-7xl px-4 lg:px-6">

            <div class="relative overflow-hidden rounded-lg bg-white shadow-md">


                {{-- Header --}}
                <div class="flex flex-col items-start justify-between gap-4 p-4 md:flex-row md:items-center">

                    <div>
                        <h2 class="text-xl font-semibold text-gray-900">
                            Trash
                        </h2>

                        <p class="mt-1 text-sm text-gray-500">
                            Articles that have been deleted.
                        </p>
                    </div>


                    {{-- Back to Articles --}}
                    <a href="/dashboard/articles"
                        class="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">

                        <svg class="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                        </svg>

                        Back to Articles

                    </a>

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
                                    Deleted At
                                </th>

                                <th scope="col" class="px-6 py-3 text-right">
                                    Actions
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            @forelse ($articles as $article)
                                <tr class="border-b bg-white">

                                    {{-- Article --}}
                                    <th scope="row" class="px-6 py-4 font-medium text-gray-900">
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


                                    {{-- Deleted At --}}
                                    <td class="px-6 py-4">

                                        {{ $article->deleted_at->format('d M Y H:i') }}

                                    </td>


                                    {{-- Actions --}}
                                    <td class="px-6 py-4">

                                        <div class="flex items-center justify-end gap-2">


                                            {{-- RESTORE --}}
                                            <form action="/dashboard/{{ $article->id }}/restore" method="POST">

                                                @csrf
                                                @method('PATCH')

                                                <button type="submit"
                                                    class="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300">
                                                    Restore
                                                </button>

                                            </form>


                                            {{-- PERMANENT DELETE --}}
                                            <button type="button"
                                                data-modal-target="force-delete-modal-{{ $article->id }}"
                                                data-modal-toggle="force-delete-modal-{{ $article->id }}"
                                                class="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-300">
                                                Delete
                                            </button>

                                        </div>

                                    </td>

                                </tr>


                                {{-- PERMANENT DELETE MODAL --}}
                                <div id="force-delete-modal-{{ $article->id }}" tabindex="-1" aria-hidden="true"
                                    class="hidden fixed inset-0 z-50 items-center justify-center w-full h-full overflow-y-auto overflow-x-hidden">

                                    <div class="relative w-full max-w-md p-4">

                                        <div class="relative rounded-lg bg-white shadow">


                                            {{-- Close --}}
                                            <button type="button"
                                                data-modal-hide="force-delete-modal-{{ $article->id }}"
                                                class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-900">

                                                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                                                    stroke="currentColor">
                                                    <path stroke-linecap="round" stroke-linejoin="round"
                                                        stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>

                                            </button>


                                            {{-- Content --}}
                                            <div class="p-6 text-center">

                                                <svg class="mx-auto mb-4 h-12 w-12 text-red-500" fill="none"
                                                    viewBox="0 0 24 24" stroke="currentColor">
                                                    <path stroke-linecap="round" stroke-linejoin="round"
                                                        stroke-width="2"
                                                        d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
                                                </svg>


                                                <h3 class="mb-2 text-lg font-semibold text-gray-900">
                                                    Delete permanently?
                                                </h3>


                                                <p class="mb-2 text-sm text-gray-500">
                                                    This action cannot be undone.
                                                </p>


                                                <p class="mb-6 font-medium text-gray-900">
                                                    "{{ $article->title }}"
                                                </p>


                                                <div class="flex justify-center gap-3">

                                                    {{-- Permanently Delete --}}
                                                    <form action="/dashboard/{{ $article->id }}/force-delete"
                                                        method="POST">

                                                        @csrf
                                                        @method('DELETE')

                                                        <button type="submit"
                                                            class="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700">
                                                            Yes, delete permanently
                                                        </button>

                                                    </form>


                                                    {{-- Cancel --}}
                                                    <button type="button"
                                                        data-modal-hide="force-delete-modal-{{ $article->id }}"
                                                        class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">
                                                        Cancel
                                                    </button>

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            @empty

                                <tr>

                                    <td colspan="6" class="px-6 py-12 text-center">

                                        <div class="flex flex-col items-center">

                                            <svg class="mb-3 h-12 w-12 text-gray-400" fill="none"
                                                viewBox="0 0 24 24" stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                    d="M3 7h18M5 7l1 13h12l1-13M9 7V4h6v3" />
                                            </svg>

                                            <p class="text-sm font-medium text-gray-900">
                                                Trash is empty
                                            </p>

                                            <p class="mt-1 text-sm text-gray-500">
                                                Deleted articles will appear here.
                                            </p>

                                        </div>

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
