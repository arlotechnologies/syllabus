import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { Role } from '@/lib/roles';

/**
 * Signed cookie sessions. After Arlo confirms a sign-in, the server issues its own HMAC-signed
 * session cookie, so later requests never trust anything the browser could forge.
 * Visitors who are not signed in get a signed guest id, which keeps their demo data private.
 */
export type Session = { uid: string; email: string; name: string; role: Role; exp: number };

export const SESSION_COOKIE = 'syl_session';
const GUEST_COOKIE = 'syl_guest';
const SESSION_DAYS = 7;

function secret(): Buffer {
  const g = globalThis as unknown as { __sylSecret?: Buffer };
  if (g.__sylSecret) { return g.__sylSecret; }
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) { return (g.__sylSecret = Buffer.from(configured)); }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET (32+ characters) must be set in production.');
  }
  // Development fallback: stable across restarts when a database URL exists, random otherwise.
  if (!configured) { console.warn('[session] SESSION_SECRET is not set; using a derived development secret.'); }
  const seed = process.env.DATABASE_URL ? `syllabus-session:${process.env.DATABASE_URL}` : randomBytes(32).toString('hex');
  return (g.__sylSecret = createHash('sha256').update(seed).digest());
}

const b64 = (s: string | Buffer) => Buffer.from(s).toString('base64url');
const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

function seal(data: unknown) {
  const payload = b64(JSON.stringify(data));
  return `${payload}.${sign(payload)}`;
}

function unseal<T>(token: string | undefined): T | null {
  if (!token) { return null; }
  const [payload, sig] = token.split('.');
  if (!payload || !sig) { return null; }
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) { return null; }
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T; } catch { return null; }
}

const cookieOptions = (maxAge: number) => ({
  httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge,
});

export function verifySessionToken(token: string | undefined): Session | null {
  const s = unseal<Session>(token);
  return s && s.exp > Date.now() ? s : null;
}

export async function getSession(): Promise<Session | null> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function setSession(s: Omit<Session, 'exp'>) {
  const exp = Date.now() + SESSION_DAYS * 86_400_000;
  (await cookies()).set(SESSION_COOKIE, seal({ ...s, exp }), cookieOptions(SESSION_DAYS * 86_400));
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The visitor's guest id, issuing one when `create` is set (only allowed in route handlers). */
export async function guestId(create = false): Promise<string | null> {
  const jar = await cookies();
  const existing = unseal<{ g: string }>(jar.get(GUEST_COOKIE)?.value);
  if (existing?.g) { return existing.g; }
  if (!create) { return null; }
  const g = randomUUID();
  jar.set(GUEST_COOKIE, seal({ g }), cookieOptions(365 * 86_400));
  return g;
}

/** Who is calling: a signed-in user, or a guest with their own private demo space. */
export type Caller = { kind: 'user'; session: Session } | { kind: 'guest'; id: string };

export async function getCaller(): Promise<Caller> {
  const session = await getSession();
  if (session) { return { kind: 'user', session }; }
  return { kind: 'guest', id: (await guestId(true)) as string };
}

export const callerId = (c: Caller) => (c.kind === 'user' ? c.session.uid : `guest:${c.id}`);
