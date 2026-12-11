import { useCallback, useEffect, useState } from 'react';
import { AUTH_CHANGED_EVENT, clearSession, getToken, getUser } from '@/lib/auth';
import { User } from '@/types';

/** Current user from the stored session; re-renders on sign-in/out (also across tabs). */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const sync = useCallback(() => {
    setUser(getUser());
    setToken(getToken());
    setReady(true);
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener(AUTH_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [sync]);

  return { user, isLoggedIn: !!token, ready, signOut: clearSession };
}
