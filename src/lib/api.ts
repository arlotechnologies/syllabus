'use client';
import { dbAvailable } from './sync';

/**
 * Browser client for the app's own database API. Every call resolves to { data, error } so pages
 * can handle failures the same way they did with Supabase.
 */
export type ApiError = { message: string; status: number };
export type ApiResult<T> = { data: T | null; error: ApiError | null };

async function call<T>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  if (!(await dbAvailable())) { return { data: null, error: { message: 'The database is not configured.', status: 503 } }; }
  try {
    const res = await fetch(path, {
      method, credentials: 'same-origin', cache: 'no-store',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as { data?: T; error?: string };
    if (!res.ok) { return { data: null, error: { message: json.error ?? `Request failed (${res.status}).`, status: res.status } }; }
    return { data: (json.data ?? json) as T, error: null };
  } catch {
    return { data: null, error: { message: 'Could not reach the server.', status: 0 } };
  }
}

export type ApplicationRow = { job_id: string; stage: string; source: string; job_details: unknown; applied_at: string; updated_at: string };
export type SavedJobRow = { job_id: string; job_details: unknown; saved_at: string };
export type NotificationRow = { id: string; type: string; title: string; sub: string; read: boolean; created_at: string };
export type ProfileRow = { id: string; email: string; full_name: string; role: string; requested_role: string | null; phone: string | null; college: string | null; roll_number: string | null; cgpa: string | number | null; created_at: string };
export type UserRow = { id: string; email: string; full_name: string; role: string; requested_role: string | null; created_at: string };
export type AuditRow = { id: string; at: string; actor: string; action: string; target: string; severity: 'low' | 'medium' | 'high' };

const q = (v: string) => encodeURIComponent(v);

export const api = {
  applications: {
    list: () => call<ApplicationRow[]>('GET', '/api/applications'),
    add: (row: { job_id: string; stage: string; source: string; job_details: unknown }) => call<{ created: boolean }>('POST', '/api/applications', row),
    update: (job_id: string, patch: { stage?: string; job_details?: unknown }) => call<{ ok: true }>('PATCH', '/api/applications', { job_id, ...patch }),
    remove: (job_id: string) => call<{ ok: true }>('DELETE', `/api/applications?job_id=${q(job_id)}`),
  },
  savedJobs: {
    list: () => call<SavedJobRow[]>('GET', '/api/saved-jobs'),
    add: (job_id: string, job_details: unknown) => call<{ ok: true }>('POST', '/api/saved-jobs', { job_id, job_details }),
    remove: (job_id: string) => call<{ ok: true }>('DELETE', `/api/saved-jobs?job_id=${q(job_id)}`),
  },
  notifications: {
    list: () => call<NotificationRow[]>('GET', '/api/notifications'),
    markRead: (id: string) => call<{ ok: true }>('PATCH', '/api/notifications', { id }),
    markAllRead: () => call<{ ok: true }>('PATCH', '/api/notifications', { all: true }),
  },
  profile: {
    get: () => call<ProfileRow | null>('GET', '/api/profile'),
    update: (patch: { full_name?: string; phone?: string | null; college?: string | null; roll_number?: string | null; cgpa?: number | null }) =>
      call<ProfileRow | null>('PATCH', '/api/profile', patch),
  },
  admin: {
    users: () => call<UserRow[]>('GET', '/api/admin/users'),
    updateUser: (id: string, patch: { role?: string; requested_role?: string | null }) => call<{ ok: true }>('PATCH', '/api/admin/users', { id, ...patch }),
    audit: () => call<AuditRow[]>('GET', '/api/admin/audit'),
  },
};
