import axios from 'axios';
import { refresh as refreshToken } from './auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send/receive refresh cookie
});

// We'll inject token at request time from a getter we set in setupAuth
let getAccessToken: () => string | null = () => null;
let onLogout: () => void = () => {};

export function setupAuth(getter: () => string | null, logoutCb: () => void) {
  getAccessToken = getter;
  onLogout = logoutCb;
}

// attach Authorization
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// auto-refresh on 401, then retry once
let refreshing: Promise<string | null> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (!original || original._retry) throw error;

    const status = error?.response?.status;
    if (status !== 401) throw error;

    original._retry = true;
    try {
      refreshing = refreshing || refreshToken();
      const newToken = await refreshing;
      refreshing = null;

      if (newToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
    } catch {}

    // refresh failed → log out
    onLogout();
    throw error;
  }
);

export default api;
