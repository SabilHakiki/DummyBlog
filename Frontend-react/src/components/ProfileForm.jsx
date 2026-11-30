import { useEffect, useMemo, useState } from "react";
import api, { appUrl } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, sama dengan aturan di Laravel
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

function Field({ id, label, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block mb-1 text-sm font-medium text-gray-900 dark:text-white"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function ProfileForm({ user, onCancel, onSaved }) {
  const { checkAuth } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [avatarFile, setAvatarFile] = useState(null);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  // Alamat sementara untuk menampilkan gambar yang baru dipilih
  const preview = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : null),
    [avatarFile],
  );

  // Bersihkan alamat sementara saat tidak dipakai lagi
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const currentAvatar = user.avatar
    ? `${appUrl}/storage/${user.avatar}`
    : null;
  const shownAvatar = preview || currentAvatar;

  function handleAvatarChange(e) {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors({ avatar: ["Format gambar harus JPG, PNG, atau WEBP"] });
      e.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      setErrors({ avatar: ["Ukuran gambar maksimal 2 MB"] });
      e.target.value = "";
      return;
    }

    setErrors((prev) => ({ ...prev, avatar: null }));
    setAvatarFile(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setErrors({});
    setMessage(null);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("username", username);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("bio", bio);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await api.post("/profile", formData);

      await checkAuth();

      showToast(response.data.message);
      onSaved();
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        setMessage(error.response?.data?.message || "Gagal menyimpan profil");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl p-6 mx-auto">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        Edit Profil
      </h1>

      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-5 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
      >
        {/* Avatar */}
        <div className="flex items-center gap-4">
          {shownAvatar ? (
            <img
              src={shownAvatar}
              alt="Avatar"
              className="object-cover w-20 h-20 rounded-full"
            />
          ) : (
            <div className="flex items-center justify-center w-20 h-20 text-3xl font-bold text-white bg-blue-600 rounded-full">
              {name.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <label
              htmlFor="avatar"
              className="block mb-1 text-sm font-medium text-gray-900 dark:text-white"
            >
              Foto profil
            </label>
            <input
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="block text-sm text-gray-700 dark:text-gray-300"
            />
            {errors.avatar && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.avatar[0]}
              </p>
            )}
          </div>
        </div>

        <Field id="name" label="Nama" error={errors.name?.[0]}>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="username" label="Username" error={errors.username?.[0]}>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="email" label="Email" error={errors.email?.[0]}>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="phone" label="Telepon" error={errors.phone?.[0]}>
          <input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="bio" label="Bio" error={errors.bio?.[0]}>
          <textarea
            id="bio"
            rows="4"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={inputClass}
          />
        </Field>

        {message && (
          <p className="p-3 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/30 dark:text-red-300">
            {message}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProfileForm;
