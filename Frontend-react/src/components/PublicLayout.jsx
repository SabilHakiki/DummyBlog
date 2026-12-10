import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { appUrl } from "../api";

function PublicLayout() {
  const { currentUser, loading } = useAuth();
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  function toggleDarkMode() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  const navClass = ({ isActive }) =>
    isActive
      ? "text-sm font-medium text-blue-600 dark:text-blue-400"
      : "text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white";

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900">
      <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link
            to="/blog"
            className="text-xl font-bold text-gray-900 dark:text-white"
          >
            Dummy<span className="text-blue-600 dark:text-blue-400">Blog</span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-5" aria-label="Navigasi utama">
            <NavLink to="/blog" className={navClass}>Blog</NavLink>
            <NavLink to="/about" className={navClass}>Tentang</NavLink>
            <NavLink to="/contact" className={navClass}>Kontak</NavLink>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <span aria-hidden="true">{darkMode ? "☀️" : "🌙"}</span>
            </button>

            {!loading &&
              (currentUser ? (
                <Link
                  to="/dashboard"
                  className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Register
                  </Link>
                </>
              ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-gray-500 sm:flex-row dark:text-gray-400">
          <p>© {new Date().getFullYear()} DummyBlog</p>
          <nav className="flex items-center gap-5" aria-label="Navigasi footer">
            <Link to="/blog" className="hover:text-gray-900 dark:hover:text-white">Blog</Link>
            <Link to="/about" className="hover:text-gray-900 dark:hover:text-white">Tentang</Link>
            <Link to="/contact" className="hover:text-gray-900 dark:hover:text-white">Kontak</Link>
            <a
              href={`${appUrl}/rss`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-gray-900 dark:hover:text-white"
            >
              RSS
            </a>
            <a
              href={`${appUrl}/sitemap.xml`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-gray-900 dark:hover:text-white"
            >
              Sitemap
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
