import { useState } from "react";
import Avatar from "./avatar";

function UserCard({
  name,
  avatar,
  username,
  email,
  role,
  onEdit,
  onDelete,
  deleting,
  posts,
  isAdmin,
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="mt-4 p-6 bg-white border border-gray-200 rounded-lg shadow hover:shadow-lg transition dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <Avatar name={name} avatar={avatar} />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {name}
          </h3>
        </div>

        <p className="mb-1 text-gray-700 dark:text-gray-300">
          <span className="font-medium text-gray-900 dark:text-gray-200">
            Username:
          </span>{" "}
          {username}
        </p>

        <p className="mb-1 text-gray-700 dark:text-gray-300">
          <span className="font-medium text-gray-900 dark:text-gray-200">
            Email:
          </span>{" "}
          {email}
        </p>

        <p className="mb-1 text-gray-700 dark:text-gray-300">
          <span className="font-medium text-gray-900 dark:text-gray-200">
            Article:
          </span>{" "}
          {posts} articles
        </p>

        <p className="mb-4 text-gray-700 dark:text-gray-300">
          <span className="font-medium text-gray-900 dark:text-gray-200">
            Role:
          </span>{" "}
          <span
            className={
              role === "admin"
                ? "px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded dark:text-red-300 dark:bg-red-900"
                : "px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded dark:text-blue-300 dark:bg-blue-900"
            }
          >
            {role}
          </span>
        </p>

        {/* BUTTON ADMIN SAJA */}
        {isAdmin && (
          <>
            <button
              type="button"
              onClick={onEdit}
              className="px-4 py-2 mr-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => setShowModal(true)}
              disabled={deleting}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        )}
      </div>

      {/* MODAL DELETE ADMIN SAJA */}
      {isAdmin && showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 mx-4 bg-white rounded-lg shadow-lg dark:bg-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Konfirmasi Hapus
            </h2>

            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Yakin ingin menghapus? <strong>{name}</strong>
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => {
                  onDelete();
                  setShowModal(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default UserCard;
