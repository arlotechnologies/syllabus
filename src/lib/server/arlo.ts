/**
 * Arlo Auth (https://auth.arlotechnologies.in) REST client, called only from the server.
 * Docs list POST /api/v1/auth/login and /signup with a public client_id. Response field names
 * are not published, so the parser below accepts the common shapes (user / data.user, id / user_id / sub).
 */
const BASE = (process.env.ARLO_API_URL || process.env.NEXT_PUBLIC_ARLO_API_URL || 'https://auth.arlotechnologies.in').replace(/\/+$/, '');
const CLIENT_ID = process.env.ARLO_CLIENT_ID || process.env.NEXT_PUBLIC_ARLO_CLIENT_ID || '';
const HTTPS_SAFE = process.env.NODE_ENV !== 'production' || BASE.startsWith('https://');

export const arloConfigured = Boolean(CLIENT_ID && HTTPS_SAFE);

export type ArloUser = { id: string; email: string; name: string; verified: boolean };
export type ArloResult = { ok: true; user: ArloUser | null; needsConfirmation: boolean } | { ok: false; error: string; status: number };

type Json = Record<string, unknown>;
const obj = (v: unknown): Json | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : null);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : typeof v === 'number' ? String(v) : '');

/** Decode a JWT payload without trusting it for anything but reading the user id the server just received over TLS. */
function jwtClaims(token: string): Json | null {
  const part = token.split('.')[1];
  if (!part) { return null; }
  try {
    const claims = obj(JSON.parse(Buffer.from(part, 'base64url').toString('utf8')));
    if (claims && typeof claims.exp === 'number' && claims.exp * 1000 <= Date.now()) { return null; }
    return claims;
  } catch { return null; }
}

function pickUser(body: Json, fallbackEmail: string): ArloUser | null {
  const data = obj(body.data) ?? body;
  const u = obj(data.user) ?? obj(body.user) ?? obj(data.account) ?? obj(data.profile);
  const token = str(data.access_token) || str(data.accessToken) || str(body.access_token) || str(body.accessToken) || str(data.token);
  const claims = token ? jwtClaims(token) : null;
  const id = str(u?.id) || str(u?.user_id) || str(u?.userId) || str(u?.sub) || str(claims?.sub) || str(claims?.user_id);
  if (!id) { return null; }
  const email = (str(u?.email) || str(claims?.email) || fallbackEmail).toLowerCase();
  const name = str(u?.name) || str(u?.full_name) || str(u?.fullName) || str(u?.display_name) || str(claims?.name) || email.split('@')[0];
  const verified = u?.email_verified !== false && u?.emailVerified !== false && claims?.email_verified !== false;
  return { id: `arlo:${id}`, email, name, verified };
}

function errorText(body: Json | null, status: number) {
  const e = obj(body?.error);
  const message = str(e?.message) || str(body?.message) || str(body?.error) || str(body?.error_description) || str(body?.detail);
  if (message) { return message; }
  if (status === 401 || status === 403) { return 'Wrong email or password.'; }
  if (status === 409) { return 'An account with this email already exists. Sign in instead.'; }
  if (status === 429) { return 'Too many attempts. Wait a minute and try again.'; }
  return 'The sign-in service could not complete this request.';
}

async function call(path: string, payload: Json): Promise<{ status: number; body: Json | null }> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, ...payload }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  let body: Json | null = null;
  try { body = obj(await res.json()); } catch { /* not JSON */ }
  return { status: res.status, body };
}

export async function arloLogin(email: string, password: string): Promise<ArloResult> {
  if (!arloConfigured) { return { ok: false, error: 'Sign-in is not set up yet (ARLO client ID missing).', status: 503 }; }
  try {
    const { status, body } = await call('/api/v1/auth/login', { email, password });
    if (status < 200 || status >= 300 || !body) { return { ok: false, error: errorText(body, status), status: status >= 500 ? 502 : 401 }; }
    const user = pickUser(body, email);
    if (!user) { return { ok: false, error: 'The sign-in service answered without a user id. Check the Arlo project settings.', status: 502 }; }
    return { ok: true, user, needsConfirmation: false };
  } catch {
    return { ok: false, error: 'Could not reach the sign-in service. Please try again.', status: 502 };
  }
}

export async function arloSignup(email: string, password: string, name: string): Promise<ArloResult> {
  if (!arloConfigured) { return { ok: false, error: 'Sign-up is not set up yet (ARLO client ID missing).', status: 503 }; }
  try {
    const { status, body } = await call('/api/v1/auth/signup', { email, password, name, full_name: name });
    if (status < 200 || status >= 300 || !body) { return { ok: false, error: errorText(body, status), status: status >= 500 ? 502 : 400 }; }
    const user = pickUser(body, email);
    const hasToken = Boolean(str((obj(body.data) ?? body).access_token) || str((obj(body.data) ?? body).accessToken));
    return { ok: true, user, needsConfirmation: !hasToken || !user?.verified };
  } catch {
    return { ok: false, error: 'Could not reach the sign-in service. Please try again.', status: 502 };
  }
}
