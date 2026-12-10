import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Jodit (WYSIWYG) sekitar 835 kB dan sudah dimuat lazily melalui
    // route /articles/create dan /articles/:id/edit.
    chunkSizeWarningLimit: 900,
  },
  server: {
    proxy: {
      // Alternative to CORS: forward /api to Laravel. Set VITE_APP_URL to ""
      // in .env when you use this, so axios calls go to relative /api paths.
      // VITE_PROXY_TARGET dipakai di Docker (mis. http://backend:8000).
      "/api": process.env.VITE_PROXY_TARGET || "http://127.0.0.1:8000",
    },
  },
});
