import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "~/api/api";
import type { Team } from "~/types";

export function meta() {
  return [{ title: "Мои команды — HubFlow" }];
}

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    ideaDescription: "",
    problem: "",
    targetSegment: "",
    solution: "",
  });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    api
      .get("teams")
      .then((r) => setTeams(r.data))
      .catch(() => setError("Не удалось загрузить команды"))
      .finally(() => setLoading(false));
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const res = await api.post("teams", form);
      setTeams((prev) => [...prev, res.data]);
      setShowForm(false);
      setForm({ name: "", ideaDescription: "", problem: "", targetSegment: "", solution: "" });
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Ошибка при создании команды");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Мои команды</h1>
          <p className="text-sm text-gray-500 mt-1">Команды, в которых вы участвуете</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors font-medium"
        >
          {showForm ? "Отмена" : "+ Создать команду"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Новая команда</h2>
          {formError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Название команды *</label>
              <input
                required
                value={form.name}
                onChange={set("name")}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                placeholder="Например: TeamRocket"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Идея / описание</label>
              <textarea
                value={form.ideaDescription}
                onChange={(e) => setForm((f) => ({ ...f, ideaDescription: e.target.value }))}
                rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm resize-none"
                placeholder="Краткое описание вашего продукта или идеи"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Проблема</label>
                <input
                  value={form.problem}
                  onChange={set("problem")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="Какую проблему решаете?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Целевая аудитория</label>
                <input
                  value={form.targetSegment}
                  onChange={set("targetSegment")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="Кто ваши пользователи?"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Решение</label>
              <input
                value={form.solution}
                onChange={set("solution")}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                placeholder="Ваше решение"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 disabled:opacity-60 font-medium"
              >
                {creating ? "Создание..." : "Создать команду"}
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
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 text-red-500 text-sm">{error}</div>
      ) : teams.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm mb-4">У вас пока нет команд</p>
          <p className="text-xs text-gray-400">Создайте команду, чтобы подать заявку в когорту</p>
        </div>
      ) : (
        <div className="space-y-3">
          {teams.map((t) => (
            <Link
              key={t.id}
              to={`/dashboard/teams/${t.id}`}
              className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between hover:shadow-md hover:border-orange-200 transition-all group"
            >
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                  {t.name}
                </h3>
                {t.ideaDescription && (
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{t.ideaDescription}</p>
                )}
                {t.stage && (
                  <span className="mt-1 inline-block text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {t.stage}
                  </span>
                )}
              </div>
              <span className="text-gray-300 text-lg ml-4">›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
