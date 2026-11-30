<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">

    @vite(['resources/css/app.css', 'resources/js/app.js'])

    <title>{{ $title }}</title>
</head>

<body class="bg-gray-100">
    <x-navbar></x-navbar>

    <div class="flex">

        @auth

            {{-- Sidebar --}}
            <x-sidebar />
        @endauth

        {{-- Content --}}
        <main class="flex-1">

            {{-- Header --}}
            <x-header>
                {{ $title ?? 'Home' }}
            </x-header>

            {{-- Isi halaman --}}
            <div class="p-6">
                {{ $slot }}
            </div>

        </main>

    </div>


</body>

</html>
