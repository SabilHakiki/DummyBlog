import { useState } from "react";
import api from "../api";
import { useToast } from "../context/ToastContext";

function CategoryForm({ category, onSaved, onCancel }) {
  const { showToast } = useToast();

  const [name, setName] = useState(category?.name ?? "");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(category);

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setErrors({});
    setMessage(null);

    try {
      if (isEditing) {
        await api.put(`/categories/${category.id}`, { name });
        showToast("Kategori berhasil diperbarui");
      } else {
        await api.post("/categories", { name });
        showToast("Kategori berhasil ditambahkan");
        setName("");
      }

      onSaved();
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        setMessage(error.response?.data?.message || "Gagal menyimpan kategori");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 space-y-4 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
    >
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">
        {isEditing ? "Edit Kategori" : "Tambah Kategori"}
      </h2>

      <div>
        <label
          htmlFor="category-name"
          className="block mb-1 text-sm font-medium text-gray-900 dark:text-white"
        >
          Nama
        </label>
        <input
          id="category-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.name[0]}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Slug dibuat otomatis dari nama.
        </p>
      </div>

      {message && (
        <p className="p-3 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/30 dark:text-red-300">
          {message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Tambah"}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

export default CategoryForm;
