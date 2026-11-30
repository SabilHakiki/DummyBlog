import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import JoditEditor from "jodit-react";
import { useToast } from "../context/ToastContext";
import api from "../api";

function ArticleForm() {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("draft");
  const { showToast } = useToast();

  const editor = useRef(null);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [categories, setCategories] = useState([]);

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await api.get("/categories");

        setCategories(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Gagal mengambil category");
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, []);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) {
      return;
    }
    setImage(file);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setErrors({});

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("category_id", categoryId);
      formData.append("body", body);
      formData.append("status", status);

      if (image) {
        formData.append("image", image);
      }

      const response = await api.post("/articles", formData);

      showToast(response.data.message);

      navigate("/articles");
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        showToast(
          error.response?.data?.message || "Gagal membuat article",
          "error",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Add Article
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Buat article baru
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="mb-5">
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Title
            </label>

            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Article title"
            />

            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title[0]}</p>
            )}
          </div>

          {/* Category */}
          <div className="mb-5">
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Category
            </label>

            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={loadingCategories}
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select category"}
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {errors.category_id && (
              <p className="mt-1 text-sm text-red-600">
                {errors.category_id[0]}
              </p>
            )}
          </div>

          {/* Status */}
          <div className="mb-6">
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Status
            </label>

            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="block w-full  rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900  dark:bg-gray-700 dark:text-white"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>

            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status[0]}</p>
            )}
          </div>

          {/* GAMBAR */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block   rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900  dark:bg-gray-700 dark:text-white"
            />
            {imagePreview && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Preview
                </p>

                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-80 w-auto rounded-lg object-cover shadow"
                />
              </div>
            )}
          </div>

          {/* Body */}
          <div className="mb-5">
            <label
              htmlFor="body"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Body
            </label>

            <JoditEditor
              ref={editor}
              value={body}
              onBlur={(newContent) => setBody(newContent)}
              config={{
                width: "100%",
                minHeight: 500,
              }}
            />

            {errors.body && (
              <p className="mt-1 text-sm text-red-600">{errors.body[0]}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Article"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/articles")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ArticleForm;
