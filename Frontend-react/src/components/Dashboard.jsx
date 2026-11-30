import { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await api.get("/dashboard");

        setDashboard(response.data);
      } catch (error) {
        // setError(error.message);

        setError(error.response?.data?.message || error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-gray-600 dark:text-gray-300">Loading dashboard...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-6">
        <p className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Ringkasan artikel dan aktivitas blog.
        </p>
      </div>

      {/* Statistik */}
      <div className="grid gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Total Articles
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {dashboard.total_articles}
          </h2>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Published
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {dashboard.published_articles}
          </h2>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Draft
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {dashboard.draft_articles}
          </h2>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Categories
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {dashboard.total_categories}
          </h2>
        </div>
      </div>

      {/* Recent Articles */}
      <div className="bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Articles
            </h2>
          </div>

          <Link
            to="/articles"
            className="text-sm font-medium text-blue-400 hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Author</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>

            <tbody>
              {dashboard.recent_articles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center">
                    Belum Ada Article
                  </td>
                </tr>
              ) : (
                dashboard.recent_articles.map((article) => (
                  <tr key={article.id}>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {article.title}
                    </td>
                    <td className="px-6 py-4">{article.author?.name}</td>
                    <td className="px-6 py-4">{article.category?.name}</td>
                    <td className="px-6 py-4">{article.status}</td>
                    <td className="px-6 py-4">
                      {formatDate(article.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
