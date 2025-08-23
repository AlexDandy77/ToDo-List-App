import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../lib/auth';

type User = { id: string; email: string };

type AuthContextType = {
  user: User | null;
  accessToken: string | null;
  setAccessToken: (t: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  ready: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // On mount, try to refresh (httpOnly cookie) then fetch /me
  useEffect(() => {
    (async () => {
      try {
        const hasRefresh = document.cookie.includes('hasRefresh=1');
        if (!hasRefresh) {
          setReady(true);
          return; // no auto-login attempt; user sees login/register
        }

        const token = await auth.refresh();
        if (token) {
          setAccessToken(token);
          const me = await auth.me(token);
          setUser(me);
        }
      } catch {}
      setReady(true);
    })();
  }, []);


  const value = useMemo<AuthContextType>(() => ({
    user,
    accessToken,
    setAccessToken,
    login: async (email, password) => {
      const token = await auth.login(email, password);
      setAccessToken(token);
      const me = await auth.me(token);
      setUser(me);
    },
    register: async (email, password) => {
      const token = await auth.register(email, password);
      setAccessToken(token);
      const me = await auth.me(token);
      setUser(me);
    },
    logout: async () => {
      await auth.logout();
      setUser(null);
      setAccessToken(null);
    },
    ready
  }), [user, accessToken, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
