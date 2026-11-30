import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function LoginForm() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hiddenMessageKey, setHiddenMessageKey] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const message = location.state?.message;
  const showMessage = Boolean(message) && hiddenMessageKey !== location.key;

  useEffect(() => {
    if (!message) {
      return;
    }

    const timer = setTimeout(() => {
      setHiddenMessageKey(location.key);
    }, 5000);

    return () => clearTimeout(timer);
  }, [message, location.key]);

  async function handleSubmit(e) {
    e.preventDefault();

    setError(null);
    setLoading(true);

    try {
      await login(email, password);

      navigate("/dashboard");
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Login</h2>

        {error && (
          <p className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-900">
              Email:{" "}
            </label>

            <input
              className="w-full p-2.5 border border-gray-300 rounded-lg"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-900">
              Password:{" "}
            </label>

            <input
              className="w-full p-2.5 border border-gray-300 rounded-lg"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-5 py-2.5 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50"
          >
            {loading ? "Login..." : "Login"}
          </button>

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Lupa password?
            </Link>
          </div>

          <span className="mb-2 text-sm font-medium text-gray-900">
            Belum punya akun?{" "}
          </span>
          <Link to="/register" className="text-blue-400 font-bold">
            Daftar
          </Link>
        </form>
      </div>

      {/* ToastNotif */}
      {message && (
        <div
          className={`fixed top-5 right-5 z-50 w-full max-w-sm p-4 bg-green-50 border border-green-200 rounded-lg shadow-lg transition-opacity duration-1000 ${
            showMessage ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="text-green-600 text-xl">✓</div>

            <div className="flex-1">
              <h3 className="font-semibold text-green-700">Berhasil</h3>

              <p className="mt-1 text-sm text-green-600">
                {message}
              </p>
            </div>

            <button
              onClick={() => setHiddenMessageKey(location.key)}
              className="text-green-500 hover:text-green-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginForm;
