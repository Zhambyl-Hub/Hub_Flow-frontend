import { useEffect, useState } from "react";
import { useParams } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { Cohort, CohortApplication, CohortMember, Team } from "~/types";

export function meta() {
  return [{ title: "Когорта — HubFlow" }];
}

type Tab = "info" | "members" | "teams" | "applications";

export default function CohortDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.systemRole === "ADMIN";

  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [members, setMembers] = useState<CohortMember[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [applications, setApplications] = useState<CohortApplication[]>([]);
  const [tab, setTab] = useState<Tab>("info");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState("PARTICIPANT");
  const [addUserId, setAddUserId] = useState("");
  const [addMsg, setAddMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    Promise.allSettled([
      api.get(`cohorts/${id}`),
      api.get(`cohorts/${id}/members`),
      api.get(`cohorts/${id}/teams`),
      isAdmin ? api.get(`cohorts/${id}/applications`) : Promise.resolve({ data: [] }),
    ]).then(([c, m, t, a]) => {
      if (c.status === "fulfilled") setCohort(c.value.data);
      else setError("Когорта не найдена");
      if (m.status === "fulfilled") setMembers(m.value.data);
      if (t.status === "fulfilled") setTeams(t.value.data);
      if (a.status === "fulfilled") setApplications(a.value.data);
      setLoading(false);
    });
  }, [id, isAdmin]);

  const handleStatusChange = async (status: string) => {
    try {
      const res = await api.patch(`cohorts/${id}/status?status=${status}`);
      setCohort(res.data);
      setStatusMsg("Статус обновлён");
      setTimeout(() => setStatusMsg(""), 2000);
    } catch {
      setStatusMsg("Ошибка при смене статуса");
    }
  };

  const handleToggleReg = async () => {
    if (!cohort) return;
    try {
      const res = await api.patch(`cohorts/${id}/registration`, {
        registrationOpen: !cohort.registrationOpen,
      });
      setCohort(res.data);
    } catch {}
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addUserId.trim()) { setAddMsg("Введите ID пользователя"); return; }
    try {
      await api.post(`cohorts/${id}/members`, { userId: addUserId.trim(), role: addRole });
      const m = await api.get(`cohorts/${id}/members`);
      setMembers(m.data);
      setAddUserId("");
      setAddMsg("Участник добавлен");
      setTimeout(() => setAddMsg(""), 2000);
    } catch (err: any) {
      setAddMsg(err.response?.data?.message || "Ошибка при добавлении");
    }
  };

  const handleApprove = async (appId: string) => {
    try {
      await api.patch(`applications/${appId}/approve`);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: "APPROVED" } : a)),
      );
    } catch {}
  };

  const handleReject = async (appId: string) => {
    try {
      await api.patch(`applications/${appId}/reject`);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: "REJECTED" } : a)),
      );
    } catch {}
  };

  if (loading) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="h-40 bg-white rounded-2xl border border-gray-200 animate-pulse" />
      </div>
    );
  }

  if (error || !cohort) {
    return (
      <div className="p-8 text-center text-red-500 text-sm">{error || "Когорта не найдена"}</div>
    );
  }

  const STATUS_LABEL: Record<string, string> = { DRAFT: "Черновик", ACTIVE: "Активна", COMPLETED: "Завершена", ARCHIVED: "Архив" };
  const STATUS_CLASS: Record<string, string> = { DRAFT: "bg-gray-100 text-gray-600", ACTIVE: "bg-green-100 text-green-700", COMPLETED: "bg-blue-100 text-blue-700", ARCHIVED: "bg-gray-100 text-gray-500" };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{cohort.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {cohort.startDate} — {cohort.endDate} · {cohort.totalWeeks} нед. · {cohort.format}
            </p>
          </div>
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${STATUS_CLASS[cohort.status]}`}>
            {STATUS_LABEL[cohort.status]}
          </span>
        </div>
        {statusMsg && <p className="text-xs text-green-600 mt-2">{statusMsg}</p>}
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {(["info", "members", "teams", ...(isAdmin ? ["applications"] : [])] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {{ info: "Информация", members: `Участники (${members.length})`, teams: `Команды (${teams.length})`, applications: `Заявки (${applications.filter((a) => a.status === "PENDING").length})` }[t]}
          </button>
        ))}
      </div>

      {tab === "info" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-2">О программе</h3>
            <p className="text-sm text-gray-600">{cohort.description || "Описание не указано"}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Регистрация</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {cohort.registrationOpen ? "Открыта для новых заявок" : "Закрыта"}
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={handleToggleReg}
                className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
                  cohort.registrationOpen
                    ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    : "bg-green-100 text-green-700 hover:bg-green-200"
                }`}
              >
                {cohort.registrationOpen ? "Закрыть" : "Открыть"}
              </button>
            )}
          </div>
          {isAdmin && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Изменить статус</h3>
              <div className="flex gap-2 flex-wrap">
                {["DRAFT", "ACTIVE", "COMPLETED", "ARCHIVED"].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    disabled={cohort.status === s}
                    className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors disabled:opacity-40 ${
                      cohort.status === s ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "members" && (
        <div className="space-y-4">
          {isAdmin && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Добавить участника</h3>
              {addMsg && <p className={`text-xs mb-3 ${addMsg.includes("ошибка") || addMsg.includes("Ошибка") || addMsg.includes("Введите") ? "text-red-500" : "text-green-600"}`}>{addMsg}</p>}
              <form onSubmit={handleAddMember} className="flex gap-3">
                <input
                  value={addUserId}
                  onChange={(e) => setAddUserId(e.target.value)}
                  placeholder="UUID пользователя"
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <select
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="PARTICIPANT">Участник</option>
                  <option value="MENTOR">Ментор</option>
                </select>
                <button type="submit" className="px-4 py-2.5 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 font-medium">
                  Добавить
                </button>
              </form>
            </div>
          )}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {members.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Участников пока нет</p>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Имя</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Email</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Роль</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Вступил</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.userId} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm text-gray-900">{m.firstName} {m.lastName}</td>
                      <td className="px-5 py-3 text-sm text-gray-500">{m.email}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.role === "MENTOR" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                          {m.role === "MENTOR" ? "Ментор" : "Участник"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400">{m.joinedAt?.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === "teams" && (
        <div className="space-y-3">
          {teams.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Команд пока нет</p>
          ) : (
            teams.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-1">{t.name}</h3>
                {t.ideaDescription && <p className="text-sm text-gray-500">{t.ideaDescription}</p>}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "applications" && isAdmin && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Заявок нет</p>
          ) : (
            applications.map((a) => (
              <div key={a.id} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{a.teamName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Подана: {a.appliedAt?.slice(0, 10)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {a.status === "PENDING" ? (
                    <>
                      <button onClick={() => handleApprove(a.id)} className="px-3 py-1.5 bg-green-100 text-green-700 text-xs rounded-lg hover:bg-green-200 font-medium">
                        Одобрить
                      </button>
                      <button onClick={() => handleReject(a.id)} className="px-3 py-1.5 bg-red-100 text-red-600 text-xs rounded-lg hover:bg-red-200 font-medium">
                        Отклонить
                      </button>
                    </>
                  ) : (
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${a.status === "APPROVED" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {a.status === "APPROVED" ? "Одобрена" : "Отклонена"}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
