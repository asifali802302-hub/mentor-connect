import axios from 'axios';
import { Role, Session, SessionDetailResponse, User } from '@/types';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const WS_BASE_URL = API_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('mc_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { email, password }),
  register: (
    name: string,
    email: string,
    password: string,
    role: Role,
    specialty?: string
  ) =>
    api.post<{ token: string; user: User }>('/auth/register', {
      name,
      email,
      password,
      role,
      specialty,
    }),
  me: () => api.get<User>('/auth/me'),
};

export const sessionAPI = {
  list: () => api.get<Session[]>('/sessions'),
  create: (title: string, language: string) =>
    api.post<Session>('/sessions/create', { title, language }),
  join: (payload: { sessionId?: string; sessionCode?: string }) =>
    api.post<Session>('/sessions/join', payload),
  end: (sessionId: string) =>
    api.post<Session>('/sessions/end', { sessionId }),
  getDetails: (sessionId: string) =>
    api.get<SessionDetailResponse>(`/sessions/${sessionId}`),
};

export default api;
