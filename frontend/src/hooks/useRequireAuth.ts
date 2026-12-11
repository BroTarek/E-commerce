import { usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { toast } from 'react-toastify';
import { getToken } from '@/lib/auth';

/**
 * Returns a guard to call before actions that need a signed-in user.
 * When signed out it sends the user to /login (and back here afterwards).
 */
export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();

  return useCallback(() => {
    if (getToken()) return true;
    toast.info('Please sign in first');
    router.push(`/login?next=${encodeURIComponent(pathname)}`);
    return false;
  }, [router, pathname]);
}
