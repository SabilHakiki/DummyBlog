import api from "../api";
import { useState } from "react";

function UserForm({ onAddUser, editUser, onUpdateUser }) {
  const [name, setName] = useState(editUser?.name ?? "");
  const [username, setUsername] = useState(editUser?.username ?? "");
  const [email, setEmail] = useState(editUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(editUser?.role ?? "author");

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Nama wajib diisi";
    }

    if (!username.trim()) {
      newErrors.username = "Username wajib diisi";
    }

    if (!email.trim()) {
      newErrors.email = "Email wajib diisi";
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        newErrors.email = "Format email tidak valid";
      }
    }

    if (!editUser && password.length < 8) {
      newErrors.password = "Password minimal 8 karakter";
    }

    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setErrors({});
    setLoading(true);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      if (editUser) {
        const response = await api.put(`/users/${editUser.id}`, {
          name,
          username,
          email,
          role,
        });

        onUpdateUser(response.data);
      } else {
        const response = await api.post("/users", {
          name,
          username,
          email,
          password,
          role,
        });

        onAddUser(response.data);
      }

      setName("");
      setUsername("");
      setEmail("");
      setPassword("");
      setRole("author");
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({
          form: error.response?.data?.message || error.message,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4  max-w-md mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
      <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
        {editUser ? "Edit User" : "Tambah User"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.form && (
          <p className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
            {errors.form}
          </p>
        )}

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
            Nama:
          </label>

          <input
            className="w-full p-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);

              setErrors((prev) => ({
                ...prev,
                name: "",
              }));
            }}
          />

          {errors.name && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {Array.isArray(errors.name) ? errors.name[0] : errors.name}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
            Username:
          </label>

          <input
            className="w-full p-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);

              setErrors((prev) => ({
                ...prev,
                username: "",
              }));
            }}
          />

          {errors.username && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {Array.isArray(errors.username)
                ? errors.username[0]
                : errors.username}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
            Email:
          </label>

          <input
            className="w-full p-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);

              setErrors((prev) => ({
                ...prev,
                email: "",
              }));
            }}
          />

          {errors.email && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {Array.isArray(errors.email) ? errors.email[0] : errors.email}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);

              setErrors((prev) => ({
                ...prev,
                password: "",
              }));
            }}
            className="w-full p-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
          />

          {errors.password && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {Array.isArray(errors.password)
                ? errors.password[0]
                : errors.password}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
            Role
          </label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-2.5 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="author">Author</option>
            <option value="admin">Admin</option>
            <option value="reader">Pembaca</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-5 py-2.5 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : editUser ? "Update User" : "Tambah User"}
        </button>
      </form>
    </div>
  );
}

export default UserForm;
