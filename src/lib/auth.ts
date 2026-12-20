'use client';

import { useSyncExternalStore } from 'react';
import { clearSyncCache, resetSync } from './sync';
import type { Role } from './roles';
export { ROLES_LIST, type Role } from './roles';

/**
 * Sign-in through Arlo Auth, handled by this app's server (/api/auth/*). The browser only ever
 * holds an HttpOnly session cookie; passwords go to the server, which checks them with Arlo.
 */
export type Profile = { id: string; email: string; fullName: string; role: Role; requestedRole?: Role | null };
type AuthResult = { ok: true; profile: Profile } | { ok: false; error: string };
type SessionState = { status: 'loading' | 'ready'; profile: Profile | null; error: string };

const unavailable = 'Sign-in is unavailable. Contact your Syllabus administrator.';
const unreachable = 'Could not reach the sign-in service. Please try again.';

let state: SessionState = { status: 'loading', profile: null, error: '' };
const listeners = new Set<() => void>();
let inflight: Promise<void> | null = null;

function setState(next: SessionState) {
  state = next;
  listeners.forEach((l) => l());
}

async function post(path: string, body: unknown): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const res = await fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

/** Re-read the session from the server and update every useSession() caller. */
export function refreshSession(): Promise<void> {
  inflight ??= (async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store', credentials: 'same-origin' });
      const data = (await res.json()) as { configured?: { db: boolean; auth: boolean }; profile: Profile | null; error?: string };
      const configured = data.configured?.db && data.configured?.auth;
      setState({ status: 'ready', profile: data.profile, error: data.error ?? (configured || data.profile ? '' : unavailable) });
    } catch {
      setState({ status: 'ready', profile: null, error: unreachable });
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  try {
    const r = await post('/api/auth/login', { email, password });
    if (r.status === 503) { return { ok: false, error: unavailable }; }
    if (!r.ok) { return { ok: false, error: (r.data.error as string) || 'Could not sign in.' }; }
    const profile = r.data.profile as Profile;
    resetSync();
    setState({ status: 'ready', profile, error: '' });
    return { ok: true, profile };
  } catch {
    return { ok: false, error: unreachable };
  }
}

export async function signUp(fullName: string, email: string, password: string, requestedRole: Role):
  Promise<{ ok: true; needsConfirmation: boolean } | { ok: false; error: string }> {
  try {
    const r = await post('/api/auth/signup', { fullName, email, password, requestedRole });
    if (r.status === 503) { return { ok: false, error: unavailable }; }
    if (!r.ok) { return { ok: false, error: (r.data.error as string) || 'Could not create your account.' }; }
    if (!r.data.needsConfirmation && r.data.profile) {
      resetSync();
      setState({ status: 'ready', profile: r.data.profile as Profile, error: '' });
    }
    return { ok: true, needsConfirmation: Boolean(r.data.needsConfirmation) };
  } catch {
    return { ok: false, error: unreachable };
  }
}

export async function resendConfirmation(email: string): Promise<{ ok: boolean; error?: string }> {
  void email;
  return { ok: false, error: 'Resending the confirmation email is not available yet. Check your inbox and spam folder.' };
}

export async function socialSignIn(provider: 'google' | 'github'): Promise<{ ok: boolean; error?: string }> {
  void provider;
  return { ok: false, error: 'Google and GitHub sign-in are not connected yet. Use your email and password.' };
}

export async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  clearSyncCache();
  resetSync();
  setState({ status: 'ready', profile: null, error: '' });
}

export function useSession(): SessionState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      if (state.status === 'loading') { void refreshSession(); }
      return () => { listeners.delete(l); };
    },
    () => state,
    () => state,
  );
}
