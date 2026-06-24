import { Navigate, Outlet } from "react-router";
import { useAuth } from "~/context/AuthContext";

function AuthLayout() {
  const { isAuth } = useAuth();

  if (isAuth === undefined) {
    return <div>Loading...</div>;
  }

  if (isAuth) {
    return <Navigate to="/dashboard" />;
  }
  return <Outlet />;
}

export default AuthLayout;
