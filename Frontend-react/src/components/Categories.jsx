import { useState } from "react";
import { useAsyncEffect } from "../hooks/useAsyncEffect";
import api from "../api";
import { useToast } from "../hooks/useToast";
import CategoryForm from "./CategoryForm";

function Categories() {
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchCategories() {
    try {
      const response = await api.get("/categories");

      setCategories(response.data);
      setError(null);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  useAsyncEffect(() => fetchCategories(), []);

  function handleSaved() {
    setEditCategory(null);
    fetchCategories();
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    setDeleting(true);

    try {
      const response = await api.delete(`/categories/${deleteTarget.id}`);

      showToast(response.data.message);

      if (editCategory?.id === deleteTarget.id) {
        setEditCategory(null);
      }

      await fetchCategories();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Gagal menghapus kategori",
        "error",
      );
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="grid gap-8 p-6 mx-auto max-w-7xl lg:grid-cols-3">
      <div>
        <CategoryForm
          key={editCategory?.id ?? "new"}
          category={editCategory}
          onSaved={handleSaved}
          onCancel={() => setEditCategory(null)}
        />
      </div>

      <div className="lg:col-span-2">
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Nama
                </th>
                <th scope="col" className="px-6 py-3">
                  Slug
                </th>
                <th scope="col" className="px-6 py-3 text-center">
                  Artikel
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    Loading...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-red-600 dark:text-red-400"
                  >
                    {error}
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    Belum ada kategori.
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b dark:border-gray-700"
                  >
                    <th
                      scope="row"
                      className="px-6 py-4 font-medium text-gray-900 dark:text-white"
                    >
                      {category.name}
                    </th>
                    <td className="px-6 py-4">{category.slug}</td>
                    <td className="px-6 py-4 text-center">
                      {category.posts_count}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setEditCategory(category)}
                        className="px-3 py-1 mr-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(category)}
                        disabled={category.posts_count > 0}
                        title={
                          category.posts_count > 0
                            ? "Tidak bisa dihapus: masih dipakai artikel"
                            : undefined
                        }
                        className="px-3 py-1 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 mx-4 bg-white rounded-lg shadow-lg dark:bg-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Hapus Kategori
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Yakin ingin menghapus kategori{" "}
              <strong>{deleteTarget.name}</strong>?
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;
