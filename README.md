# DummyBlog

Full-stack blog application built with **Laravel** as the REST API backend and **React** as the frontend.

## 🚀 Tech Stack

### Backend

- Laravel
- Laravel Sanctum
- SQLite (default; MySQL bisa dikonfigurasi lewat `.env`)
- REST API

### Frontend

- React
- Vite
- Axios
- Tailwind CSS

## ✨ Features

- 🔐 Authentication & authorization
- 👤 User management
- 🛡️ Role-based access control
- 📝 Create, edit, and delete articles
- 🗑️ Trash & restore articles
- 📂 Category management
- 🔎 Article search
- 💬 Comments
- ❤️ Article reactions (dummy like/bookmark seeder included)
- 🔖 Bookmarks
- 📈 Live dashboard: jumlah dibaca, tren 7 hari, grafik kategori, dan artikel populer
- 👀 View counter per artikel (deduplicated per browser tab)
- 🔔 Notifications
- 👤 User profile
- 🔑 Password management
- 📄 Pagination
- 🖼️ Article images (otomatis di-resize & dikonversi ke WebP bila memungkinkan)
- 🏷️ Tags (banyak tag per artikel, filter di `/blog?tag=...`)
- 🗓️ Jadwal terbit artikel (`scheduled` + `published_at`)
- 🔗 Slug manual, excerpt & teks alternatif gambar; slug lama dialihkan otomatis
- 📖 Artikel terkait, tombol bagikan/salin tautan, progress membaca & daftar isi
- 👥 Ikuti penulis & notifikasi artikel baru
- 💬 Balasan komentar, edit komentar, dan antrean moderasi untuk admin
- 💾 Autosave draf artikel di browser & pratinjau sebelum terbit
- 🗺️ `sitemap.xml` & RSS feed, halaman Tentang/Kontak publik

## 👥 User Roles

### Admin

Admin can:

- Manage users
- Manage articles
- Manage categories
- View and manage application data

### Author

Author can:

- View users
- Create articles
- Edit their own articles
- Delete their own articles
- Manage their own content

### Reader

Akun baru hasil registrasi adalah **reader**. Reader dapat membaca dan
mengomentari artikel (komentar menunggu moderasi admin), memberi like,
menyimpan bookmark, dan mengikuti penulis. Admin dapat menaikkan role
pengguna menjadi author lewat halaman Pengguna.

## 📁 Project Structure

```text
DummyBlog/
├── Backend-laravel/
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   └── ...
│
├── Frontend-react/
│   ├── src/
│   ├── public/
│   └── ...
│
└── README.md
```

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/SabilHakiki/DummyBlog.git
cd DummyBlog
```

### 2. Backend Setup

```bash
cd Backend-laravel
composer install
```

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Generate application key:

```bash
php artisan key:generate
```

The default database is SQLite. Make sure `Backend-laravel/database/database.sqlite` exists, then run:

```bash
php artisan migrate
```

Seed dummy categories, users, articles, reactions, and view history:

```bash
php artisan db:seed
```

On an existing database, you can refresh only the engagement dummy data:

```bash
php artisan db:seed --class=PostReactionSeeder
php artisan db:seed --class=PostViewSeeder
```

To use MySQL instead, set `DB_CONNECTION=mysql` and the `DB_*` credentials in `.env` before migrating.

Artikel terjadwal diterbitkan otomatis oleh scheduler Laravel. Saat menjalankan
server di production, pastikan `php artisan schedule:run` berjalan tiap menit
(mis. lewat cron), atau jadwalkan manual:

```bash
php artisan posts:publish-scheduled
```

`FRONTEND_URL` di `.env` backend dipakai untuk URL pada sitemap, RSS, dan
notifikasi. Formulir kontak mengirim email ke `CONTACT_RECIPIENT`
(bila kosong, memakai `MAIL_FROM_ADDRESS`).

Alternatif: jalankan semuanya dengan Docker dari root proyek:

```bash
docker compose up
# frontend: http://localhost:5173  backend: http://localhost:8000
```

If you also want to use the built-in Blade pages, build their assets from `Backend-laravel`:

```bash
npm install
npm run build
```

Start the Laravel server:

```bash
php artisan serve
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend-react
npm install
npm run dev
```

Then open the URL provided by Vite.

## 🔑 Environment Variables

The `.env` files are intentionally **not included in this repository**.

Create your own `.env` files based on the provided `.env.example`.

Never upload passwords, API keys, database credentials, or other sensitive information to GitHub.

## 📌 Project Status

This project is currently under development and is being used as a learning and portfolio project for building a full-stack web application with Laravel and React.

GitHub Actions (`.github/workflows/ci.yml`) runs the Laravel test suite plus
frontend lint & build on every push and pull request.

## 👨‍💻 Author

**Sabil Hakiki**

GitHub: [@SabilHakiki](https://github.com/SabilHakiki)
