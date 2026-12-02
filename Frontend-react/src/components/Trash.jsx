import { useState } from "react";
import { useAsyncEffect } from "../hooks/useAsyncEffect";
import { useToast } from "../hooks/useToast";
import api from "../api";

function Trash() {
  const [articles, setArticles] = useState([]);
  const [deleteArticle, setDeleteArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { showToast } = useToast();

  async function fetchTrash() {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/trash");

      const pld=response.data; setArticles(pld.data ?? []);
    } catch (error) {
      setError(error.response?.data?.message || "Gagal mengambil data Trash");
    } finally {
      setLoading(false);
    }
  }

  useAsyncEffect(() => fetchTrash(), []);

  async function handleRestore(id) {
    try {
      const response = await api.post(`/trash/${id}/restore`);

      setArticles((currentArticles) =>
        currentArticles.filter((article) => article.id !== id),
      );

      showToast(response.data.message);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Gagal merestore Article",
        "error",
      );
    }
  }

  async function handlePermanentDelete() {
    if (!deleteArticle) {
      return;
    }

    try {
      const response = await api.delete(`/trash/${deleteArticle.id}`);

      setArticles((currentArticles) =>
        currentArticles.filter((article) => article.id !== deleteArticle.id),
      );
      setDeleteArticle(null);

      showToast(response.data.message);
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Gagal menghapus Permanent Article, error",
      );
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading Trash...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-lg bg-red-100 p-4 text-red-700">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Trash
        </h1>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Artikel yang telah dihapus
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow dark:bg-gray-800">
          <p className="text-gray-500 dark:text-gray-400">
            Trash masih kosong.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow dark:bg-gray-800">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Article</th>
                <th className="px-6 py-3">Author</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Deleted At</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {articles.map((article) => (
                <tr
                  key={article.id}
                  className="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
                >
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {article.title}
                  </td>

                  <td className="px-6 py-4">{article.author?.name || "-"}</td>

                  <td className="px-6 py-4">{article.category?.name || "-"}</td>

                  <td className="px-6 py-4">
                    {new Date(article.deleted_at).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleRestore(article.id)}
                        className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                      >
                        Restore
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteArticle(article)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {deleteArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Hapus Article Permanen?
            </h2>

            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              Apakah kamu yakin ingin menghapus article:
            </p>

            <p className="mt-2 font-semibold text-gray-900 dark:text-white">
              "{deleteArticle.title}"
            </p>

            <p className="mt-3 text-sm text-red-400">
              Article yang dihapus secara permanen tidak dapat dikembalikan
              lagi.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteArticle(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handlePermanentDelete}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Trash;
