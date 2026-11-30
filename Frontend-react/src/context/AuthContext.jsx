import { useState } from "react";
import api from "../api";
import { useAsyncEffect } from "../hooks/useAsyncEffect";
import { AuthContext } from "./auth";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function checkAuth() {
    const token = localStorage.getItem("token");

    if (!token) {
      setCurrentUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/me");

      setCurrentUser(response.data);
    } catch {
      setCurrentUser(null);
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }

  useAsyncEffect(() => checkAuth(), []);

  async function login(email, password) {
    const response = await api.post("/login", {
      email,
      password,
    });

    localStorage.setItem("token", response.data.token);

    setCurrentUser(response.data.user);
  }

  async function logout() {
    try {
      await api.post("/logout");
    } catch {
      // Logout server bersifat best-effort; token lokal tetap dihapus.
    }

    localStorage.removeItem("token");
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
