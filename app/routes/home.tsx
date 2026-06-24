import { Link, Navigate } from "react-router";
import { useAuth } from "~/context/AuthContext";

export function meta() {
  return [{ title: "HubFlow — Cohort Platform" }];
}

export default function Home() {
  const { isAuth } = useAuth();
  if (isAuth) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen bg-linear-to-br from-orange-50 to-white flex flex-col">
      <header className="px-8 py-5 flex justify-between items-center border-b border-orange-100">
        <span className="text-2xl font-bold text-orange-500">HubFlow</span>
        <div className="flex gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm text-gray-600 hover:text-orange-500 transition-colors"
          >
            Войти
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors"
          >
            Регистрация
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            🚀 Платформа для акселераторов и инкубаторов
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Управляйте когортами на одной платформе
          </h1>
          <p className="text-xl text-gray-500 mb-10 leading-relaxed">
            Объединяйте команды, отслеживайте прогресс по неделям и проводите
            Demo Day — всё в HubFlow.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/register"
              className="px-7 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors text-lg shadow-sm"
            >
              Начать бесплатно
            </Link>
            <Link
              to="/login"
              className="px-7 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:border-orange-500 hover:text-orange-500 transition-colors text-lg"
            >
              Войти
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-3 gap-8 max-w-3xl w-full">
          {[
            { icon: "📋", title: "Когорты", text: "Создавайте программы и управляйте участниками" },
            { icon: "👥", title: "Команды", text: "Формируйте команды и отслеживайте их прогресс" },
            { icon: "🏆", title: "Demo Day", text: "Организуйте презентации и голосование жюри" },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.text}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-6 text-center text-gray-400 text-sm border-t border-gray-100">
        © 2026 HubFlow
      </footer>
    </div>
  );
}
