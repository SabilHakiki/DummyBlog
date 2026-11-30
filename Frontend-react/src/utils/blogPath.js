import { useLocation } from "react-router-dom";

// Blog punya dua pintu masuk:
// - /blog -> halaman publik (tanpa sidebar dashboard)
// - /dashboard/blog -> halaman blog di dalam dashboard (sidebar tetap ada)
// Link di dalam kartu/artikel mengikuti pintu masuk yang sedang dipakai.
export function useBlogBase() {
  const { pathname } = useLocation();

  return pathname.startsWith("/dashboard/blog")
    ? "/dashboard/blog"
    : "/blog";
}
