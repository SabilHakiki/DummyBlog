<!-- Tombol buka sidebar - hanya mobile -->
<button data-drawer-target="default-sidebar" data-drawer-toggle="default-sidebar" aria-controls="default-sidebar"
    type="button"
    class="ms-3 mt-3 inline-flex items-center rounded-lg p-2 text-sm text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 md:hidden">
    <span class="sr-only">Open sidebar</span>

    <svg class="h-6 w-6" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
        <path clip-rule="evenodd" fill-rule="evenodd"
            d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z">
        </path>
    </svg>
</button>


<!-- Sidebar -->
<aside id="default-sidebar"
    class="fixed left-0 top-0 z-40 h-screen w-64 -translate-x-full bg-gray-800 text-white transition-transform md:sticky md:top-0 md:h-screen md:w-64 md:translate-x-0"
    aria-label="Sidebar">

    <div class="h-full overflow-y-auto px-3 py-4">

        <!-- Header sidebar -->
        <div class="mb-5 flex items-center justify-between">

            <h2 class="text-lg font-semibold">
                Menu
            </h2>

            <!-- Tombol tutup -->
            <button type="button" data-drawer-hide="default-sidebar" aria-controls="default-sidebar"
                class="inline-flex items-center rounded-lg p-2 text-sm text-gray-400 hover:bg-gray-700 hover:text-white md:hidden">
                <span class="sr-only">
                    Close sidebar
                </span>

                <svg class="h-6 w-6" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

        </div>


        <!-- Menu -->
        <nav class="space-y-2">

            <a href="/dashboard" class="block rounded-lg px-4 py-2 hover:bg-gray-700">
                Dashboard
            </a>

            <li>
                <button type="button"
                    class="flex items-center p-2 w-full text-base font-normal rounded-lg px-4 py-2 hover:bg-gray-700"
                    aria-controls="dropdown-pages" data-collapse-toggle="dropdown-pages">
                    {{-- <svg aria-hidden="true" class="shrink-0 w-6 h-6 text-gray-400 transition duration-75 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"></path></svg> --}}
                    <span class="flex-1 text-left whitespace-nowrap">Article</span>
                    <svg aria-hidden="true" class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd"
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                            clip-rule="evenodd"></path>
                    </svg>
                </button>
                <ul id="dropdown-pages" class="hidden py-2 space-y-2">
                    <li>
                        <a href="/dashboard/articles"
                            class="flex items-center p-2 pl-11 w-full text-base font-normal rounded-lg px-4 py-2 hover:bg-gray-700">
                            All Articles</a>
                    </li>
                    <li>
                        <a href="/dashboard/articles/create"
                            class="flex items-center p-2 pl-11 w-full text-base font-normaL rounded-lg px-4 py-2 hover:bg-gray-700">
                            Create Article</a>
                    </li>
                    <li>
                        <a href="/dashboard/trash"
                            class="flex items-center p-2 pl-11 w-full text-base font-normal rounded-lg px-4 py-2 hover:bg-gray-700">
                            Trash</a>
                    </li>
                </ul>
            </li>

            <a href="/categories" class="block rounded-lg px-4 py-2 hover:bg-gray-700">
                Categories
            </a>

            <a href="/dashboard/authors" class="block rounded-lg px-4 py-2 hover:bg-gray-700">
                Authors
            </a>

            <a href="/profile" class="block rounded-lg px-4 py-2 hover:bg-gray-700">
                Profile
            </a>

        </nav>

    </div>

</aside>
