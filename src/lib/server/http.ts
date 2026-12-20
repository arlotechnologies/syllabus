import { NextResponse } from 'next/server';
import { dbReady } from './db';
import { clearSession, getCaller, getSession, setSession, type Caller, type Session } from './session';
import { findUser, toSession } from './users';

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
export const fail = (error: string, status: number) => json({ error }, status);

/** 503 that tells the browser to keep using its local copy. */
export const offline = () => json({ mode: 'local', error: 'The database is not configured.' }, 503);

/**
 * The caller, with a signed-in user's role re-read from the database on every request, so a role
 * change or account removal takes effect immediately rather than when the session cookie expires.
 */
export async function currentCaller(): Promise<Caller> {
  const caller = await getCaller();
  if (caller.kind === 'guest') { return caller; }
  const row = await findUser(caller.session.uid);
  if (!row) { await clearSession(); return getCaller(); }
  if (row.role !== caller.session.role || row.email !== caller.session.email) {
    const fresh = toSession(row);
    await setSession(fresh);
    return { kind: 'user', session: { ...caller.session, ...fresh } };
  }
  return caller;
}

/** Run a handler only when the database is ready, with the resolved caller. */
export async function withDb(handler: (caller: Caller) => Promise<Response>): Promise<Response> {
  if (!(await dbReady())) { return offline(); }
  try {
    return await handler(await currentCaller());
  } catch (error) {
    console.error('[api]', error);
    return fail('Something went wrong on the server. Try again.', 500);
  }
}

/** Same as withDb but only for signed-in users. */
export function withUser(handler: (caller: Extract<Caller, { kind: 'user' }>) => Promise<Response>) {
  return withDb(async (caller) => (caller.kind === 'user' ? handler(caller) : fail('Sign in to do this.', 401)));
}

/** Verify an authenticated session cookie (and re-check DB existence when DB is configured). */
export async function requireSession(): Promise<Session | null> {
  const session = await getSession();
  if (!session) { return null; }
  if (await dbReady()) {
    const row = await findUser(session.uid);
    if (!row) { await clearSession(); return null; }
  }
  return session;
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try { return (await request.json()) as T; } catch { return null; }
}
