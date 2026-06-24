import { useEffect, useState } from "react";
import { useParams } from "react-router";
import api from "~/api/api";
import { useAuth } from "~/context/AuthContext";
import type { Team, TeamInvite, TeamMember } from "~/types";

export function meta() {
  return [{ title: "Команда — HubFlow" }];
}

type Tab = "info" | "members" | "invites";

export default function TeamDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [team, setTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [tab, setTab] = useState<Tab>("info");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLead, setIsLead] = useState(false);

  const [inviteUserId, setInviteUserId] = useState("");
  const [inviteMsg, setInviteMsg] = useState("");
  const [applyingCohortId, setApplyingCohortId] = useState("");
  const [applyMsg, setApplyMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    Promise.allSettled([
      api.get(`teams/${id}`),
      api.get(`teams/${id}/members`),
      api.get(`team-invites/${id}`),
    ]).then(([t, m, inv]) => {
      if (t.status === "fulfilled") setTeam(t.value.data);
      else setError("Команда не найдена");
      if (m.status === "fulfilled") {
        const mems: TeamMember[] = m.value.data;
        setMembers(mems);
        const me = mems.find((mem) => mem.userId === user?.id);
        setIsLead(me?.role === "LEAD");
      }
      if (inv.status === "fulfilled") setInvites(inv.value.data);
      setLoading(false);
    });
  }, [id, user?.id]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteUserId.trim()) return;
    try {
      await api.post(`team-invites/${id}`, { userId: inviteUserId.trim() });
      const inv = await api.get(`team-invites/${id}`);
      setInvites(inv.data);
      setInviteUserId("");
      setInviteMsg("Приглашение отправлено");
      setTimeout(() => setInviteMsg(""), 2000);
    } catch (err: any) {
      setInviteMsg(err.response?.data?.message || "Ошибка при отправке");
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!window.confirm("Удалить участника из команды?")) return;
    try {
      await api.delete(`teams/${id}/members/${userId}`);
      setMembers((prev) => prev.filter((m) => m.userId !== userId));
    } catch {}
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingCohortId.trim()) return;
    try {
      await api.post(`cohorts/${applyingCohortId.trim()}/applications`, { teamId: id });
      setApplyMsg("Заявка отправлена!");
      setApplyingCohortId("");
      setTimeout(() => setApplyMsg(""), 3000);
    } catch (err: any) {
      setApplyMsg(err.response?.data?.message || "Ошибка при отправке заявки");
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="h-40 bg-white rounded-2xl border border-gray-200 animate-pulse" />
      </div>
    );
  }

  if (error || !team) {
    return <div className="p-8 text-center text-red-500 text-sm">{error || "Команда не найдена"}</div>;
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{team.name}</h1>
        {team.stage && (
          <span className="mt-1 inline-block text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
            {team.stage}
          </span>
        )}
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {(["info", "members", ...(isLead ? ["invites"] : [])] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {{ info: "Информация", members: `Участники (${members.length})`, invites: `Приглашения (${invites.length})` }[t]}
          </button>
        ))}
      </div>

      {tab === "info" && (
        <div className="space-y-4">
          {[
            { label: "Идея", value: team.ideaDescription },
            { label: "Проблема", value: team.problem },
            { label: "Целевая аудитория", value: team.targetSegment },
            { label: "Решение", value: team.solution },
          ]
            .filter((f) => f.value)
            .map((f) => (
              <div key={f.label} className="bg-white rounded-2xl border border-gray-200 p-5">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{f.label}</p>
                <p className="text-sm text-gray-700">{f.value}</p>
              </div>
            ))}

          <div className="bg-white rounded-2xl border border-gray-200 p-5 flex gap-4 flex-wrap">
            {team.repoUrl && (
              <a href={team.repoUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-orange-500 hover:underline">
                GitHub →
              </a>
            )}
            {team.landingUrl && (
              <a href={team.landingUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-orange-500 hover:underline">
                Лендинг →
              </a>
            )}
            {team.pitchUrl && (
              <a href={team.pitchUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-orange-500 hover:underline">
                Питч →
              </a>
            )}
            {!team.repoUrl && !team.landingUrl && !team.pitchUrl && (
              <p className="text-sm text-gray-400">Ссылки не добавлены</p>
            )}
          </div>

          {isLead && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Подать заявку в когорту</h3>
              {applyMsg && (
                <p className={`text-xs mb-3 ${applyMsg.includes("ошибка") || applyMsg.includes("Ошибка") ? "text-red-500" : "text-green-600"}`}>
                  {applyMsg}
                </p>
              )}
              <form onSubmit={handleApply} className="flex gap-3">
                <input
                  value={applyingCohortId}
                  onChange={(e) => setApplyingCohortId(e.target.value)}
                  placeholder="ID когорты"
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button type="submit" className="px-4 py-2.5 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 font-medium">
                  Подать
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === "members" && (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {members.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Участников нет</p>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Участник</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Роль</th>
                  {isLead && <th className="px-5 py-3" />}
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.userId} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-gray-900">{m.firstName} {m.lastName}</p>
                      <p className="text-xs text-gray-400">{m.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.role === "LEAD" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-600"}`}>
                        {m.role === "LEAD" ? "Лидер" : "Участник"}
                      </span>
                    </td>
                    {isLead && (
                      <td className="px-5 py-3 text-right">
                        {m.role !== "LEAD" && (
                          <button
                            onClick={() => handleRemoveMember(m.userId)}
                            className="text-xs text-red-500 hover:text-red-700"
                          >
                            Удалить
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "invites" && isLead && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Пригласить участника</h3>
            {inviteMsg && (
              <p className={`text-xs mb-3 ${inviteMsg.includes("ошибка") || inviteMsg.includes("Ошибка") ? "text-red-500" : "text-green-600"}`}>
                {inviteMsg}
              </p>
            )}
            <form onSubmit={handleInvite} className="flex gap-3">
              <input
                value={inviteUserId}
                onChange={(e) => setInviteUserId(e.target.value)}
                placeholder="UUID пользователя"
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button type="submit" className="px-4 py-2.5 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 font-medium">
                Пригласить
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {invites.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Нет отправленных приглашений</p>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Кому</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {invites.map((inv) => (
                    <tr key={inv.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-5 py-3 text-sm text-gray-900">
                        {inv.invitedUserFirstName} {inv.invitedUserLastName}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          inv.status === "ACCEPTED" ? "bg-green-100 text-green-700" :
                          inv.status === "DECLINED" ? "bg-red-100 text-red-600" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>
                          {inv.status === "ACCEPTED" ? "Принято" : inv.status === "DECLINED" ? "Отклонено" : "Ожидает"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
