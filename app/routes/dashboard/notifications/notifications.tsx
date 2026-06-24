import { useEffect, useState } from "react";
import api from "~/api/api";
import type { Notification, TeamInvite } from "~/types";

export function meta() {
  return [{ title: "Уведомления — HubFlow" }];
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"notifications" | "invites">("invites");

  useEffect(() => {
    Promise.allSettled([
      api.get("notifications?page=0&size=50"),
      api.get("team-invites/my"),
    ]).then(([n, inv]) => {
      if (n.status === "fulfilled") setNotifications(n.value.data.content ?? []);
      if (inv.status === "fulfilled") setInvites(inv.value.data);
      setLoading(false);
    });
  }, []);

  const markRead = async (id: string) => {
    try {
      await api.patch(`notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
    } catch {}
  };

  const handleAccept = async (inviteId: string) => {
    try {
      await api.post(`team-invites/${inviteId}/accept`);
      setInvites((prev) =>
        prev.map((i) => (i.id === inviteId ? { ...i, status: "ACCEPTED" } : i)),
      );
    } catch {}
  };

  const handleDecline = async (inviteId: string) => {
    try {
      await api.post(`team-invites/${inviteId}/decline`);
      setInvites((prev) =>
        prev.map((i) => (i.id === inviteId ? { ...i, status: "DECLINED" } : i)),
      );
    } catch {}
  };

  const pendingInvites = invites.filter((i) => i.status === "PENDING");
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Уведомления</h1>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        <button
          onClick={() => setTab("invites")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            tab === "invites"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Приглашения в команды
          {pendingInvites.length > 0 && (
            <span className="ml-2 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {pendingInvites.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("notifications")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            tab === "notifications"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Уведомления
          {unread > 0 && (
            <span className="ml-2 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {unread}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : tab === "invites" ? (
        <div className="space-y-3">
          {invites.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">Нет приглашений</div>
          ) : (
            invites.map((inv) => (
              <div
                key={inv.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    Приглашение в команду <span className="text-orange-600">{inv.teamName}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {inv.createdAt?.slice(0, 10)}
                  </p>
                </div>
                {inv.status === "PENDING" ? (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleAccept(inv.id)}
                      className="px-3 py-1.5 bg-green-100 text-green-700 text-xs rounded-lg hover:bg-green-200 font-medium"
                    >
                      Принять
                    </button>
                    <button
                      onClick={() => handleDecline(inv.id)}
                      className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs rounded-lg hover:bg-gray-200 font-medium"
                    >
                      Отклонить
                    </button>
                  </div>
                ) : (
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ml-4 ${
                      inv.status === "ACCEPTED"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {inv.status === "ACCEPTED" ? "Принято" : "Отклонено"}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">Нет уведомлений</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.isRead && markRead(n.id)}
                className={`rounded-2xl border p-5 cursor-pointer transition-colors ${
                  n.isRead
                    ? "bg-white border-gray-200"
                    : "bg-orange-50 border-orange-200 hover:bg-orange-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${n.isRead ? "text-gray-700" : "text-gray-900"}`}>
                      {n.title}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">{n.body}</p>
                    <p className="text-xs text-gray-400 mt-1">{n.sentAt?.slice(0, 16).replace("T", " ")}</p>
                  </div>
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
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
