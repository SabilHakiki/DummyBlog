import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import JoditEditor from "jodit-react";
import DOMPurify from "dompurify";
import { useToast } from "../hooks/useToast";
import api from "../api";

const DRAFT_KEY = "dummyblog:draft-artikel-baru";

const emptyDraft = {
  title: "",
  slug: "",
  excerpt: "",
  categoryId: "",
  body: "",
  status: "draft",
  publishedAt: "",
  imageAlt: "",
  tagsText: "",
};

function readPendingDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.title?.trim() || parsed.body?.trim())) {
      return { ...emptyDraft, ...parsed };
    }
  } catch {
    // draft lokal rusak / storage tidak tersedia: abaikan
  }
  return null;
}

function ArticleForm() {
  const [fields, setFields] = useState(emptyDraft);
  const [pendingDraft, setPendingDraft] = useState(readPendingDraft);
  const [autosaveReady, setAutosaveReady] = useState(() => readPendingDraft() === null);
  const [showPreview, setShowPreview] = useState(false);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  const editor = useRef(null);
  const dirtyRef = useRef(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { title, slug, excerpt, categoryId, body, status, publishedAt, imageAlt, tagsText } = fields;
  function setField(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  // Autosave ke localStorage setelah pengguna memutuskan draft lama.
  useEffect(() => {
    if (!autosaveReady) return;
    dirtyRef.current = Boolean(title.trim() || body.trim());
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(fields));
    } catch {
      // storage penuh/pribadi: abaikan
    }
  }, [autosaveReady, fields, title, body]);

  // Peringatan saat meninggalkan halaman dengan perubahan belum disimpan.
  useEffect(() => {
    function handler(event) {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  function applyPendingDraft() {
    if (pendingDraft) setFields(pendingDraft);
    setPendingDraft(null);
    setAutosaveReady(true);
  }

  function discardPendingDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // storage tidak tersedia di browser ini
    }
    setPendingDraft(null);
    setAutosaveReady(true);
  }

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Gagal mengambil kategori");
      } finally {
        setLoadingCategories(false);
      }
    }
    fetchCategories();
  }, []);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setErrors({});
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (slug.trim()) formData.append("slug", slug.trim());
      if (excerpt.trim()) formData.append("excerpt", excerpt.trim());
      formData.append("category_id", categoryId);
      formData.append("body", body);
      formData.append("status", status);
      if (status === "scheduled" && publishedAt) {
        formData.append("published_at", publishedAt);
      }
      if (image) formData.append("image", image);
      if (imageAlt.trim()) formData.append("image_alt", imageAlt.trim());
      tagsText
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .forEach((tag) => formData.append("tags[]", tag));

      const response = await api.post("/articles", formData);
      dirtyRef.current = false;
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
      // storage tidak tersedia di browser ini
    }
      showToast(response.data.message);
      navigate("/articles");
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors);
      } else {
        showToast(err.response?.data?.message || "Gagal membuat artikel", "error");
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";
  const labelClass = "mb-2 block text-sm font-medium text-gray-900 dark:text-white";
  const errorClass = "mt-1 text-sm text-red-600";

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Buat Artikel</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Tulis artikel baru. Perubahan tersimpan otomatis sebagai draf di browser ini.
          </p>
        </div>

        {pendingDraft && (
          <div className="mb-6 rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900 dark:border-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-200">
            <p className="font-medium">Ada draf lokal yang belum dikirim.</p>
            <p className="mt-1">“{pendingDraft.title || "(tanpa judul)"}”</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={applyPendingDraft} className="rounded-lg bg-yellow-600 px-3 py-1.5 font-medium text-white hover:bg-yellow-700">
                Pakai draf lokal
              </button>
              <button type="button" onClick={discardPendingDraft} className="rounded-lg border border-yellow-400 px-3 py-1.5 font-medium hover:bg-yellow-100 dark:hover:bg-yellow-900/30">
                Abaikan dan mulai baru
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label htmlFor="title" className={labelClass}>Judul</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setField("title", e.target.value)}
              className={inputClass}
              placeholder="Judul artikel"
            />
            {errors.title && <p className={errorClass}>{errors.title[0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="slug" className={labelClass}>Slug (URL) — opsional</label>
            <input
              type="text"
              id="slug"
              value={slug}
              onChange={(e) => setField("slug", e.target.value)}
              className={inputClass}
              placeholder="misalnya: belajar-laravel-dasar"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Kosongkan untuk dibuat otomatis dari judul. Slug yang sudah terbit tidak berubah saat judul diubah.
            </p>
            {errors.slug && <p className={errorClass}>{errors.slug[0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="excerpt" className={labelClass}>Ringkasan — opsional</label>
            <textarea
              id="excerpt"
              rows="3"
              maxLength={320}
              value={excerpt}
              onChange={(e) => setField("excerpt", e.target.value)}
              className={inputClass}
              placeholder="Satu-dua kalimat pembuka yang tampil di daftar artikel..."
            />
            <p className="mt-1 text-right text-xs text-gray-500 dark:text-gray-400">{excerpt.length}/320</p>
            {errors.excerpt && <p className={errorClass}>{errors.excerpt[0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="category" className={labelClass}>Kategori</label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setField("categoryId", e.target.value)}
              disabled={loadingCategories}
              className={inputClass}
            >
              <option value="">{loadingCategories ? "Memuat kategori..." : "Pilih kategori"}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {errors.category_id && <p className={errorClass}>{errors.category_id[0]}</p>}
          </div>

          <div className="mb-6">
            <label htmlFor="status" className={labelClass}>Status</label>
            <select
              id="status"
              value={status}
              onChange={(e) => setField("status", e.target.value)}
              className={inputClass}
            >
              <option value="draft">Draf</option>
              <option value="scheduled">Terjadwal</option>
              <option value="published">Terbitkan sekarang</option>
            </select>
            {errors.status && <p className={errorClass}>{errors.status[0]}</p>}
          </div>

          {status === "scheduled" && (
            <div className="mb-6">
              <label htmlFor="published_at" className={labelClass}>Tanggal & waktu terbit</label>
              <input
                type="datetime-local"
                id="published_at"
                value={publishedAt}
                onChange={(e) => setField("publishedAt", e.target.value)}
                className={inputClass}
              />
              {errors.published_at && <p className={errorClass}>{errors.published_at[0]}</p>}
            </div>
          )}

          <div className="mb-5">
            <label htmlFor="tags" className={labelClass}>Tag — pisahkan dengan koma</label>
            <input
              type="text"
              id="tags"
              value={tagsText}
              onChange={(e) => setField("tagsText", e.target.value)}
              className={inputClass}
              placeholder="laravel, react, css"
            />
            {errors.tags && <p className={errorClass}>{errors.tags[0]}</p>}
            {errors["tags.0"] && <p className={errorClass}>{errors["tags.0"][0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="image" className={labelClass}>Gambar sampul</label>
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={handleImageChange}
              className="block rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            {imagePreview && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-900 dark:text-white">Pratinjau gambar</p>
                <img src={imagePreview} alt="Pratinjau" className="max-h-80 w-auto rounded-lg object-cover shadow" />
              </div>
            )}
            {errors.image && <p className={errorClass}>{errors.image[0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="image_alt" className={labelClass}>Teks alternatif gambar — opsional</label>
            <input
              type="text"
              id="image_alt"
              value={imageAlt}
              onChange={(e) => setField("imageAlt", e.target.value)}
              className={inputClass}
              placeholder="Deskripsi singkat gambar untuk pembaca screen reader"
            />
            {errors.image_alt && <p className={errorClass}>{errors.image_alt[0]}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="body" className={labelClass}>Isi artikel</label>
            <JoditEditor
              ref={editor}
              value={body}
              onBlur={(newContent) => setField("body", newContent)}
              config={{ width: "100%", minHeight: 500 }}
            />
            {errors.body && <p className={errorClass}>{errors.body[0]}</p>}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Artikel"}
            </button>
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200"
            >
              Pratinjau
            </button>
            <button
              type="button"
              onClick={() => navigate("/articles")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
            >
              Batal
            </button>
          </div>
        </form>

        {showPreview && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau artikel"
            onClick={() => setShowPreview(false)}
          >
            <div
              className="my-8 w-full max-w-3xl rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">Pratinjau</p>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200"
                >
                  Tutup
                </button>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{title || "(Tanpa judul)"}</h3>
              {excerpt && <p className="mt-2 text-gray-600 dark:text-gray-300">{excerpt}</p>}
              {imagePreview && (
                <img src={imagePreview} alt={imageAlt || "Gambar sampul"} className="mt-4 aspect-video w-full rounded-lg object-cover" />
              )}
              <div
                className="prose mt-6 max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(body) }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ArticleForm;
