<x-layout>

    <x-slot:title>
        {{ $title }}
    </x-slot:title>

    <div class="mb-6 flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">
                Categories
            </h1>

            <p class="mt-1 text-sm text-gray-500">
                Manage your article categories.
            </p>
        </div>

        <a href="/categories/create"
            class="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
            + Create Category
        </a>
    </div>


    {{-- Success Message --}}
    @if (session('success'))
        <div id="alert-success" class="mb-6 flex items-center rounded-lg bg-green-50 p-4 text-green-800" role="alert">
            <div class="text-sm font-medium">
                {{ session('success') }}
            </div>

            <button type="button" data-dismiss-target="#alert-success"
                class="ms-auto rounded-lg p-1.5 text-green-500 hover:bg-green-100">
                ✕
            </button>
        </div>
    @endif


    <div class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

        <div class="overflow-x-auto">

            <table class="w-full text-left text-sm text-gray-500">

                <thead class="bg-gray-50 text-xs uppercase text-gray-700">

                    <tr>
                        <th class="px-6 py-3">
                            #
                        </th>

                        <th class="px-6 py-3">
                            Category
                        </th>

                        <th class="px-6 py-3">
                            Slug
                        </th>

                        <th class="px-6 py-3">
                            Articles
                        </th>

                        <th class="px-6 py-3">
                            Action
                        </th>
                    </tr>

                </thead>

                <tbody>

                    @forelse ($categories as $category)
                        <tr class="border-b bg-white hover:bg-gray-50">

                            <td class="px-6 py-4">
                                {{ $categories->firstItem() + $loop->index }}
                            </td>

                            <td class="px-6 py-4 font-medium text-gray-900">
                                {{ $category->name }}
                            </td>

                            <td class="px-6 py-4">
                                {{ $category->slug }}
                            </td>

                            <td class="px-6 py-4">
                                {{ $category->posts_count }}
                            </td>

                            <td class="px-6 py-4">

                                <div class="flex items-center gap-2">

                                    <a href="/categories/{{ $category->id }}/edit"
                                        class="rounded-lg bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-200">
                                        Edit
                                    </a>

                                    <form action="/categories/{{ $category->id }}" method="POST"
                                        onsubmit="return confirm('Delete this category?')">

                                        @csrf
                                        @method('DELETE')

                                        <button type="submit"
                                            class="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-200">
                                            Delete
                                        </button>

                                    </form>

                                </div>

                            </td>

                        </tr>

                    @empty

                        <tr>
                            <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                                No categories found.
                            </td>
                        </tr>
                    @endforelse

                </tbody>

            </table>

        </div>


        <div class="p-4">
            {{ $categories->links() }}
        </div>

    </div>

</x-layout>
