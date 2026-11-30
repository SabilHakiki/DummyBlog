import { useCallback, useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

// Daftar artikel yang disuka/disimpan oleh user yang sedang login.
export function useMyReactions() {
  const { currentUser, loading } = useAuth();
  const [liked, setLiked] = useState([]);
  const [bookmarked, setBookmarked] = useState([]);

  const load = useCallback(async () => {
    if (!currentUser) {
      setLiked([]);
      setBookmarked([]);
      return;
    }

    try {
      const { data } = await api.get("/me/reactions");
      setLiked(data.liked ?? []);
      setBookmarked(data.bookmarked ?? []);
    } catch {
      // Biarkan kosong kalau endpoint belum bisa diakses
    }
  }, [currentUser]);

  useEffect(() => {
    if (!loading) {
      queueMicrotask(() => {
        void load();
      });
    }
  }, [loading, load]);

  return { liked, bookmarked, refresh: load };
}
