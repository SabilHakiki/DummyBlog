import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <p>Memeriksa login...</p>;
  }

  if (!currentUser) {
    return <Navigate to="/blog" replace />;
  }

  return children;
}

export default ProtectedRoute;
