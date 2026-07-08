import { api, ApiError } from './api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

let cachedUser: User | null = null;

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tektariq_token');
}

export function setToken(token: string): void {
  localStorage.setItem('tektariq_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('tektariq_token');
  cachedUser = null;
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
  setToken(res.token);
  cachedUser = res.user;
  return res.user;
}

export async function register(data: { name: string; email: string; password: string }): Promise<User> {
  const res = await api.post<{ token: string; user: User }>('/auth/register', data);
  setToken(res.token);
  cachedUser = res.user;
  return res.user;
}

export function logout(): void {
  clearToken();
}

export async function getUser(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;
  if (cachedUser) return cachedUser;
  try {
    const user = await api.get<User>('/auth/profile');
    cachedUser = user;
    return user;
  } catch {
    clearToken();
    return null;
  }
}

export function clearUserCache(): void {
  cachedUser = null;
}

export { ApiError };
