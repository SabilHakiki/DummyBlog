import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import RoleProtectedRoute from "./context/RoleProtectedRoute";
import AdminRoute from "./context/AdminRoute";

import Layout from "./components/Layout";
import PublicLayout from "./components/PublicLayout";

const LoginForm = lazy(() => import("./components/LoginForm"));
const RegisterForm = lazy(() => import("./components/RegisterForm"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const Profile = lazy(() => import("./components/Profile"));
const UserList = lazy(() => import("./components/UserList"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const ArticleForm = lazy(() => import("./components/ArticleForm"));
const Articles = lazy(() => import("./components/Articles"));
const ArticleDetail = lazy(() => import("./components/ArticleDetail"));
const ArticleEdit = lazy(() => import("./components/ArticleEdit"));
const Trash = lazy(() => import("./components/Trash"));
const Categories = lazy(() => import("./components/Categories"));
const Bookmarks = lazy(() => import("./components/Bookmarks"));
const BlogList = lazy(() => import("./components/BlogList"));
const BlogPost = lazy(() => import("./components/BlogPost"));
const AuthorPage = lazy(() => import("./components/AuthorPage"));
const NotFound = lazy(() => import("./components/NotFound"));
const About = lazy(() => import("./components/About"));
const Contact = lazy(() => import("./components/Contact"));
const CommentModeration = lazy(() => import("./components/CommentModeration"));

const savedTheme = localStorage.getItem("theme");
document.documentElement.classList.toggle("dark", savedTheme !== "light");

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense
            fallback={<div className="p-6 text-center">Loading...</div>}
          >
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
                <Route path="/dashboard/blog" element={<BlogList />} />
                <Route path="/dashboard/blog/:slug" element={<BlogPost />} />
                <Route
                  path="/dashboard/authors/:username"
                  element={<AuthorPage />}
                />
                <Route path="/bookmarks" element={<Bookmarks />} />

                <Route
                  path="/users"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <UserList />
                    </RoleProtectedRoute>
                  }
                />

                <Route
                  path="/articles"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <Articles />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/articles/create"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <ArticleForm />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/articles/:id"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <ArticleDetail />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/articles/:id/edit"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <ArticleEdit />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/trash"
                  element={
                    <RoleProtectedRoute roles={["admin", "author"]}>
                      <Trash />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/moderation"
                  element={
                    <AdminRoute>
                      <CommentModeration />
                    </AdminRoute>
                  }
                />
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
                <Route path="/authors/:username" element={<AuthorPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
