import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Avatar from "./avatar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const MAX_LENGTH = 1000;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

function CommentSection({ postSlug, articleAuthorId }) {
  const { currentUser, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchComments() {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get(`/public/articles/${postSlug}/comments`);

        if (!ignore) {
          setComments(response.data);
        }
      } catch {
        if (!ignore) {
          setError("Komentar gagal dimuat");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchComments();

    return () => {
      ignore = true;
    };
  }, [postSlug]);

  async function handleSubmit(e) {
    e.preventDefault();

    setSubmitting(true);
    setFormError(null);

    try {
      const response = await api.post(`/articles/${postSlug}/comments`, { body });

      // Komentar baru dari server ditaruh paling atas
      setComments((prev) => [response.data, ...prev]);
      setBody("");
    } catch (error) {
      if (error.response?.status === 422) {
        setFormError(
          error.response.data.errors.body?.[0] ?? "Komentar tidak valid",
        );
      } else if (error.response?.status === 429) {
        setFormError("Terlalu banyak komentar. Coba lagi sebentar lagi.");
      } else {
        setFormError(error.response?.data?.message || "Komentar gagal dikirim");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(comment) {
    if (!window.confirm("Hapus komentar ini?")) {
      return;
    }

    setDeletingId(comment.id);

    try {
      const response = await api.delete(`/comments/${comment.id}`);

      setComments((prev) => prev.filter((item) => item.id !== comment.id));
      showToast(response.data.message);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Komentar gagal dihapus",
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Tombol hapus hanya untuk admin, pemilik komentar, dan penulis artikel
  function canDelete(comment) {
    return (
      currentUser &&
      (currentUser.role === "admin" ||
        currentUser.id === comment.user?.id ||
        currentUser.id === articleAuthorId)
    );
  }

  return (
    <section
      id="comments"
      className="pt-8 mt-12 border-t border-gray-200 dark:border-gray-700"
    >
      <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        Komentar ({comments.length})
      </h2>

      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <label
            htmlFor="comment-body"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Tulis komentar sebagai {currentUser.name}
          </label>
          <textarea
            id="comment-body"
            rows="4"
            maxLength={MAX_LENGTH}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {body.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              disabled={submitting || body.trim() === ""}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Mengirim..." : "Kirim komentar"}
            </button>
          </div>

          {formError && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
        </form>
      ) : (
        !authLoading && (
          <p className="p-4 mb-8 text-sm text-gray-600 bg-gray-100 rounded-lg dark:bg-gray-800 dark:text-gray-300">
            <Link
              to="/login"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Login
            </Link>{" "}
            untuk menulis komentar.
          </p>
        )
      )}

      {loading ? (
        <p className="text-gray-500">Memuat komentar...</p>
      ) : error ? (
        <p className="text-red-600 dark:text-red-400">{error}</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500">
          Belum ada komentar. Jadilah yang pertama.
        </p>
      ) : (
        <ul className="space-y-6">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <Avatar
                name={comment.user?.name}
                avatar={comment.user?.avatar}
                size="md"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {comment.user?.name}
                    </span>
                    <time
                      dateTime={comment.created_at}
                      className="ml-2 text-xs text-gray-500 dark:text-gray-400"
                    >
                      {dateFormatter.format(new Date(comment.created_at))}
                    </time>
                  </div>

                  {canDelete(comment) && (
                    <button
                      onClick={() => handleDelete(comment)}
                      disabled={deletingId === comment.id}
                      className="text-xs text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                    >
                      Hapus
                    </button>
                  )}
                </div>

                <p className="mt-1 text-gray-700 wrap-break-word whitespace-pre-line dark:text-gray-300">
                  {comment.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default CommentSection;
