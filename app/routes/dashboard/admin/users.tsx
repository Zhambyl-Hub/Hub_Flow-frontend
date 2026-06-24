import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { PageResponse, UserAdminResponse } from "~/types";

export function meta() {
  return [{ title: "Пользователи — HubFlow" }];
}

const ROLE_LABEL: Record<string, string> = {
  USER: "Пользователь",
  MENTOR: "Ментор",
  ADMIN: "Администратор",
  JURY: "Жюри",
};

export default function AdminUsers() {
  const { user } = useAuth();
  const [data, setData] = useState<PageResponse<UserAdminResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [roleChanges, setRoleChanges] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user?.systemRole !== "ADMIN") return;
    setLoading(true);
    api
      .get(`admin/users?page=${page}&size=20`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [page, user?.systemRole]);

  if (user?.systemRole !== "ADMIN") return <Navigate to="/dashboard" />;

  const handleRoleChange = async (userId: string) => {
    const newRole = roleChanges[userId];
    if (!newRole) return;
    setSaving(userId);
    try {
      await api.patch(`admin/users/${userId}/role`, { role: newRole });
      setMsg((m) => ({ ...m, [userId]: "✓ Роль изменена" }));
      setTimeout(() => setMsg((m) => ({ ...m, [userId]: "" })), 2000);
    } catch {
      setMsg((m) => ({ ...m, [userId]: "Ошибка" }));
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Управление пользователями</h1>
        {data && (
          <p className="text-sm text-gray-500 mt-1">Всего: {data.totalElements}</p>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-white rounded-xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-4">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Пользователь</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Email</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Статус</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Назначить роль</th>
                </tr>
              </thead>
              <tbody>
                {data?.content.map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-gray-900">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-xs text-gray-400">с {u.createdAt?.slice(0, 10)}</p>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{u.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          u.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {u.isActive ? "Активен" : "Неактивен"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <select
                          value={roleChanges[u.id] ?? "USER"}
                          onChange={(e) =>
                            setRoleChanges((r) => ({ ...r, [u.id]: e.target.value }))
                          }
                          className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          {Object.entries(ROLE_LABEL).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleRoleChange(u.id)}
                          disabled={saving === u.id || !roleChanges[u.id]}
                          className="text-xs px-3 py-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-40 font-medium"
                        >
                          {saving === u.id ? "..." : "Сохранить"}
                        </button>
                        {msg[u.id] && (
                          <span
                            className={`text-xs ${
                              msg[u.id] === "Ошибка" ? "text-red-500" : "text-green-600"
                            }`}
                          >
                            {msg[u.id]}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
              >
                ← Назад
              </button>
              <span className="text-sm text-gray-600">
                {page + 1} / {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages - 1, p + 1))}
                disabled={page >= data.totalPages - 1}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
              >
                Вперёд →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
