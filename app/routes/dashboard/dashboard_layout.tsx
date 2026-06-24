import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "~/context/AuthContext";

function NavItem({
  to,
  label,
  icon,
  exact,
}: {
  to: string;
  label: string;
  icon: string;
  exact?: boolean;
}) {
  const { pathname } = useLocation();
  const active = exact ? pathname === to : pathname.startsWith(to);
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-orange-50 text-orange-600"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      <span className="text-base leading-none">{icon}</span>
      {label}
    </Link>
  );
}

export default function DashboardLayout() {
  const { isAuth, user, logout } = useAuth();

  if (isAuth === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400 text-sm">Загрузка...</p>
      </div>
    );
  }

  if (!isAuth) return <Navigate to="/login" />;

  const isAdmin = user?.systemRole === "ADMIN";

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-60 shrink-0 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100">
          <Link to="/dashboard" className="text-xl font-bold text-orange-500">
            HubFlow
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <NavItem to="/dashboard" label="Главная" icon="⊞" exact />
          <NavItem to="/dashboard/cohorts/my" label="Мои когорты" icon="★" />
          <NavItem to="/dashboard/cohorts" label="Все когорты" icon="◉" />
          <NavItem to="/dashboard/teams" label="Мои команды" icon="♟" />
          <NavItem to="/dashboard/notifications" label="Уведомления" icon="🔔" />
          <NavItem to="/dashboard/profile" label="Профиль" icon="◎" />

          {isAdmin && (
            <>
              <div className="pt-4 pb-1 px-4">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Администрирование
                </span>
              </div>
              <NavItem to="/dashboard/admin/users" label="Пользователи" icon="♜" />
            </>
          )}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <div className="px-4 py-2 mb-1">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <span className="text-base leading-none">⊗</span>
            Выйти
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
