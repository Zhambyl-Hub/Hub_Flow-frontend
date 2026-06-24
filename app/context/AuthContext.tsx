import { createContext, useContext, useEffect, useState } from "react";
import { checkAuth, clearAuth, getStoredUser, saveUser } from "~/api/api";
import type { StoredUser } from "~/types";

interface AuthContextType {
  isAuth: boolean | undefined;
  user: StoredUser | null;
  setIsAuth: (v: boolean) => void;
  setUser: (u: StoredUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuth, setIsAuth] = useState<boolean | undefined>(undefined);
  const [user, setUserState] = useState<StoredUser | null>(getStoredUser());

  useEffect(() => {
    checkAuth().then((ok) => {
      setIsAuth(ok);
      if (!ok) setUserState(null);
    });
  }, []);

  const setUser = (u: StoredUser | null) => {
    setUserState(u);
    if (u) saveUser(u);
    else localStorage.removeItem("user");
  };

  const logout = () => {
    clearAuth();
    setIsAuth(false);
    setUserState(null);
  };

  return (
    <AuthContext.Provider value={{ isAuth, user, setIsAuth, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
