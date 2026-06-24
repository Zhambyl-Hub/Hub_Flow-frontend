import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { Cohort, Team } from "~/types";

export function meta() {
  return [{ title: "Главная — HubFlow" }];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get("cohorts/my-cohorts"),
      api.get("teams"),
      api.get("notifications/unread-count"),
    ]).then(([c, t, n]) => {
      if (c.status === "fulfilled") setCohorts(c.value.data);
      if (t.status === "fulfilled") setTeams(t.value.data);
      if (n.status === "fulfilled") setUnread(n.value.data.count ?? 0);
      setLoading(false);
    });
  }, []);

  const greeting = user?.firstName ? `Привет, ${user.firstName}!` : "Привет!";

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{greeting}</h1>
        <p className="text-gray-500 mt-1 text-sm">Обзор вашей активности на платформе</p>
      </div>

      <div className="grid grid-cols-3 gap-5 mb-8">
        <StatCard label="Моих когорт" value={loading ? "—" : String(cohorts.length)} icon="◉" to="/dashboard/cohorts/my" />
        <StatCard label="Моих команд" value={loading ? "—" : String(teams.length)} icon="♟" to="/dashboard/teams" />
        <StatCard label="Непрочитанных" value={loading ? "—" : String(unread)} icon="🔔" to="/dashboard/notifications" highlight={unread > 0} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Section title="Мои когорты" link="/dashboard/cohorts/my" linkLabel="Все когорты">
          {loading ? (
            <Skeleton />
          ) : cohorts.length === 0 ? (
            <Empty text="Вы ещё не в когорте" action={{ label: "Смотреть когорты", to: "/dashboard/cohorts" }} />
          ) : (
            cohorts.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                to={`/dashboard/cohorts/${c.id}`}
                className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0 hover:text-orange-600 transition-colors group"
              >
                <span className="text-sm font-medium text-gray-800 group-hover:text-orange-600">{c.title}</span>
                <StatusBadge status={c.status} />
              </Link>
            ))
          )}
        </Section>

        <Section title="Мои команды" link="/dashboard/teams" linkLabel="Все команды">
          {loading ? (
            <Skeleton />
          ) : teams.length === 0 ? (
            <Empty text="У вас нет команд" action={{ label: "Создать команду", to: "/dashboard/teams" }} />
          ) : (
            teams.slice(0, 4).map((t) => (
              <Link
                key={t.id}
                to={`/dashboard/teams/${t.id}`}
                className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0 hover:text-orange-600 transition-colors group"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800 group-hover:text-orange-600">{t.name}</p>
                  {t.ideaDescription && (
                    <p className="text-xs text-gray-400 truncate max-w-xs">{t.ideaDescription}</p>
                  )}
                </div>
              </Link>
            ))
          )}
        </Section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  to,
  highlight,
}: {
  label: string;
  value: string;
  icon: string;
  to: string;
  highlight?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`bg-white rounded-2xl border p-5 flex items-center gap-4 hover:shadow-md transition-shadow ${
        highlight ? "border-orange-200 bg-orange-50" : "border-gray-200"
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${highlight ? "bg-orange-100" : "bg-gray-100"}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </Link>
  );
}

function Section({
  title,
  link,
  linkLabel,
  children,
}: {
  title: string;
  link: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">{title}</h2>
        <Link to={link} className="text-xs text-orange-500 hover:underline font-medium">
          {linkLabel} →
        </Link>
      </div>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: "bg-green-100 text-green-700",
    DRAFT: "bg-gray-100 text-gray-600",
    COMPLETED: "bg-blue-100 text-blue-700",
    ARCHIVED: "bg-gray-100 text-gray-500",
  };
  const labels: Record<string, string> = {
    ACTIVE: "Активна",
    DRAFT: "Черновик",
    COMPLETED: "Завершена",
    ARCHIVED: "Архив",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? "bg-gray-100 text-gray-600"}`}>
      {labels[status] ?? status}
    </span>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-8 bg-gray-100 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}

function Empty({ text, action }: { text: string; action: { label: string; to: string } }) {
  return (
    <div className="text-center py-6">
      <p className="text-sm text-gray-400 mb-3">{text}</p>
      <Link to={action.to} className="text-xs text-orange-500 hover:underline font-medium">
        {action.label} →
      </Link>
    </div>
  );
}
