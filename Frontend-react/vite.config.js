import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Alternative to CORS: forward /api to Laravel. Set VITE_APP_URL to ""
      // in .env when you use this, so axios calls go to relative /api paths.
      "/api": "http://127.0.0.1:8000",
    },
  },
});
