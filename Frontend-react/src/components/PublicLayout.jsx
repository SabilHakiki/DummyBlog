import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PublicLayout() {
  const { currentUser, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between max-w-6xl px-4 py-4 mx-auto">
          <Link
            to="/blog"
            className="text-xl font-bold text-gray-900 dark:text-white"
          >
            Blog
          </Link>

          {!loading &&
            (currentUser ? (
              <Link
                to="/dashboard"
                className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Login
              </Link>
            ))}
        </div>
      </header>

      <main className="max-w-6xl px-4 py-8 mx-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default PublicLayout;
