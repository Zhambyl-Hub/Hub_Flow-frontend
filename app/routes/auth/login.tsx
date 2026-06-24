import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";

export function meta() {
  return [{ title: "Вход — HubFlow" }];
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setIsAuth, setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("auth/login", { email, password });
      localStorage.setItem("access_token", res.data.accessToken);
      localStorage.setItem("refresh_token", res.data.refreshToken);
      const profile = await api.get("profile/me");
      setUser({
        id: profile.data.id,
        email: profile.data.email,
        firstName: profile.data.firstName,
        lastName: profile.data.lastName,
        systemRole: profile.data.systemRole,
      });
      setIsAuth(true);
      navigate("/dashboard");
    } catch (err: any) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Неверный email или пароль");
      } else {
        setError("Ошибка сервера. Попробуйте позже.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-orange-500">
            HubFlow
          </Link>
          <h1 className="mt-4 text-2xl font-semibold text-gray-900">
            Вход в аккаунт
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Нет аккаунта?{" "}
            <Link to="/register" className="text-orange-500 hover:underline">
              Зарегистрируйтесь
            </Link>
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-60 transition-colors text-sm"
            >
              {loading ? "Вход..." : "Войти"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
