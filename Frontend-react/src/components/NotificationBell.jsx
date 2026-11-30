import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function toPath(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return url || "/dashboard";
  }
}

function formatTime(value) {
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NotificationBell() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data.data ?? []);
      setUnread(data.unread_count ?? 0);
    } catch {
      // Diabaikan: lonceng tetap bisa dipakai saat server sedang sibuk
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });

    // Cek notifikasi baru tiap 30 detik
    const timer = setInterval(() => {
      void load();
    }, 30000);

    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  async function handleItemClick(item) {
    if (!item.read_at) {
      try {
        await api.patch(`/notifications/${item.id}/read`);

        setUnread((count) => Math.max(0, count - 1));
        setItems((prev) =>
          prev.map((notification) =>
            notification.id === item.id
              ? { ...notification, read_at: new Date().toISOString() }
              : notification,
          ),
        );
      } catch {
        // Tetap navigasi walaupun gagal ditandai
      }
    }

    setOpen(false);
    navigate(toPath(item.url));
  }

  async function handleMarkAll() {
    try {
      await api.post("/notifications/read-all");
      setUnread(0);
      setItems((prev) =>
        prev.map((notification) => ({
          ...notification,
          read_at: notification.read_at ?? new Date().toISOString(),
        })),
      );
    } catch {
      // Biarkan state apa adanya
    }
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-lg p-2 text-lg text-gray-200 hover:bg-gray-700"
      >
        <span aria-hidden="true">🔔</span>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-gray-200 bg-white text-gray-900 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:text-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
            <h3 className="text-sm font-semibold">Notifikasi</h3>
            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Belum ada notifikasi.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className={`block w-full border-b border-gray-100 px-4 py-3 text-left last:border-0 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700 ${
                    item.read_at ? "" : "bg-blue-50 dark:bg-blue-900/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium">{item.title}</span>
                    {!item.read_at && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-600 dark:text-gray-300">
                    {item.body}
                  </p>
                  <span className="mt-1 block text-[11px] text-gray-400">
                    {formatTime(item.created_at)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
