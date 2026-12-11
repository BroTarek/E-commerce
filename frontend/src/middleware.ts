import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// The `usertoken` cookie is set by src/lib/auth.ts on login/sign-up.
export function middleware(request: NextRequest) {
  const token = request.cookies.get('usertoken')?.value;

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/cart/:path*', '/wish-list/:path*'],
};
