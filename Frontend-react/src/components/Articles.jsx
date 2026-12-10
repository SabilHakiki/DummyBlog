import { useState } from "react";
import { useAsyncEffect } from "../hooks/useAsyncEffect";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { useToast } from "../hooks/useToast";

function Articles() {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [sort, setSort] = useState("created_at");
  const [direction, setDirection] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const [selectedArticle, setSelectedArticle] = useState(null);
  const [deleteArticle, setDeleteArticle] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });

  async function fetchArticles(page = 1) {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/articles", {
        params: {
          search: search,
          status: status,
          category_id: categoryId,
          sort: sort,
          direction: direction,
          page: page,
        },
      });

      const payload = response.data;
      setArticles(payload.data ?? []);
      setPagination({
        current_page: payload.meta?.current_page ?? payload.current_page ?? 1,
        last_page: payload.meta?.last_page ?? payload.last_page ?? 1,
      });
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  useAsyncEffect(async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data);
    } catch {
      // kalau gagal, pilihan kategori kosong saja; daftar artikel tetap tampil
    }
  }, []);

  useAsyncEffect(() => fetchArticles(1), [status, categoryId, sort, direction]);

  function handleSearch(e) {
    e.preventDefault();
    fetchArticles(1);
  }

  function handleSort(column) {
    if (sort === column) {
      setDirection(direction === "asc" ? "desc" : "asc");
    } else {
      setSort(column);
      setDirection("asc");
    }
  }

  function sortIndicator(column) {
    if (sort !== column) return "";
    return direction === "asc" ? " ▲" : " ▼";
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function handlePageChange(page) {
    fetchArticles(page);
  }

  function toggleSelected(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleSelectAll() {
    const pageIds = articles.map((article) => article.id);
    setSelectedIds((prev) =>
      pageIds.every((id) => prev.includes(id))
        ? prev.filter((id) => !pageIds.includes(id))
        : Array.from(new Set([...prev, ...pageIds])),
    );
  }

  async function handleBulk(action) {
    if (selectedIds.length === 0) return;
    if (action === "trash" && !window.confirm(`Pindahkan ${selectedIds.length} artikel ke sampah?`)) {
      return;
    }
    setBulkBusy(true);
    try {
      const response = await api.post("/articles/bulk", { ids: selectedIds, action });
      showToast(response.data.message);
      setSelectedIds([]);
      fetchArticles(pagination.current_page);
    } catch (error) {
      showToast(error.response?.data?.message || "Aksi massal gagal", "error");
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleDelete() {
    if (!deleteArticle) {
      return;
    }

    try {
      const response = await api.delete(`/articles/${deleteArticle.id}`);

      setDeleteArticle(null);
      setSelectedArticle(null);

      fetchArticles(pagination.current_page);

      showToast(response.data.message);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Gagal menghapus article",
        "error",
      );
    }
  }

  return (
    <section className="bg-gray-50 p-1 dark:bg-gray-900 sm:p-5">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="relative overflow-hidden rounded-lg bg-white shadow-md dark:bg-gray-800">
          {/* Header */}
          <div className="flex flex-col items-center justify-between gap-4 p-4 md:flex-row">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Articles
            </h2>
            {/* Search */}
            <div className="w-full md:w-1/2">
              <form onSubmit={handleSearch}>
                <label htmlFor="search" className="sr-only">
                  Search
                </label>

                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg
                      className="h-5 w-5 text-gray-500"
                      aria-hidden="true"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>

                  <input
                    type="search"
                    id="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search article..."
                    autoComplete="off"
                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 pl-10 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </form>
            </div>
            {/* Add Article */}
            <div className="flex w-full items-center justify-end md:w-auto">
              <button
                type="button"
                onClick={() => navigate("/articles/create")}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300"
              >
                + Tambah Artikel
              </button>
            </div>
          </div>

          {/* Filter */}
          <div className="center flex flex-wrap gap-3 px-4 pb-4">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Semua kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Semua status</option>
              <option value="published">Terbit</option>
              <option value="scheduled">Terjadwal</option>
              <option value="draft">Draf</option>
            </select>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {selectedIds.length} dipilih
              </span>
              <button type="button" disabled={bulkBusy} onClick={() => handleBulk("publish")} className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50">
                Terbitkan
              </button>
              <button type="button" disabled={bulkBusy} onClick={() => handleBulk("draft")} className="rounded-lg bg-yellow-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-600 disabled:opacity-50">
                Jadikan draf
              </button>
              <button type="button" disabled={bulkBusy} onClick={() => handleBulk("trash")} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                Pindah ke sampah
              </button>
              <button type="button" disabled={bulkBusy} onClick={() => setSelectedIds([])} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200">
                Batalkan pilihan
              </button>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua di halaman ini"
                      checked={articles.length > 0 && articles.every((a) => selectedIds.includes(a.id))}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("title")}
                      className="uppercase hover:underline"
                    >
                      Judul{sortIndicator("title")}
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3">
                    Penulis
                  </th>

                  <th scope="col" className="px-6 py-3">
                    Kategori
                  </th>

                  <th scope="col" className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("status")}
                      className="uppercase hover:underline"
                    >
                      Status{sortIndicator("status")}
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("views_count")}
                      className="uppercase hover:underline"
                    >
                      Statistik{sortIndicator("views_count")}
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("created_at")}
                      className="uppercase hover:underline"
                    >
                      Tanggal{sortIndicator("created_at")}
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      Loading articles...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-8 text-center text-red-600 dark:text-red-400"
                    >
                      {error}
                    </td>
                  </tr>
                ) : articles.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No articles found.
                    </td>
                  </tr>
                ) : (
                  articles.map((article) => (
                    <tr
                      key={article.id}
                      className="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
                    >
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${article.title}`}
                          checked={selectedIds.includes(article.id)}
                          onChange={() => toggleSelected(article.id)}
                        />
                      </td>

                      {/* Article */}
                      <th
                        scope="row"
                        className="whitespace-nowrap px-6 py-4 font-medium text-gray-900 dark:text-white"
                      >
                        {article.title}
                      </th>

                      {/* Author */}
                      <td className="px-6 py-4">
                        {article.author?.name || "-"}
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        {article.category?.name || "-"}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        {article.status === "published" ? (
                          <span className="rounded bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">
                            Terbit
                          </span>
                        ) : article.status === "scheduled" ? (
                          <span className="rounded bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800">
                            Terjadwal
                            {article.published_at && (
                              <span className="block font-normal">
                                {formatDate(article.published_at)}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="rounded bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800">
                            Draf
                          </span>
                        )}
                      </td>

                      {/* Statistik */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {Number(article.views_count ?? 0).toLocaleString("id-ID")} dibaca ·{" "}
                        {Number(article.likes_count ?? 0).toLocaleString("id-ID")} suka ·{" "}
                        {Number(article.comments_count ?? 0).toLocaleString("id-ID")} komentar
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4">
                        {formatDate(article.created_at)}
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedArticle(
                                selectedArticle?.id === article.id
                                  ? null
                                  : article,
                              )
                            }
                            className="inline-flex items-center rounded-lg p-2 text-sm text-gray-500 hover:bg-gray-100 focus:outline-none dark:text-gray-400 dark:hover:bg-gray-700"
                          >
                            <svg
                              className="h-5 w-5"
                              aria-hidden="true"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                            </svg>

                            <span className="sr-only">Open menu</span>
                          </button>

                          {selectedArticle?.id === article.id && (
                            <div className="absolute right-6 z-10 mt-28 w-40 rounded-lg bg-white shadow-lg dark:bg-gray-700">
                              <ul className="py-2 text-sm text-gray-700 dark:text-gray-200">
                                <li>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(
                                        article.status === "published"
                                          ? `/blog/${article.slug ?? article.id}`
                                          : `/articles/${article.id}`,
                                      )
                                    }
                                    className="block w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-600"
                                  >
                                    Lihat
                                  </button>
                                </li>

                                <li>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(`/articles/${article.id}/edit`)
                                    }
                                    className="block w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-600"
                                  >
                                    Ubah
                                  </button>
                                </li>

                                <li>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteArticle(article);
                                      setSelectedArticle(null);
                                    }}
                                    className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-gray-600"
                                  >
                                    Hapus
                                  </button>
                                </li>
                              </ul>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-gray-200 p-4 dark:border-gray-700">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Halaman {pagination.current_page} dari {pagination.last_page}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.current_page === 1}
                onClick={() => handlePageChange(pagination.current_page - 1)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
              >
                Sebelumnya
              </button>

              <button
                type="button"
                disabled={pagination.current_page === pagination.last_page}
                onClick={() => handlePageChange(pagination.current_page + 1)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      </div>
      {deleteArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30">
                !
              </div>

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Delete Article
              </h2>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-300">
              Apakah kamu yakin ingin memindahkan article{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                "{deleteArticle.title}"
              </span>{" "}
              ke Trash?
            </p>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Article masih bisa dikembalikan dari Trash.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteArticle(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Articles;
