import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import JoditEditor from "jodit-react";
import api, { appUrl } from "../api";

function ArticleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const editor = useRef(null);
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("draft");

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function fetchData() {
      try {
        const [articleResponse, categoryResponse] = await Promise.all([
          api.get(`/articles/${id}`),
          api.get("/categories"),
        ]);

        const article = articleResponse.data?.data ?? articleResponse.data;

        setTitle(article.title);
        setCategoryId(article.category_id);
        setBody(article.body);
        setStatus(article.status);

        setCategories(categoryResponse.data);

        if (article.image) {
          setImagePreview(`${appUrl}/storage/${article.image}`);
        }
      } catch (error) {
        setError(
          error.response?.data?.message || "Gagal mengambil data article",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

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

    setSaving(true);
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

      formData.append("_method", "PUT");

      const response = await api.post(`/articles/${id}`, formData);

      showToast(response.data.message);

      navigate("/articles");
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        showToast(
          error.response?.data?.message || "Gagal Memperbarui article",
          "error",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading article...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Article
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Ubah article
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-4 text-sm text-red-700">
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
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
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
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>

            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status[0]}</p>
            )}
          </div>

          {/* Image */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />

            {imagePreview && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Preview
                </p>

                <img
                  src={imagePreview}
                  alt="Preview"
                  className="aspect-video w-full rounded-lg object-cover"
                />
              </div>
            )}

            {errors.image && (
              <p className="mt-1 text-sm text-red-600">{errors.image[0]}</p>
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
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Updating..." : "Update Article"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/articles")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ArticleEdit;
