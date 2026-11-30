<nav class="bg-gray-800 border-gray-700">
    <div class="flex flex-wrap items-center justify-between px-4 lg:px-8 py-2.5">

        {{-- Logo + Menu --}}
        <div class="flex items-center gap-6">

            {{-- Logo --}}
            <a href="/" class="flex items-center">
                <img src="https://flowbite.s3.amazonaws.com/logo.svg" class="mr-3 h-8" alt="Flowbite Logo">

                <span class="self-center text-2xl font-semibold whitespace-nowrap text-white">
                    Flowbite
                </span>
            </a>

            {{-- Menu --}}
            <div class="flex items-center gap-8">

                <a href="/" class="font-medium text-gray-300 hover:text-blue-500">
                    Home
                </a>

                <a href="/posts" class="font-medium text-gray-300 hover:text-blue-500">
                    Articles
                </a>

                <a href="/dashboard/authors" class="font-medium text-gray-300 hover:text-blue-500">
                    Author
                </a>

                <a href="/about" class="font-medium text-gray-300 hover:text-blue-500">
                    About
                </a>

                <a href="/contact" class="font-medium text-gray-300 hover:text-blue-500">
                    Contact
                </a>

            </div>

        </div>


        {{-- User --}}
        <div class="flex items-center">

            @auth

                <span class="block text-sm font-semibold text-white">
                    {{ auth()->user()->name }}
                </span>
                {{-- User dropdown button --}}
                <button type="button" class="mx-3 flex rounded-full bg-gray-700 text-sm focus:ring-4 focus:ring-gray-600"
                    id="user-menu-button" aria-expanded="false" data-dropdown-toggle="dropdown">
                    <span class="sr-only">
                        Open user menu
                    </span>

                    @if (auth()->user()->avatar)
                        <img class="h-8 w-8 rounded-full object-cover"
                            src="{{ asset('storage/' . auth()->user()->avatar) }}" alt="{{ auth()->user()->name }}">
                    @else
                        <span
                            class="flex h-8 w-8 items-center justify-center rounded-full bg-gray-600 text-xs font-semibold text-white">
                            {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                        </span>
                    @endif
                </button>


                {{-- Dropdown --}}
                <div class="hidden z-50 my-4 w-56 list-none divide-y divide-gray-600 rounded bg-gray-700 text-base shadow"
                    id="dropdown">

                    {{-- User information --}}
                    <div class="px-4 py-3">

                        <span class="block text-sm font-semibold text-white">
                            {{ auth()->user()->name }}
                        </span>

                        <span class="block truncate text-sm text-gray-400">
                            {{ auth()->user()->email }}
                        </span>

                    </div>


                    {{-- Menu --}}
                    <ul class="py-1 text-gray-400">

                        <li>
                            <a href="/profile" class="block px-4 py-2 text-sm hover:bg-gray-600 hover:text-white">
                                My profile
                            </a>
                        </li>

                        <li>
                            <a href="/setting" class="block px-4 py-2 text-sm hover:bg-gray-600 hover:text-white">
                                Account settings
                            </a>
                        </li>

                    </ul>


                    {{-- Logout --}}
                    <ul class="py-1 text-gray-400">
                        <li>
                            <form action="/logout" method="POST">
                                @csrf

                                <button type="submit"
                                    class="block w-full px-4 py-2 text-left text-sm hover:bg-gray-600 hover:text-white">
                                    Sign out
                                </button>

                            </form>
                        </li>
                    </ul>

                </div>
            @else
                {{-- Belum login --}}
                <a href="/login"
                    class="mr-2 rounded-lg px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-800 lg:px-5 lg:py-2.5">
                    Log in
                </a>

            @endauth

        </div>

    </div>
</nav>
