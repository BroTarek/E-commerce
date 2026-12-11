import { useSearchParams } from 'next/navigation';

/** The `?next=` path to return to after signing in; only same-site paths are allowed. */
export function useSafeNext(fallback = '/home') {
  const next = useSearchParams().get('next');
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}
