import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import JoditEditor from "jodit-react";
import DOMPurify from "dompurify";
import api from "../api";
import { articleImageUrl } from "../utils/imageUrl";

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

function toLocalInputValue(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function ArticleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const draftKey = `dummyblog:draft-artikel-${id}`;

  const [fields, setFields] = useState(emptyDraft);
  const [pendingDraft, setPendingDraft] = useState(null);
  const [autosaveReady, setAutosaveReady] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  const editor = useRef(null);
  const dirtyRef = useRef(false);
  const initialRef = useRef("");
  const { showToast } = useToast();

  const { title, slug, excerpt, categoryId, body, status, publishedAt, imageAlt, tagsText } = fields;
  function setField(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const [articleResponse, categoryResponse] = await Promise.all([
          api.get(`/articles/${id}`),
          api.get("/categories"),
        ]);

        const article = articleResponse.data?.data ?? articleResponse.data;
        const serverFields = {
          title: article.title ?? "",
          slug: article.slug ?? "",
          excerpt: article.excerpt ?? "",
          categoryId: article.category_id ?? article.category?.id ?? "",
          body: article.body ?? "",
          status: article.status ?? "draft",
          publishedAt: toLocalInputValue(article.published_at),
          imageAlt: article.image_alt ?? "",
          tagsText: (article.tags ?? []).map((tag) => tag.name).join(", "),
        };
        setFields(serverFields);
        initialRef.current = JSON.stringify(serverFields);
        setCategories(categoryResponse.data);

        if (article.image) {
          setImagePreview(articleImageUrl(article.image));
        }

        // Draft lokal yang belum sempat disimpan menawarkan diri, tidak menimpa server.
        let hasPending = false;
        try {
          const raw = localStorage.getItem(draftKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && JSON.stringify({ ...emptyDraft, ...parsed }) !== JSON.stringify(serverFields)) {
              setPendingDraft({ ...emptyDraft, ...parsed });
              hasPending = true;
            }
          }
        } catch {
      // storage tidak tersedia di browser ini
    }
        if (!hasPending) setAutosaveReady(true);
      } catch (err) {
        setError(err.response?.data?.message || "Gagal mengambil data artikel");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    // draftKey bergantung pada id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!autosaveReady) return;
    dirtyRef.current = JSON.stringify(fields) !== initialRef.current;
    try {
      localStorage.setItem(draftKey, JSON.stringify(fields));
    } catch {
      // storage tidak tersedia di browser ini
    }
  }, [autosaveReady, fields, draftKey]);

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
      localStorage.removeItem(draftKey);
    } catch {
      // storage tidak tersedia di browser ini
    }
    setPendingDraft(null);
    setAutosaveReady(true);
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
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
      formData.append("_method", "PUT");

      const response = await api.post(`/articles/${id}`, formData);
      dirtyRef.current = false;
      try {
        localStorage.removeItem(draftKey);
      } catch {
      // storage tidak tersedia di browser ini
    }
      showToast(response.data.message);
      navigate("/articles");
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors);
      } else {
        showToast(err.response?.data?.message || "Gagal memperbarui artikel", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-6" aria-busy="true">
        <div className="space-y-3 rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
          <div className="h-8 w-1/3 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-10 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-10 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-64 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    );
  }

  const inputClass =
    "block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";
  const labelClass = "mb-2 block text-sm font-medium text-gray-900 dark:text-white";
  const errorClass = "mt-1 text-sm text-red-600";

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ubah Artikel</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Perubahan tersimpan otomatis sebagai draf lokal di browser ini.
          </p>
        </div>

        {pendingDraft && (
          <div className="mb-6 rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900 dark:border-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-200">
            <p className="font-medium">Ada perubahan lokal yang belum disimpan ke server.</p>
            <p className="mt-1">“{pendingDraft.title || "(tanpa judul)"}”</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={applyPendingDraft} className="rounded-lg bg-yellow-600 px-3 py-1.5 font-medium text-white hover:bg-yellow-700">
                Pakai perubahan lokal
              </button>
              <button type="button" onClick={discardPendingDraft} className="rounded-lg border border-yellow-400 px-3 py-1.5 font-medium hover:bg-yellow-100 dark:hover:bg-yellow-900/30">
                Abaikan dan pakai versi server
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
            <input type="text" id="title" value={title} onChange={(e) => setField("title", e.target.value)} className={inputClass} />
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
              Mengubah slug menyimpan slug lama sebagai pengalihan otomatis.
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
            <select id="category" value={categoryId} onChange={(e) => setField("categoryId", e.target.value)} className={inputClass}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {errors.category_id && <p className={errorClass}>{errors.category_id[0]}</p>}
          </div>

          <div className="mb-6">
            <label htmlFor="status" className={labelClass}>Status</label>
            <select id="status" value={status} onChange={(e) => setField("status", e.target.value)} className={inputClass}>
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

          <div className="mb-6">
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
                <p className="mb-2 text-sm font-medium text-gray-900 dark:text-white">Gambar saat ini</p>
                <img src={imagePreview} alt={imageAlt || "Gambar sampul"} className="aspect-video w-full rounded-lg object-cover" />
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
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Memperbarui..." : "Simpan Perubahan"}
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

export default ArticleEdit;
