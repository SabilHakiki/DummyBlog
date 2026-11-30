<x-layout>
    <x-slot:title>{{ $title }}</x-slot:title>

    <div class="mx-auto max-w-5xl space-y-6">

        {{-- Profile Information --}}
        <div class="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div class="border-b border-gray-200 px-6 py-5">
                <h2 class="text-xl font-semibold text-gray-900">
                    Profile Information
                </h2>
                <p class="mt-1 text-sm text-gray-500">
                    Update your profile information and profile photo.
                </p>
            </div>

            <form action="{{ route('profile.update') }}" method="POST" enctype="multipart/form-data" class="p-6">
                @csrf
                @method('PUT')

                <div class="space-y-6 p-6">

                    {{-- Avatar --}}
                    <div>
                        <label class="mb-3 block text-sm font-medium text-gray-900">
                            Profile Photo
                        </label>

                        <div class="flex items-center gap-5">
                            <div>
                                @if ($user->avatar)
                                    <img id="avatar-preview" src="{{ asset('storage/' . $user->avatar) }}"
                                        alt="{{ $user->name }}" class="h-20 w-20 rounded-full object-cover">
                                @else
                                    <div id="avatar-placeholder"
                                        class="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-2xl font-semibold text-gray-500">
                                        {{ strtoupper(substr($user->name, 0, 1)) }}
                                    </div>
                                @endif
                            </div>

                            <div>
                                <input type="file" name="avatar" id="avatar" accept="image/*"
                                    class="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm text-gray-900 focus:outline-none">

                                <p class="mt-1 text-xs text-gray-500">
                                    JPG, JPEG, PNG, or WEBP. Max 2 MB.
                                </p>

                                @error('avatar')
                                    <p class="mt-1 text-sm text-red-600">
                                        {{ $message }}
                                    </p>
                                @enderror
                            </div>
                        </div>
                    </div>

                    {{-- Name --}}
                    <div>
                        <label for="name" class="mb-2 block text-sm font-medium text-gray-900">
                            Name
                        </label>

                        <input type="text" name="name" id="name" value="{{ old('name', $user->name) }}"
                            required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('name')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Username --}}
                    <div>
                        <label for="username" class="mb-2 block text-sm font-medium text-gray-900">
                            Username
                        </label>

                        <input type="text" name="username" id="username"
                            value="{{ old('username', $user->username) }}" required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('username')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Email --}}
                    <div>
                        <label for="email" class="mb-2 block text-sm font-medium text-gray-900">
                            Email
                        </label>

                        <input type="email" name="email" id="email" value="{{ old('email', $user->email) }}"
                            required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('email')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Phone --}}
                    <div>
                        <label for="phone" class="mb-2 block text-sm font-medium text-gray-900">
                            Phone
                        </label>

                        <input type="text" name="phone" id="phone" value="{{ old('phone', $user->phone) }}"
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('phone')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Bio --}}
                    <div>
                        <label for="bio" class="mb-2 block text-sm font-medium text-gray-900">
                            Bio
                        </label>

                        <textarea name="bio" id="bio" rows="4"
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                            placeholder="Tell something about yourself...">{{ old('bio', $user->bio) }}</textarea>

                        @error('bio')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Role --}}
                    <div>
                        <label class="mb-2 block text-sm font-medium text-gray-900">
                            Role
                        </label>

                        <input type="text" value="{{ ucfirst($user->role) }}" disabled
                            class="block w-full rounded-lg border border-gray-200 bg-gray-100 p-2.5 text-sm text-gray-500">

                        <p class="mt-1 text-xs text-gray-500">
                            Your role can only be changed by an administrator.
                        </p>
                    </div>

                </div>

                <div class="flex justify-end border-t border-gray-200 px-6 py-4">
                    <button type="submit"
                        class="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300">
                        Save Changes
                    </button>
                </div>
            </form>
        </div>


        {{-- Change Password --}}
        <div class="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div class="border-b border-gray-200 px-6 py-5">
                <h2 class="text-xl font-semibold text-gray-900">
                    Change Password
                </h2>

                <p class="mt-1 text-sm text-gray-500">
                    Make sure your new password is secure.
                </p>
            </div>

            <form action="{{ route('profile.password') }}" method="POST" class="p-6">
                @csrf
                @method('PUT')

                <div class="space-y-6 p-6">

                    {{-- Current Password --}}
                    <div>
                        <label for="current_password" class="mb-2 block text-sm font-medium text-gray-900">
                            Current Password
                        </label>

                        <input type="password" name="current_password" id="current_password" required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('current_password')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- New Password --}}
                    <div>
                        <label for="password" class="mb-2 block text-sm font-medium text-gray-900">
                            New Password
                        </label>

                        <input type="password" name="password" id="password" required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">

                        @error('password')
                            <p class="mt-1 text-sm text-red-600">
                                {{ $message }}
                            </p>
                        @enderror
                    </div>

                    {{-- Confirm Password --}}
                    <div>
                        <label for="password_confirmation" class="mb-2 block text-sm font-medium text-gray-900">
                            Confirm New Password
                        </label>

                        <input type="password" name="password_confirmation" id="password_confirmation" required
                            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500">
                    </div>

                </div>

                <div class="flex justify-end border-t border-gray-200 px-6 py-4">
                    <button type="submit"
                        class="rounded-lg bg-gray-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-300">
                        Update Password
                    </button>
                </div>
            </form>
        </div>

    </div>


    <script>
        const avatarInput = document.getElementById('avatar');
        const avatarPreview = document.getElementById('avatar-preview');
        const avatarPlaceholder = document.getElementById('avatar-placeholder');

        avatarInput?.addEventListener('change', function() {
            const file = this.files[0];

            if (!file) {
                return;
            }

            const reader = new FileReader();

            reader.onload = function(e) {
                if (avatarPreview) {
                    avatarPreview.src = e.target.result;
                    avatarPreview.classList.remove('hidden');
                }

                if (avatarPlaceholder) {
                    avatarPlaceholder.classList.add('hidden');
                }
            };

            reader.readAsDataURL(file);
        });
    </script>
</x-layout>
