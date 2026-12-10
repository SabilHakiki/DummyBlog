import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Avatar from "./avatar";
import { LinesSkeleton } from "./Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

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

  const [replyToId, setReplyToId] = useState(null);
  const [replyBody, setReplyBody] = useState("");
  const [submittingReplyId, setSubmittingReplyId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState("");
  const [savingEditId, setSavingEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function fetchComments() {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/public/articles/${postSlug}/comments`);
        if (!ignore) setComments(response.data);
      } catch {
        if (!ignore) setError("Komentar gagal dimuat");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    fetchComments();
    return () => {
      ignore = true;
    };
  }, [postSlug]);

  function handleCreated(created, parentId) {
    if (created.status && created.status !== "approved") {
      showToast("Komentar menunggu moderasi admin sebelum tampil.");
      return;
    }
    if (parentId) {
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === parentId
            ? { ...comment, replies: [...(comment.replies ?? []), created] }
            : comment,
        ),
      );
    } else {
      setComments((prev) => [created, ...prev]);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await api.post(`/articles/${postSlug}/comments`, { body });
      handleCreated({ ...response.data, replies: [] }, null);
      setBody("");
    } catch (err) {
      if (err.response?.status === 422) {
        setFormError(err.response.data.errors.body?.[0] ?? "Komentar tidak valid");
      } else if (err.response?.status === 429) {
        setFormError("Terlalu banyak komentar. Coba lagi sebentar lagi.");
      } else {
        setFormError(err.response?.data?.message || "Komentar gagal dikirim");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(e, parentId) {
    e.preventDefault();
    setSubmittingReplyId(parentId);
    try {
      const response = await api.post(`/articles/${postSlug}/comments`, {
        body: replyBody,
        parent_id: parentId,
      });
      handleCreated(response.data, parentId);
      setReplyBody("");
      setReplyToId(null);
    } catch (err) {
      showToast(err.response?.data?.message || "Balasan gagal dikirim", "error");
    } finally {
      setSubmittingReplyId(null);
    }
  }

  async function handleEdit(e, commentId) {
    e.preventDefault();
    setSavingEditId(commentId);
    try {
      const response = await api.put(`/comments/${commentId}`, { body: editBody });
      const updated = response.data;
      setComments((prev) =>
        prev.map((comment) => {
          if (comment.id === updated.id) {
            return { ...comment, body: updated.body };
          }
          return {
            ...comment,
            replies: (comment.replies ?? []).map((reply) =>
              reply.id === updated.id ? { ...reply, body: updated.body } : reply,
            ),
          };
        }),
      );
      setEditingId(null);
      showToast("Komentar diperbarui");
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal mengubah komentar", "error");
    } finally {
      setSavingEditId(null);
    }
  }

  async function handleDelete(comment) {
    if (!window.confirm("Hapus komentar ini?")) return;
    setDeletingId(comment.id);
    try {
      const response = await api.delete(`/comments/${comment.id}`);
      setComments((prev) =>
        prev
          .filter((item) => item.id !== comment.id)
          .map((item) => ({
            ...item,
            replies: (item.replies ?? []).filter((reply) => reply.id !== comment.id),
          })),
      );
      showToast(response.data.message);
    } catch (error) {
      showToast(error.response?.data?.message || "Komentar gagal dihapus", "error");
    } finally {
      setDeletingId(null);
    }
  }

  function canDelete(comment) {
    return (
      currentUser &&
      (currentUser.role === "admin" ||
        currentUser.id === comment.user?.id ||
        currentUser.id === articleAuthorId)
    );
  }

  function canEdit(comment) {
    return currentUser && currentUser.id === comment.user?.id;
  }

  const totalCount = comments.reduce(
    (sum, comment) => sum + 1 + (comment.replies?.length ?? 0),
    0,
  );

  const textareaClass =
    "w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

  function renderComment(comment, isReply = false) {
    const isEditing = editingId === comment.id;
    const isReplying = replyToId === comment.id;

    return (
      <li key={comment.id} className={isReply ? "flex gap-3 pl-10 sm:pl-14" : "flex gap-3"}>
        <Avatar name={comment.user?.name} avatar={comment.user?.avatar} size={isReply ? "sm" : "md"} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-medium text-gray-900 dark:text-gray-200">
                {comment.user?.name}
              </span>
              <time
                dateTime={comment.created_at}
                className="ml-2 text-xs text-gray-500 dark:text-gray-400"
              >
                {dateFormatter.format(new Date(comment.created_at))}
              </time>
            </div>
            <div className="flex shrink-0 gap-3 text-xs">
              {canEdit(comment) && !isEditing && (
                <button
                  type="button"
                  className="text-blue-600 hover:underline dark:text-blue-400"
                  onClick={() => {
                    setEditingId(comment.id);
                    setEditBody(comment.body);
                  }}
                >
                  Ubah
                </button>
              )}
              {canDelete(comment) && (
                <button
                  type="button"
                  className="text-red-600 hover:underline disabled:opacity-50"
                  onClick={() => handleDelete(comment)}
                  disabled={deletingId === comment.id}
                >
                  Hapus
                </button>
              )}
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={(e) => handleEdit(e, comment.id)} className="mt-2">
              <label htmlFor={`edit-${comment.id}`} className="sr-only">
                Ubah komentar
              </label>
              <textarea
                id={`edit-${comment.id}`}
                rows="3"
                maxLength={MAX_LENGTH}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className={textareaClass}
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={savingEditId === comment.id || editBody.trim() === ""}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingEditId === comment.id ? "Menyimpan..." : "Simpan"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200"
                >
                  Batal
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="mt-1 text-gray-700 wrap-break-word whitespace-pre-line dark:text-gray-300">
                {comment.body}
              </p>
              {!isReply && currentUser && (
                <button
                  type="button"
                  className="mt-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  onClick={() => {
                    setReplyToId(isReplying ? null : comment.id);
                    setReplyBody("");
                  }}
                >
                  Balas
                </button>
              )}
              {isReplying && (
                <form onSubmit={(e) => handleReply(e, comment.id)} className="mt-2">
                  <label htmlFor={`reply-${comment.id}`} className="sr-only">
                    Balas komentar {comment.user?.name}
                  </label>
                  <textarea
                    id={`reply-${comment.id}`}
                    rows="3"
                    maxLength={MAX_LENGTH}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Tulis balasan..."
                    className={textareaClass}
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {replyBody.length}/{MAX_LENGTH}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyToId(null)}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={submittingReplyId === comment.id || replyBody.trim() === ""}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {submittingReplyId === comment.id ? "Mengirim..." : "Kirim balasan"}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </li>
    );
  }

  return (
    <section id="comments" className="pt-8 mt-12 border-t border-gray-200 dark:border-gray-700">
      <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        Komentar ({totalCount})
      </h2>

      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <label htmlFor="comment-body" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
            Tulis komentar sebagai {currentUser.name}
          </label>
          <textarea
            id="comment-body"
            rows="4"
            maxLength={MAX_LENGTH}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className={textareaClass}
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {body.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              disabled={submitting || body.trim() === ""}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 dark:text-white"
            >
              {submitting ? "Mengirim..." : "Kirim komentar"}
            </button>
          </div>
          {formError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{formError}</p>}
        </form>
      ) : (
        !authLoading && (
          <p className="p-4 mb-8 text-sm text-gray-600 bg-gray-100 rounded-lg dark:bg-gray-800 dark:text-gray-300">
            <Link to="/login" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Login
            </Link>{" "}
            untuk menulis komentar.
          </p>
        )
      )}

      {loading ? (
        <LinesSkeleton lines={4} />
      ) : error ? (
        <p className="text-red-600 dark:text-red-400">{error}</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">
          Belum ada komentar. Jadilah yang pertama.
        </p>
      ) : (
        <ul className="space-y-6">
          {comments.map((comment) => (
            // Fragment agar <li> balasan tetap anak langsung <ul>.
            <Fragment key={comment.id}>
              {renderComment(comment)}
              {(comment.replies ?? []).map((reply) => renderComment(reply, true))}
            </Fragment>
          ))}
        </ul>
      )}
    </section>
  );
}

export default CommentSection;
