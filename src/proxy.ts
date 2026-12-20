import { SESSION_COOKIE, verifySessionToken } from '@/lib/server/session';
import { applySecurityHeaders, runWaf } from '@/lib/server/waf';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Global Syllabus Security Firewall (WAF) + Production Dashboard Session Guard.
 */
export function proxy(request: NextRequest) {
  const requestId =
    request.headers.get('x-request-id') ??
    (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));

  // 1. Run application firewall rules across all routes
  const blocked = runWaf(request, requestId);
  if (blocked) {
    return blocked;
  }

  const { pathname } = request.nextUrl;

  // 2. Production session guard for `/dashboard/:path*` (keep `/dashboard/student` open as demo)
  if (
    process.env.NODE_ENV === 'production' &&
    pathname.startsWith('/dashboard/') &&
    pathname !== '/dashboard/student' &&
    !pathname.startsWith('/dashboard/student/')
  ) {
    const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl), requestId);
    }
  }

  return applySecurityHeaders(NextResponse.next(), requestId);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/).*)'],
};
