import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./avatar";
import NotificationBell from "./NotificationBell";

function Layout() {
  const { currentUser, logout } = useAuth();

  const navigate = useNavigate();
  async function handleLogout() {
    await logout();

    navigate("/login");
  }

  const [articleOpen, setArticleOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  function toggleDarkMode() {
    const next = !darkMode;

    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <div>
      <nav className="bg-gray-800 px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <span className="text-xl font-bold text-white">Dummy Blog</span>

          <div className="ml-auto flex items-center gap-4">
            {currentUser && (
              <Link
                to="/profile"
                className="flex items-center gap-2 text-gray-300 hover:text-white"
              >
                <Avatar
                  name={currentUser.name}
                  avatar={currentUser.avatar}
                  size="sm"
                />
                <span className="hover:underline">{currentUser.name}</span>
              </Link>
            )}

            <NotificationBell />
          </div>
        </div>
      </nav>

      {/* Konten yang scroll sendiri, supaya sidebar tidak ikut naik */}
      <div className="flex h-[calc(100vh-60px)] overflow-hidden bg-gray-100 dark:bg-gray-900">
        <aside className="flex w-58 shrink-0 flex-col overflow-y-auto border-r border-gray-700 bg-gray-600 p-4">
          <div className="px-2 py-3 text-center border-b border-gray-200 dark:border-gray-700">
            <p className="text-lg font-semibold text-white">
              {currentUser?.name}
            </p>

            <p className="text-sm text-gray-400">@{currentUser?.username}</p>

            <span
              className={
                currentUser?.role === "admin"
                  ? "inline-block mt-2 px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded dark:bg-red-900 dark:text-red-300"
                  : "inline-block mt-2 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded dark:bg-blue-900 dark:text-blue-300"
              }
            >
              {currentUser?.role}
            </span>
          </div>

          <nav className="flex flex-1 flex-col gap-2 text-left">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                isActive
                  ? "px-3 py-2 text-white bg-blue-600 rounded-lg"
                  : "px-3 py-2 text-gray-300 rounded-lg hover:text-white hover:bg-gray-700"
              }
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/dashboard/blog"
              end
              className={({ isActive }) =>
                isActive
                  ? "px-3 py-2 text-white bg-blue-600 rounded-lg"
                  : "px-3 py-2 text-gray-300 rounded-lg hover:text-white hover:bg-gray-700"
              }
            >
              <span>Blog</span>
            </NavLink>

            <NavLink
              to="/bookmarks"
              className={({ isActive }) =>
                isActive
                  ? "px-3 py-2 text-white bg-blue-600 rounded-lg"
                  : "px-3 py-2 text-gray-300 rounded-lg hover:text-white hover:bg-gray-700"
              }
            >
              Bookmark
            </NavLink>

            <div>
              <button
                type="button"
                onClick={() => setArticleOpen(!articleOpen)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-gray-300 hover:bg-gray-700 hover:text-white"
              >
                <span>Articles</span>

                <span
                  className={`transition-transform duration-200 ${
                    articleOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              {articleOpen && (
                <ul className="mt-1 space-y-1">
                  <li>
                    <NavLink
                      to="/articles"
                      end
                      className={({ isActive }) =>
                        isActive
                          ? "block rounded-lg bg-blue-600 px-3 py-2 pl-8 text-white"
                          : "block rounded-lg px-3 py-2 pl-8 text-gray-300 hover:bg-gray-700 hover:text-white"
                      }
                    >
                      My Articles
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/articles/create"
                      className={({ isActive }) =>
                        isActive
                          ? "block rounded-lg bg-blue-600 px-3 py-2 pl-8 text-white"
                          : "block rounded-lg px-3 py-2 pl-8 text-gray-300 hover:bg-gray-700 hover:text-white"
                      }
                    >
                      Create Article
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/trash"
                      className={({ isActive }) =>
                        isActive
                          ? "block rounded-lg bg-blue-600 px-3 py-2 pl-8 text-white"
                          : "block rounded-lg px-3 py-2 pl-8 text-gray-300 hover:bg-gray-700 hover:text-white"
                      }
                    >
                      Trash
                    </NavLink>
                  </li>
                </ul>
              )}
            </div>

            <NavLink
              to="/users"
              className={({ isActive }) =>
                isActive
                  ? "px-3 py-2 text-white bg-blue-600 rounded-lg"
                  : "px-3 py-2 text-gray-300 rounded-lg hover:text-white hover:bg-gray-700"
              }
            >
              Users
            </NavLink>

            {currentUser?.role === "admin" && (
              <NavLink
                to="/categories"
                className={({ isActive }) =>
                  isActive
                    ? "px-3 py-2 text-white bg-blue-600 rounded-lg"
                    : "px-3 py-2 text-gray-300 rounded-lg hover:text-white hover:bg-gray-700"
                }
              >
                Kategori
              </NavLink>
            )}
          </nav>

          {/* Menu bawah sidebar */}
          <div className="mt-6 space-y-2 border-t border-gray-500 pt-4 text-left">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700 hover:text-white"
            >
              <span aria-hidden="true">{darkMode ? "☀️" : "🌙"}</span>
              {darkMode ? "Mode terang" : "Mode gelap"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <span aria-hidden="true">↪</span>
              Logout
            </button>
          </div>
        </aside>

        <main id="main-content" className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
