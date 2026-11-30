import axios from "axios";

let onUnauthorized = null;
export function setOnUnauthorized(callback) {
  onUnauthorized = callback;
}

// App root: override with VITE_APP_URL in .env if your Laravel host differs
// (e.g. "http://localhost:8080"). Use "" when proxying /api through Vite.
const appUrl = (
  import.meta.env.VITE_APP_URL || "http://Backend-laravel.test"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: `${appUrl}/api`,
});

export { appUrl };

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      if (onUnauthorized) {
        onUnauthorized();
      }
    }

    return Promise.reject(error);
  },
);

export default api;
