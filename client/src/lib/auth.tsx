import api from './api';

type User = { id: string; email: string };

export async function register(email: string, password: string): Promise<string> {
  const res = await api.post('/auth/register', { email, password });
  return res.data.tokens.accessToken as string;
}

export async function login(email: string, password: string): Promise<string> {
  const res = await api.post('/auth/login', { email, password });
  return res.data.tokens.accessToken as string;
}

export async function refresh(): Promise<string | null> {
  try {
    const res = await api.post('/auth/refresh'); // httpOnly cookie sent via withCredentials
    return res.data.tokens.accessToken as string;
  } catch {
    return null;
  }
}

export async function me(token: string): Promise<User> {
  const res = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
  return res.data.user as User;
}

export async function logout() {
  await api.post('/auth/logout');
}
