<x-layout>
    <x-slot:title>{{ $title }}</x-slot:title>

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
    <div class="mx-auto max-w-4xl">

        {{-- Profile Card --}}
        <div class="rounded-xl border border-gray-200 bg-white shadow-sm">

            {{-- Profile Header --}}
            <div class="border-b border-gray-200 p-6">
                <div class="flex items-center gap-5">

                    {{-- Avatar --}}
                    <div>
                        @if ($user->avatar)
                            <img src="{{ asset('storage/' . $user->avatar) }}" alt="{{ $user->name }}"
                                class="h-24 w-24 rounded-full object-cover">
                        @else
                            <div
                                class="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-2xl font-semibold text-gray-500">
                                {{ strtoupper(substr($user->name, 0, 1)) }}
                            </div>
                        @endif
                    </div>

                    <div>
                        <h2 class="text-xl font-semibold text-gray-900">
                            {{ $user->name }}
                        </h2>

                        <p class="text-sm text-gray-500">
                            {{ '@' . $user->username }}
                        </p>

                        <span
                            class="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-700">
                            {{ $user->role }}
                        </span>
                    </div>

                </div>
            </div>

            {{-- Profile Information --}}
            <div class="p-6">

                <h3 class="mb-5 text-lg font-semibold text-gray-900">
                    Personal Information
                </h3>

                <div class="grid gap-6 md:grid-cols-2">

                    {{-- Name --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Name
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ $user->name }}
                        </div>
                    </div>

                    {{-- Username --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Username
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ '@' . $user->username }}
                        </div>
                    </div>

                    {{-- Email --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Email
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ $user->email }}
                        </div>
                    </div>

                    {{-- Phone --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Phone
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ $user->phone ?: '-' }}
                        </div>
                    </div>

                    {{-- Role --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Role
                        </label>

                        <div
                            class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm capitalize text-gray-900">
                            {{ $user->role }}
                        </div>
                    </div>

                    {{-- Joined --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Joined
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ $user->created_at->format('d F Y') }}
                        </div>
                    </div>

                    {{-- Bio --}}
                    <div class="md:col-span-2">
                        <label class="mb-2 block text-sm font-medium text-gray-700">
                            Bio
                        </label>

                        <div
                            class="min-h-24 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900">
                            {{ $user->bio ?: 'No bio available.' }}
                        </div>
                    </div>

                </div>

                {{-- Settings Button --}}
                <div class="mt-8 border-t border-gray-200 pt-6">
                    <a href="/setting"
                        class="inline-flex items-center rounded-lg bg-gray-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700">
                        Account Settings
                    </a>
                </div>

            </div>
        </div>

    </div>
</x-layout>
