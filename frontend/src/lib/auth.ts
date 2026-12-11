import { User } from '@/types';

/**
 * The JWT lives in two places:
 *  - localStorage, read by the axios interceptor to send `Authorization: Bearer`
 *  - a `usertoken` cookie, read by `src/middleware.ts` to guard protected routes
 *    on the server (middleware cannot see localStorage).
 */
export const TOKEN_KEY = 'usertoken';
const USER_KEY = 'userData';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90 days, matches JWT_EXPIRE_TIME in config.env.example

export const AUTH_CHANGED_EVENT = 'auth-changed';

const isBrowser = () => typeof window !== 'undefined';

export function getToken(): string | null {
  return isBrowser() ? localStorage.getItem(TOKEN_KEY) : null;
}

export function getUser(): User | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearSession() {
  if (!isBrowser()) return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; samesite=lax`;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}
