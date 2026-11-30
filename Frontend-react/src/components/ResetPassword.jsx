import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/reset-password", {
        token,
        email,
        password,
        password_confirmation: confirmation,
      });

      navigate("/login", { state: { message: response.data.message } });
    } catch (requestError) {
      if (requestError.response?.status === 422) {
        const errors = requestError.response.data.errors ?? {};
        setError(
          errors.email?.[0] ||
            errors.token?.[0] ||
            errors.password?.[0] ||
            requestError.response.data.message ||
            "Data reset tidak valid",
        );
      } else {
        setError("Gagal mereset password. Coba lagi sebentar.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6 dark:bg-gray-900">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow dark:bg-gray-800">
        <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
          Password Baru
        </h2>
        <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
          {email ? `Reset password untuk ${email}.` : "Masukkan password baru kamu."}
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Password baru (minimal 8 karakter)
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label
              htmlFor="confirmation"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              Konfirmasi password
            </label>
            <input
              id="confirmation"
              type="password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !token || !email}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan password baru"}
          </button>

          {(!token || !email) && (
            <p className="text-xs text-red-600 dark:text-red-400">
              Tautan reset tidak lengkap. Minta tautan baru dari halaman lupa password.
            </p>
          )}
        </form>

        <Link
          to="/forgot-password"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          Minta tautan baru
        </Link>
      </div>
    </div>
  );
}

export default ResetPassword;
