import { useEffect, useState } from "react";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { UserProfile } from "~/types";

export function meta() {
  return [{ title: "Профиль — HubFlow" }];
}

const ROLE_LABEL: Record<string, string> = {
  USER: "Пользователь",
  MENTOR: "Ментор",
  ADMIN: "Администратор",
  JURY: "Жюри",
};

export default function Profile() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api
      .get("profile/me")
      .then((r) => {
        setProfile(r.data);
        setForm({ firstName: r.data.firstName, lastName: r.data.lastName, phone: r.data.phone ?? "" });
      })
      .finally(() => setLoading(false));
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch("profile/me", form);
      setProfile(res.data);
      setUser({
        id: res.data.id,
        email: res.data.email,
        firstName: res.data.firstName,
        lastName: res.data.lastName,
        systemRole: res.data.systemRole,
      });
      setEditing(false);
      setMsg("Профиль обновлён");
      setTimeout(() => setMsg(""), 2000);
    } catch {
      setMsg("Ошибка при сохранении");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="h-40 bg-white rounded-2xl border border-gray-200 animate-pulse" />
      </div>
    );
  }

  if (!profile) {
    return <div className="p-8 text-center text-red-500 text-sm">Не удалось загрузить профиль</div>;
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Мой профиль</h1>
      </div>

      {msg && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${msg.includes("ошибка") || msg.includes("Ошибка") ? "bg-red-50 text-red-600 border border-red-200" : "bg-green-50 text-green-600 border border-green-200"}`}>
          {msg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-2xl font-bold text-orange-600">
              {profile.firstName?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {profile.firstName} {profile.lastName}
              </h2>
              <p className="text-sm text-gray-500">{profile.email}</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full font-medium bg-orange-100 text-orange-700">
            {ROLE_LABEL[profile.systemRole] ?? profile.systemRole}
          </span>
        </div>

        {!editing ? (
          <div className="space-y-3">
            <Field label="Имя" value={profile.firstName} />
            <Field label="Фамилия" value={profile.lastName} />
            <Field label="Email" value={profile.email} />
            <Field label="Телефон" value={profile.phone || "—"} />
            <Field label="Дата регистрации" value={profile.createdAt?.slice(0, 10)} />
            <button
              onClick={() => setEditing(true)}
              className="mt-2 px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 font-medium"
            >
              Редактировать
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
                <input
                  required
                  value={form.firstName}
                  onChange={set("firstName")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Фамилия</label>
                <input
                  required
                  value={form.lastName}
                  onChange={set("lastName")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
              <input
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 disabled:opacity-60 font-medium"
              >
                {saving ? "Сохранение..." : "Сохранить"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-5 py-2 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 font-medium">{value || "—"}</span>
    </div>
  );
}
