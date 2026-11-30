import { useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function ArticleReactions({
  postId,
  liked = false,
  bookmarked = false,
  likesCount = 0,
  bookmarksCount = 0,
  onChanged,
}) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [isLiked, setIsLiked] = useState(liked);
  const [isBookmarked, setIsBookmarked] = useState(bookmarked);
  const [likes, setLikes] = useState(likesCount);
  const [bookmarks, setBookmarks] = useState(bookmarksCount);
  const [busy, setBusy] = useState(null);

  async function toggle(type) {
    if (!currentUser) {
      showToast("Login dulu untuk menyukai atau menyimpan artikel", "error");
      return;
    }

    setBusy(type);

    try {
      const { data } = await api.post(`/articles/${postId}/${type}`);

      if (type === "like") {
        setIsLiked(data.active);
        setLikes(data.count);
      } else {
        setIsBookmarked(data.active);
        setBookmarks(data.count);
      }

      onChanged?.();
    } catch (error) {
      showToast(error.response?.data?.message || "Gagal menyimpan reaksi", "error");
    } finally {
      setBusy(null);
    }
  }

  const buttonClass =
    "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition";

  return (
    <div className="flex flex-wrap items-center gap-3 py-4 border-t border-gray-200 dark:border-gray-700">
      <button
        type="button"
        aria-pressed={isLiked}
        disabled={busy === "like"}
        onClick={() => toggle("like")}
        className={`${buttonClass} ${
          isLiked
            ? "border-red-300 bg-red-50 text-red-600 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
            : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        } disabled:opacity-50`}
      >
        <span aria-hidden="true">{isLiked ? "♥" : "♡"}</span>
        Suka ({likes})
      </button>

      <button
        type="button"
        aria-pressed={isBookmarked}
        disabled={busy === "bookmark"}
        onClick={() => toggle("bookmark")}
        className={`${buttonClass} ${
          isBookmarked
            ? "border-blue-300 bg-blue-50 text-blue-600 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
            : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        } disabled:opacity-50`}
      >
        <span aria-hidden="true">{isBookmarked ? "★" : "☆"}</span>
        {isBookmarked ? "Tersimpan" : "Simpan"} ({bookmarks})
      </button>
    </div>
  );
}

export default ArticleReactions;
