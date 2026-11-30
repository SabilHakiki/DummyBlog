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
- 🖼️ Article images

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

## 👨‍💻 Author

**Sabil Hakiki**

GitHub: [@SabilHakiki](https://github.com/SabilHakiki)
