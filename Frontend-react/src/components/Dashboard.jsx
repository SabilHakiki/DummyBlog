import { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";
import ViewsChart from "./ViewsChart";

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

  function formatNumber(value) {
    return Number(value ?? 0).toLocaleString("id-ID");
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

  const stats = [
    { label: "Total Artikel", value: dashboard.total_articles },
    { label: "Terbit", value: dashboard.published_articles },
    { label: "Draf", value: dashboard.draft_articles },
    { label: "Terjadwal", value: dashboard.scheduled_articles },
    { label: "Kategori", value: dashboard.total_categories },
    { label: "Jumlah dibaca", value: dashboard.total_views },
    { label: "Total Suka", value: dashboard.total_likes },
  ];

  const popularArticles = dashboard.popular_articles ?? [];
  const recentArticles = dashboard.recent_articles ?? [];
  const categories = dashboard.views_by_category ?? [];
  const maxCategoryViews = Math.max(
    1,
    ...categories.map((item) => Number(item.total) || 0),
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Ringkasan artikel, pembacaan, dan aktivitas blog secara langsung.
        </p>
      </div>

      {/* Statistik */}
      <div className="grid gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
          >
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {stat.label}
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
              {formatNumber(stat.value)}
            </h2>
          </div>
        ))}
      </div>

      {/* Grafik & artikel populer */}
      <div className="grid gap-6 mb-8 lg:grid-cols-3">
        <section className="p-5 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700 lg:col-span-2">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Grafik Jumlah dibaca
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                7 hari terakhir
              </p>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatNumber(dashboard.total_views)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                total dibaca
              </p>
            </div>
          </div>

          <ViewsChart data={dashboard.views_trend ?? []} />
        </section>

        <section className="p-5 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Artikel Populer
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Diurutkan dari pembacaan & reaksi
          </p>

          <div className="mt-4 space-y-1">
            {popularArticles.length === 0 ? (
              <p className="py-6 text-sm text-center text-gray-500 dark:text-gray-400">
                Belum ada artikel populer.
              </p>
            ) : (
              popularArticles.map((article, index) => (
                <Link
                  key={article.id}
                  to={`/blog/${article.slug ?? article.id}`}
                  className="flex items-start gap-3 p-2 -mx-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <span className="flex items-center justify-center flex-none w-7 h-7 text-xs font-bold text-white bg-blue-600 rounded-full">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-gray-900 truncate dark:text-white">
                      {article.title}
                    </span>
                    <span className="block mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {formatNumber(article.views_count)} dibaca &middot;{" "}
                      {formatNumber(article.likes_count)} suka
                    </span>
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Distribusi pembacaan per kategori */}
      <section className="p-5 mb-8 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Pembacaan per Kategori
        </h2>

        {categories.length === 0 ? (
          <p className="py-6 text-sm text-center text-gray-500 dark:text-gray-400">
            Belum ada data pembacaan.
          </p>
        ) : (
          <div className="grid gap-5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-200">
                    {item.name}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatNumber(item.total)}
                  </span>
                </div>
                <div className="h-2 mt-2 overflow-hidden bg-gray-100 rounded-full dark:bg-gray-700">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{
                      width: `${Math.round((Number(item.total) / maxCategoryViews) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
                <th className="px-6 py-3">Dibaca</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>

            <tbody>
              {recentArticles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-6 text-center">
                    Belum Ada Article
                  </td>
                </tr>
              ) : (
                recentArticles.map((article) => (
                  <tr key={article.id}>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {article.title}
                    </td>
                    <td className="px-6 py-4">{article.author?.name}</td>
                    <td className="px-6 py-4">{article.category?.name}</td>
                    <td className="px-6 py-4">{article.status}</td>
                    <td className="px-6 py-4">
                      {formatNumber(article.views_count)}
                    </td>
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
