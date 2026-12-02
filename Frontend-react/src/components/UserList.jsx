import { useState, useEffect } from "react";
import UserCard from "./UserCard";
import UserForm from "./UserForm";
import api from "../api";
import { useAuth } from "../hooks/useAuth";

function UserList() {
  const { currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    async function fetchUsers() {
      try {
        const response = await api.get("/users");
        const payload = response.data;
        setUsers(Array.isArray(payload) ? payload : payload.data ?? []);
      } catch (error) {
        setError(error.response?.data?.message || error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  function handleAddUser(newUser) {
    const u = newUser?.data ?? newUser;
    setUsers([...users, u]);
  }

  function handleEditUser(user) {
    setEditUser(user);
  }

  function handleUpdateUser(updatedUser) {
    const u = updatedUser?.data ?? updatedUser;
    setUsers(users.map((user) => (user.id === u.id ? u : user)));
    setEditUser(null);
  }

  async function handleDeleteUser(id) {
    setError(null);
    setDeletingId(id);

    try {
      await api.delete(`/users/${id}`);

      setUsers(users.filter((user) => user.id !== id));
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-5 grid gap-8 lg:grid-cols-3">
      {/* FORM HANYA UNTUK ADMIN */}
      {isAdmin && (
        <div>
          <UserForm
            key={editUser?.id ?? "new"}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            editUser={editUser}
          />
        </div>
      )}

      {/* LIST USER */}
      <div className={isAdmin ? "lg:col-span-2" : "lg:col-span-3"}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Users
          </h1>

          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {isAdmin
              ? "Kelola seluruh user."
              : "Lihat informasi user dan jumlah article yang dibuat."}
          </p>
        </div>

        {loading && (
          <p className="p-4 text-sm text-gray-600 bg-gray-100 rounded-lg">
            Loading...
          </p>
        )}

        {error && (
          <p className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {error}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {users.map((user) => (
            <UserCard
              key={user.id}
              name={user.name}
              avatar={user.avatar}
              username={user.username}
              email={user.email}
              role={user.role}
              posts={user.posts_count}
              isAdmin={isAdmin}
              onEdit={() => handleEditUser(user)}
              onDelete={() => handleDeleteUser(user.id)}
              deleting={deletingId === user.id}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default UserList;
