import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import RoleProtectedRoute from "./context/RoleProtectedRoute";
import AdminRoute from "./context/AdminRoute";

import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Profile from "./components/Profile";

import Layout from "./components/Layout";
import UserList from "./components/UserList";
import Dashboard from "./components/Dashboard";
import ArticleForm from "./components/ArticleForm";
import Articles from "./components/Articles";
import ArticleDetail from "./components/ArticleDetail";
import ArticleEdit from "./components/ArticleEdit";
import Trash from "./components/Trash";
import Categories from "./components/Categories";
import Bookmarks from "./components/Bookmarks";

import PublicLayout from "./components/PublicLayout";
import BlogList from "./components/BlogList";
import BlogPost from "./components/BlogPost";

const savedTheme = localStorage.getItem("theme");
document.documentElement.classList.toggle("dark", savedTheme !== "light");

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Blog versi dashboard: tetap pakai sidebar, komentar tetap bisa dipakai */}
              <Route path="/dashboard/blog" element={<BlogList />} />
              <Route path="/dashboard/blog/:slug" element={<BlogPost />} />
              <Route path="/bookmarks" element={<Bookmarks />} />

              <Route
                path="/users"
                element={
                  <RoleProtectedRoute roles={["admin", "author"]}>
                    <UserList />
                  </RoleProtectedRoute>
                }
              />

              <Route path="/articles" element={<Articles />} />
              <Route path="/articles/create" element={<ArticleForm />} />
              <Route path="/articles/:id" element={<ArticleDetail />} />
              <Route path="/articles/:id/edit" element={<ArticleEdit />} />
              <Route path="/trash" element={<Trash />} />

              <Route path="/profile" element={<Profile />} />
              <Route
                path="/categories"
                element={
                  <AdminRoute>
                    <Categories />
                  </AdminRoute>
                }
              />
            </Route>
            <Route element={<PublicLayout />}>
              <Route path="/blog" element={<BlogList />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
