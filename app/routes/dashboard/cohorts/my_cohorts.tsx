import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "~/api/api";
import type { Cohort } from "~/types";

export function meta() {
  return [{ title: "Мои когорты — HubFlow" }];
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

export default function MyCohorts() {
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("cohorts/my-cohorts")
      .then((r) => setCohorts(r.data))
      .catch(() => setError("Не удалось загрузить когорты"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Мои когорты</h1>
        <p className="text-sm text-gray-500 mt-1">Когорты, в которых вы участвуете</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 text-red-500 text-sm">{error}</div>
      ) : cohorts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm mb-4">Вы ещё не состоите ни в одной когорте</p>
          <Link
            to="/dashboard/cohorts"
            className="text-sm text-orange-500 hover:underline font-medium"
          >
            Смотреть все когорты →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {cohorts.map((c) => (
            <Link
              key={c.id}
              to={`/dashboard/cohorts/${c.id}`}
              className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between hover:shadow-md hover:border-orange-200 transition-all group"
            >
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                  {c.title}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {c.startDate} — {c.endDate} · {c.totalWeeks} нед.
                </p>
                {c.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">{c.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3 ml-4">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    STATUS_CLASS[c.status] ?? "bg-gray-100 text-gray-600"
                  }`}
                >
                  {STATUS_LABEL[c.status] ?? c.status}
                </span>
                <span className="text-gray-300 text-lg">›</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
