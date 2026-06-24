import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { Cohort } from "~/types";

export function meta() {
  return [{ title: "Когорты — HubFlow" }];
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Черновик",
  ACTIVE: "Активна",
  COMPLETED: "Завершена",
  ARCHIVED: "Архив",
};
const STATUS_CLASS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  ACTIVE: "bg-green-100 text-green-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  ARCHIVED: "bg-gray-100 text-gray-500",
};
const FORMAT_LABEL: Record<string, string> = {
  ONLINE: "Онлайн",
  OFFLINE: "Офлайн",
  HYBRID: "Гибрид",
};

export default function Cohorts() {
  const { user } = useAuth();
  const isAdmin = user?.systemRole === "ADMIN";

  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    totalWeeks: "",
    format: "ONLINE",
  });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const endpoint = isAdmin ? "admin/cohorts" : "cohorts";
    api
      .get(endpoint)
      .then((r) => setCohorts(r.data))
      .catch(() => setError("Не удалось загрузить список когорт"))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const res = await api.post("cohorts", {
        ...form,
        totalWeeks: Number(form.totalWeeks),
      });
      setCohorts((prev) => [...prev, res.data]);
      setShowForm(false);
      setForm({ title: "", description: "", startDate: "", endDate: "", totalWeeks: "", format: "ONLINE" });
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Ошибка при создании когорты");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Все когорты</h1>
          <p className="text-sm text-gray-500 mt-1">Доступные программы на платформе</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors font-medium"
          >
            {showForm ? "Отмена" : "+ Новая когорта"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Новая когорта</h2>
          {formError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                <input
                  required
                  value={form.title}
                  onChange={set("title")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="Название когорты"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm resize-none"
                  placeholder="Краткое описание программы"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Дата начала</label>
                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={set("startDate")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Дата окончания</label>
                <input
                  type="date"
                  required
                  value={form.endDate}
                  onChange={set("endDate")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Недель</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.totalWeeks}
                  onChange={set("totalWeeks")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="12"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Формат</label>
                <select
                  value={form.format}
                  onChange={set("format")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-white"
                >
                  <option value="ONLINE">Онлайн</option>
                  <option value="OFFLINE">Офлайн</option>
                  <option value="HYBRID">Гибрид</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 disabled:opacity-60 font-medium"
              >
                {creating ? "Создание..." : "Создать"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
              >
                Отмена
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 text-red-500 text-sm">{error}</div>
      ) : cohorts.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">Когорт пока нет</div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {cohorts.map((c) => (
            <Link
              key={c.id}
              to={`/dashboard/cohorts/${c.id}`}
              className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md hover:border-orange-200 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors leading-tight">
                  {c.title}
                </h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 shrink-0 ${STATUS_CLASS[c.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {STATUS_LABEL[c.status] ?? c.status}
                </span>
              </div>
              {c.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{c.description}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                <span>{FORMAT_LABEL[c.format] ?? c.format}</span>
                <span>·</span>
                <span>{c.totalWeeks} нед.</span>
                <span>·</span>
                <span>{c.startDate} — {c.endDate}</span>
                {c.registrationOpen && (
                  <>
                    <span>·</span>
                    <span className="text-green-600 font-medium">Регистрация открыта</span>
                  </>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
