import axios, { AxiosError } from 'axios';
import { clearSession, getToken } from '@/lib/auth';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the auth token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 on an authenticated request means the token is invalid or expired
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      clearSession();
    }
    return Promise.reject(error);
  }
);

type ApiErrorBody = { message?: string; errors?: { msg: string }[] };

/** Turn an axios error into a message the backend actually sent, when there is one. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data;
    if (data?.errors?.length) return data.errors.map((e) => e.msg).join(', ');
    if (data?.message) return data.message;
    if (!error.response) return 'Cannot reach the server. Is the backend running?';
  }
  if (typeof error === 'string') return error;
  return fallback;
}

export default api;
