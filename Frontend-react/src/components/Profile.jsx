import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Avatar from "./avatar";
import PasswordForm from "./PasswordForm";
import ProfileForm from "./ProfileForm";

function Profile() {
  const { currentUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!currentUser) return null;
  if (editing)
    return (
      <ProfileForm
        user={currentUser}
        onCancel={() => setEditing(false)}
        onSaved={() => setEditing(false)}
      />
    );
  if (showPassword)
    return <PasswordForm onCancel={() => setShowPassword(false)} />;

  const fields = [
    ["Email", currentUser.email],
    ["Telepon", currentUser.phone || "-"],
    ["Headline", currentUser.headline || "-"],
    ["Lokasi", currentUser.location || "-"],
    ["Website", currentUser.website || "-"],
    ["GitHub", currentUser.github || "-"],
    ["Twitter/X", currentUser.twitter || "-"],
    ["LinkedIn", currentUser.linkedin || "-"],
    ["Role", currentUser.role],
    ["Bio", currentUser.bio || "-"],
  ];

  return (
    <div className="max-w-2xl p-6 mx-auto">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
        Profil Saya
      </h1>
      <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <Avatar
            name={currentUser.name}
            avatar={currentUser.avatar}
            size="lg"
          />
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {currentUser.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              @{currentUser.username}
            </p>
            {currentUser.username && (
              <Link
                to={`/authors/${currentUser.username}`}
                className="text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                Lihat profil publik
              </Link>
            )}
          </div>
        </div>

        <dl className="mt-6 space-y-4">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {label}
              </dt>
              <dd className="text-gray-900 dark:text-gray-200 wrap-break-word">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={() => setEditing(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Edit Profil
          </button>
          <button
            onClick={() => setShowPassword(true)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Ganti Password
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
