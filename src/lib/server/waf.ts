import { NextResponse, type NextRequest } from 'next/server';

const MAX_URL_LENGTH = 2048;
const MAX_BUCKETS = 5000;
const WINDOW_MS = 60_000;
const API_LIMIT_PER_MIN = 120;

const BLOCKED_PATH_RE =
  /(\/\.(env|git|svn|htaccess|htpasswd|aws|ssh)|\/wp-(admin|login|content|includes)|\/xmlrpc\.php|\/phpmyadmin|\/etc\/passwd|\/proc\/self|\.(php|asp|aspx|jsp|bak|sql|sh)$|%00)/i;

const SUSPICIOUS_QUERY_RE =
  /(\.\.\/|\.\.\\|<script\b|javascript:|vbscript:|onerror\s*=|onload\s*=|union\s+(all\s+)?select\b|;\s*drop\s+table\b|\bor\s+1\s*=\s*1\b|\bwaitfor\s+delay\b|\bexec\s*\()/i;

const BLOCKED_METHODS = new Set(['TRACE', 'TRACK']);
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

type Bucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, Bucket>();

function getClientIp(req: NextRequest): string {
  const fwd =
    req.headers.get('x-vercel-forwarded-for') ??
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for') ??
    'local';
  return fwd.split(',')[0].trim() || 'local';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(ip);
  if (!existing || now > existing.resetAt) {
    if (rateBuckets.size >= MAX_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey) { rateBuckets.delete(oldestKey); }
    }
    rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  existing.count += 1;
  return existing.count > API_LIMIT_PER_MIN;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function applySecurityHeaders(response: NextResponse, requestId: string): NextResponse {
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  response.headers.set('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  return response;
}

function blockedResponse(reason: string, status: number, requestId: string): NextResponse {
  const res = NextResponse.json({ ok: false, error: reason, requestId }, { status });
  return applySecurityHeaders(res, requestId);
}

/**
 * Evaluates incoming requests against Syllabus application firewall rules.
 * Returns a blocking `NextResponse` when rejected, or `null` when allowed.
 */
export function runWaf(request: NextRequest, requestId: string): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const fullUrl = `${pathname}${search}`;

  if (BLOCKED_METHODS.has(request.method.toUpperCase())) {
    return blockedResponse('HTTP method not permitted.', 405, requestId);
  }

  if (fullUrl.length > MAX_URL_LENGTH) {
    return blockedResponse('Request URI too long.', 414, requestId);
  }

  const decodedPath = safeDecode(pathname);
  const decodedSearch = safeDecode(search);

  if (BLOCKED_PATH_RE.test(decodedPath) || decodedPath.includes('..')) {
    return blockedResponse('Forbidden resource path.', 403, requestId);
  }

  if (decodedSearch && SUSPICIOUS_QUERY_RE.test(decodedSearch)) {
    return blockedResponse('Request blocked by security firewall.', 403, requestId);
  }

  if (pathname.startsWith('/api/')) {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return blockedResponse('Too many requests. Please slow down.', 429, requestId);
    }

    // Same-origin CSRF check for mutating API calls in production
    if (process.env.NODE_ENV === 'production' && MUTATING_METHODS.has(request.method.toUpperCase())) {
      const origin = request.headers.get('origin');
      if (origin) {
        try {
          const originHost = new URL(origin).host;
          const reqHost = request.headers.get('host') ?? request.nextUrl.host;
          if (originHost && reqHost && originHost !== reqHost) {
            return blockedResponse('Cross-origin request rejected.', 403, requestId);
          }
        } catch {
          return blockedResponse('Invalid Origin header.', 403, requestId);
        }
      }
    }
  }

  return null;
}
