import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useToast } from "../hooks/useToast";
import { useAsyncEffect } from "../hooks/useAsyncEffect";
import { LinesSkeleton } from "./Skeleton";

const FILTERS = [
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "hidden", label: "Disembunyikan" },
  { value: "all", label: "Semua" },
];

function CommentModeration() {
  const [comments, setComments] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/admin/comments", { params: { status: filter } });
      setComments(response.data ?? []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat komentar");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useAsyncEffect(load, [load]);

  async function setStatus(comment, status) {
    setBusyId(comment.id);
    try {
      await api.patch(`/comments/${comment.id}/status`, { status });
      setComments((prev) => prev.filter((item) => item.id !== comment.id));
      showToast("Status komentar diperbarui");
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal memperbarui status", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(comment) {
    if (!window.confirm("Hapus komentar ini permanen?")) return;
    setBusyId(comment.id);
    try {
      const response = await api.delete(`/comments/${comment.id}`);
      setComments((prev) => prev.filter((item) => item.id !== comment.id));
      showToast(response.data.message);
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menghapus komentar", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Moderasi Komentar
      </h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Komentar dari pembaca (role reader) menunggu persetujuan di sini.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={
              filter === item.value
                ? "rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white"
                : "rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <LinesSkeleton lines={4} />
        ) : error ? (
          <p className="text-red-600 dark:text-red-400">{error}</p>
        ) : comments.length === 0 ? (
          <p className="py-10 text-center text-gray-500 dark:text-gray-400">
            Tidak ada komentar pada filter ini.
          </p>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <p className="text-xs text-gray-500 dark:text-gray-400">
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {comment.user?.name ?? "Pengguna"}
                </span>{" "}
                pada{" "}
                {comment.post ? (
                  <Link
                    to={`/blog/${comment.post.slug}`}
                    className="text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {comment.post.title}
                  </Link>
                ) : (
                  "artikel"
                )}{" "}
                · {comment.status}
              </p>
              <p className="mt-2 whitespace-pre-line text-gray-700 dark:text-gray-300">
                {comment.body}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {comment.status !== "approved" && (
                  <button
                    type="button"
                    disabled={busyId === comment.id}
                    onClick={() => setStatus(comment, "approved")}
                    className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    Setujui
                  </button>
                )}
                {comment.status !== "hidden" && (
                  <button
                    type="button"
                    disabled={busyId === comment.id}
                    onClick={() => setStatus(comment, "hidden")}
                    className="rounded-lg bg-yellow-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-600 disabled:opacity-50"
                  >
                    Sembunyikan
                  </button>
                )}
                {comment.status !== "pending" && (
                  <button
                    type="button"
                    disabled={busyId === comment.id}
                    onClick={() => setStatus(comment, "pending")}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200"
                  >
                    Tandai menunggu
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === comment.id}
                  onClick={() => handleDelete(comment)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentModeration;
