import axios from "axios";
import type { StoredUser } from "~/types";

const BASE = "http://localhost:8080/hub-flow/api/v1/";

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      const refresh = localStorage.getItem("refresh_token");
      if (refresh) {
        try {
          const res = await axios.post(
            `${BASE}auth/refresh`,
            {},
            { headers: { "X-Refresh-Token": refresh } },
          );
          const { accessToken, refreshToken } = res.data;
          localStorage.setItem("access_token", accessToken);
          if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
          orig.headers.Authorization = `Bearer ${accessToken}`;
          return api(orig);
        } catch {
          clearAuth();
          window.location.href = "/login";
        }
      } else {
        clearAuth();
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  },
);

export const clearAuth = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
};

export const checkAuth = async (): Promise<boolean> => {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return false;
  try {
    const res = await axios.post(
      `${BASE}auth/refresh`,
      {},
      { headers: { "X-Refresh-Token": refresh } },
    );
    const { accessToken, refreshToken } = res.data;
    localStorage.setItem("access_token", accessToken);
    if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
    return true;
  } catch {
    clearAuth();
    return false;
  }
};

export const getStoredUser = (): StoredUser | null => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveUser = (user: StoredUser) => {
  localStorage.setItem("user", JSON.stringify(user));
};

export default api;
