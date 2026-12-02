import { useEffect, useMemo, useState } from "react";
import api, { appUrl } from "../api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const inputClass = "w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

function Field({ id, label, error, children, hint }) {
  return (
    <div>
      <label htmlFor={id} className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

function ProfileForm({ user, onCancel, onSaved }) {
  const { checkAuth } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user.name ?? "",
    username: user.username ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    bio: user.bio ?? "",
    headline: user.headline ?? "",
    location: user.location ?? "",
    website: user.website ?? "",
    github: user.github ?? "",
    twitter: user.twitter ?? "",
    linkedin: user.linkedin ?? "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const preview = useMemo(() => (avatarFile ? URL.createObjectURL(avatarFile) : null), [avatarFile]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const currentAvatar = user.avatar ? (user.avatar.startsWith("http") ? user.avatar : `${appUrl}/storage/${user.avatar}`) : null;
  const shownAvatar = preview || currentAvatar;

  function setField(key, value) { setForm((prev) => ({ ...prev, [key]: value })); }

  function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) { setErrors((p) => ({ ...p, avatar: ["Format gambar harus JPG, PNG, atau WEBP"] })); e.target.value = ""; return; }
    if (file.size > MAX_SIZE) { setErrors((p) => ({ ...p, avatar: ["Ukuran gambar maksimal 2 MB"] })); e.target.value = ""; return; }
    setErrors((prev) => ({ ...prev, avatar: null }));
    setAvatarFile(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true); setErrors({}); setMessage(null);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v ?? ""));
      if (avatarFile) formData.append("avatar", avatarFile);
      const response = await api.post("/profile", formData);
      await checkAuth();
      showToast(response.data.message);
      onSaved();
    } catch (error) {
      if (error.response?.status === 422) setErrors(error.response.data.errors ?? {});
      else setMessage(error.response?.data?.message || "Gagal menyimpan profil");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl p-6 mx-auto">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">Edit Profil</h1>
      <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center gap-4">
          {shownAvatar ? <img src={shownAvatar} alt="Avatar" className="object-cover w-20 h-20 rounded-full" /> : <div className="flex items-center justify-center w-20 h-20 text-3xl font-bold text-white bg-blue-600 rounded-full">{form.name.charAt(0).toUpperCase()}</div>}
          <div>
            <label htmlFor="avatar" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Foto profil</label>
            <input id="avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="block text-sm text-gray-700 dark:text-gray-300" />
            {errors.avatar && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.avatar[0]}</p>}
          </div>
        </div>

        <Field id="name" label="Nama" error={errors.name?.[0]}><input id="name" value={form.name} onChange={(e) => setField("name", e.target.value)} className={inputClass} /></Field>
        <Field id="username" label="Username" error={errors.username?.[0]} hint="Dipakai untuk URL profil publik."><input id="username" value={form.username} onChange={(e) => setField("username", e.target.value)} className={inputClass} /></Field>
        <Field id="email" label="Email" error={errors.email?.[0]}><input id="email" type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} className={inputClass} /></Field>
        <Field id="phone" label="Telepon" error={errors.phone?.[0]}><input id="phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} className={inputClass} /></Field>
        <Field id="headline" label="Headline" error={errors.headline?.[0]} hint="Contoh: Frontend Developer, Penulis Tech."><input id="headline" value={form.headline} onChange={(e) => setField("headline", e.target.value)} className={inputClass} /></Field>
        <Field id="location" label="Lokasi" error={errors.location?.[0]}><input id="location" value={form.location} onChange={(e) => setField("location", e.target.value)} className={inputClass} /></Field>
        <Field id="website" label="Website" error={errors.website?.[0]} hint="Gunakan URL lengkap, contoh: https://contoh.com"><input id="website" value={form.website} onChange={(e) => setField("website", e.target.value)} className={inputClass} /></Field>
        <Field id="github" label="GitHub" error={errors.github?.[0]} hint="Username atau URL."><input id="github" value={form.github} onChange={(e) => setField("github", e.target.value)} className={inputClass} /></Field>
        <Field id="twitter" label="Twitter/X" error={errors.twitter?.[0]} hint="Username atau URL."><input id="twitter" value={form.twitter} onChange={(e) => setField("twitter", e.target.value)} className={inputClass} /></Field>
        <Field id="linkedin" label="LinkedIn" error={errors.linkedin?.[0]} hint="Username atau URL."><input id="linkedin" value={form.linkedin} onChange={(e) => setField("linkedin", e.target.value)} className={inputClass} /></Field>
        <Field id="bio" label="Bio" error={errors.bio?.[0]}><textarea id="bio" rows="4" value={form.bio} onChange={(e) => setField("bio", e.target.value)} className={inputClass} /></Field>

        {message && <p className="p-3 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/30 dark:text-red-300">{message}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan"}</button>
          <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600">Batal</button>
        </div>
      </form>
    </div>
  );
}

export default ProfileForm;
