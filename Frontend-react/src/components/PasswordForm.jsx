import { useState } from "react";
import api from "../api";
import { useToast } from "../context/ToastContext";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

function Field({ id, label, value, onChange, error, autoComplete }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-gray-900 dark:text-white"
      >
        {label}
      </label>
      <input
        id={id}
        type="password"
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className={inputClass}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function PasswordForm({ onCancel }) {
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setErrors({});
    setMessage(null);

    try {
      const response = await api.put("/password", {
        current_password: currentPassword,
        password,
        password_confirmation: confirmation,
      });

      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      showToast(response.data.message);
      onCancel?.();
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
      } else {
        setMessage(error.response?.data?.message || "Gagal mengubah password");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        Ganti Password
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow dark:border-gray-700 dark:bg-gray-800"
      >
        <Field
          id="current_password"
          label="Password lama"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          error={errors.current_password?.[0]}
          autoComplete="current-password"
        />

        <Field
          id="new_password"
          label="Password baru (minimal 8 karakter)"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password?.[0]}
          autoComplete="new-password"
        />

        <Field
          id="password_confirmation"
          label="Konfirmasi password baru"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="new-password"
        />

        {message && (
          <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {message}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan password"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}

export default PasswordForm;
