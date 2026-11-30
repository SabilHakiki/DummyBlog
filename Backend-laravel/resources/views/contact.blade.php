<x-layout>
    <x-slot:title>{{ $title }}</x-slot:title>


    <div class="mx-auto max-w-6xl">
        <div class="mb-10 text-center">
            <h1 class="text-3xl font-bold tracking-tight text-gray-900">
                Get in Touch
            </h1>

            <p class="mx-auto mt-3 max-w-2xl text-gray-500">
                Have a question, suggestion, or want to work together?
                Feel free to send me a message.
            </p>
        </div>

        <div class="grid gap-8 lg:grid-cols-3">

            <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <h2 class="mb-2 text-xl font-semibold text-gray-900">
                    Contact Information
                </h2>

                <p class="mb-8 text-sm leading-6 text-gray-500">
                    You can reach me through the information below.
                    I will try to respond as soon as possible.
                </p>

                {{-- Email --}}
                <div class="mb-6 flex items-start gap-4">

                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                        <svg class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-gray-900">
                            Email
                        </h3>

                        <p class="mt-1 text-sm text-gray-500">
                            example@email.com
                        </p>
                    </div>

                </div>


                {{-- Phone --}}
                <div class="mb-6 flex items-start gap-4">

                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                        <svg class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M3 5a2 2 0 012-2h2.28a2 2 0 011.94 1.515L10 8a2 2 0 01-.52 1.95l-1.27 1.27a16.88 16.88 0 006.57 6.57l1.27-1.27A2 2 0 0118 16l3.485.78A2 2 0 0123 18.72V21a2 2 0 01-2 2h-1C10.06 23 3 15.94 3 7V5z" />
                        </svg>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-gray-900">
                            Phone
                        </h3>

                        <p class="mt-1 text-sm text-gray-500">
                            +62 8xxxxxxxxxx
                        </p>
                    </div>

                </div>


                {{-- Location --}}
                <div class="mb-6 flex items-start gap-4">

                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                        <svg class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                            stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M12 21s8-4.5 8-11a8 8 0 10-16 0c0 6.5 8 11 8 11z" />

                            <circle cx="12" cy="10" r="2.5" />
                        </svg>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-gray-900">
                            Location
                        </h3>

                        <p class="mt-1 text-sm text-gray-500">
                            Indonesia
                        </p>
                    </div>

                </div>


                {{-- Social Media --}}
                <div class="border-t border-gray-200 pt-6">

                    <h3 class="mb-4 text-sm font-semibold text-gray-900">
                        Follow Me
                    </h3>

                    <div class="flex gap-3">

                        <a href="#"
                            class="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
                            aria-label="GitHub">
                            <span class="text-xs font-semibold">
                                GH
                            </span>
                        </a>

                        <a href="#"
                            class="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
                            aria-label="LinkedIn">
                            <span class="text-xs font-semibold">
                                IN
                            </span>
                        </a>

                    </div>

                </div>

            </div>


            {{-- Contact Form --}}
            <div class="rounded-xl border border-gray-200 bg-white shadow-sm lg:col-span-2">

                <div class="border-b border-gray-200 p-6">

                    <h2 class="text-xl font-semibold text-gray-900">
                        Send a Message
                    </h2>

                    <p class="mt-1 text-sm text-gray-500">
                        Fill out the form below and I will get back to you.
                    </p>

                </div>


                <form action="#" method="POST" class="p-6">

                    @csrf

                    <div class="grid gap-6 md:grid-cols-2">

                        {{-- Name --}}
                        <div>
                            <label for="name" class="mb-2 block text-sm font-medium text-gray-900">
                                Name
                            </label>

                            <input type="text" id="name" name="name" placeholder="Your name"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-gray-800 focus:ring-gray-800"
                                required>
                        </div>


                        {{-- Email --}}
                        <div>
                            <label for="email" class="mb-2 block text-sm font-medium text-gray-900">
                                Email
                            </label>

                            <input type="email" id="email" name="email" placeholder="you@example.com"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-gray-800 focus:ring-gray-800"
                                required>
                        </div>


                        {{-- Subject --}}
                        <div class="md:col-span-2">

                            <label for="subject" class="mb-2 block text-sm font-medium text-gray-900">
                                Subject
                            </label>

                            <input type="text" id="subject" name="subject" placeholder="What is this about?"
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-gray-800 focus:ring-gray-800"
                                required>

                        </div>


                        {{-- Message --}}
                        <div class="md:col-span-2">

                            <label for="message" class="mb-2 block text-sm font-medium text-gray-900">
                                Message
                            </label>

                            <textarea id="message" name="message" rows="6" placeholder="Write your message..."
                                class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-gray-800 focus:ring-gray-800"
                                required></textarea>

                        </div>

                    </div>


                    {{-- Submit --}}
                    <div class="mt-6">

                        <button type="submit"
                            class="rounded-lg bg-gray-800 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-300">
                            Send Message
                        </button>

                    </div>

                </form>

            </div>

        </div>
    </div>


</x-layout>
