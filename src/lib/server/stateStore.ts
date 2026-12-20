import { canRead, canWrite, SHARED_KEYS } from '@/lib/roles';
import { publish } from './bus';
import { query } from './db';
import { type Caller, callerId } from './session';

export const MAX_DOC_BYTES = 512 * 1024;
export const MAX_GUEST_DOC_BYTES = 64 * 1024;

let lastGuestPrune = 0;
function pruneStaleGuestState() {
  const now = Date.now();
  if (now - lastGuestPrune < 3_600_000) { return; }
  lastGuestPrune = now;
  void query(`DELETE FROM app_state WHERE scope LIKE 'guest:%' AND updated_at < now() - interval '7 days'`).catch(() => undefined);
}

/** Where a key lives for this caller. Guests keep everything, shared keys included, in a private sandbox. */
export function scopeFor(caller: Caller, key: string) {
  if (caller.kind === 'guest') { return { scope: `guest:${caller.id}`, read: true, write: true }; }
  const { uid, role } = caller.session;
  if (SHARED_KEYS[key]) { return { scope: 'shared', read: canRead(key, role), write: canWrite(key, role) }; }
  return { scope: `user:${uid}`, read: true, write: true };
}

/** The scopes a caller's live stream should receive, and a filter for shared keys. */
export function streamFilter(caller: Caller) {
  if (caller.kind === 'guest') {
    const scope = `guest:${caller.id}`;
    return (c: { scope: string }) => c.scope === scope;
  }
  const mine = `user:${caller.session.uid}`;
  const role = caller.session.role;
  return (c: { scope: string; key: string }) =>
    c.scope === mine || (c.scope === 'shared' && canRead(c.key, role)) || (c.scope === 'admin' && role === 'admin');
}

export type Doc = { value: unknown; version: number };

export async function readDocs(caller: Caller, keys: string[]): Promise<Record<string, Doc | null>> {
  const out: Record<string, Doc | null> = {};
  const wanted = keys.map((k) => ({ k, ...scopeFor(caller, k) })).filter((x) => x.read);
  for (const k of keys) { out[k] = null; }
  if (!wanted.length) { return out; }
  const rows = await query<{ scope: string; key: string; value: unknown; version: string }>(
    `SELECT scope, key, value, version FROM app_state
      WHERE (scope, key) IN (SELECT * FROM unnest($1::text[], $2::text[]))`,
    [wanted.map((w) => w.scope), wanted.map((w) => w.k)],
  );
  for (const r of rows) {
    if (wanted.some((w) => w.k === r.key && w.scope === r.scope)) { out[r.key] = { value: r.value, version: Number(r.version) }; }
  }
  return out;
}

export type WriteResult = { ok: true; version: number } | { ok: false; status: 403 | 409 | 413; current?: Doc | null; error: string };

/**
 * Save a document if the caller's base version is still current (0 means "I think it doesn't exist").
 * On a version clash the current copy is returned so the client can re-apply its edit on top.
 */
export async function writeDoc(caller: Caller, key: string, value: unknown, baseVersion: number): Promise<WriteResult> {
  const { scope, write } = scopeFor(caller, key);
  if (!write) { return { ok: false, status: 403, error: 'Your role cannot change this data.' }; }
  const json = JSON.stringify(value);
  const limit = caller.kind === 'guest' ? MAX_GUEST_DOC_BYTES : MAX_DOC_BYTES;
  if (Buffer.byteLength(json) > limit) { return { ok: false, status: 413, error: 'This data is too large to save.' }; }
  if (caller.kind === 'guest') { pruneStaleGuestState(); }
  const by = callerId(caller);
  const rows = await query<{ version: string }>(
    `INSERT INTO app_state (scope, key, value, version, updated_by, updated_at)
     VALUES ($1, $2, $3::jsonb, 1, $4, now())
     ON CONFLICT (scope, key) DO UPDATE
        SET value = EXCLUDED.value, version = app_state.version + 1, updated_by = EXCLUDED.updated_by, updated_at = now()
      WHERE app_state.version = $5::bigint
     RETURNING version`,
    [scope, key, json, by, baseVersion],
  );
  if (!rows.length) {
    const current = (await readDocs(caller, [key]))[key];
    return { ok: false, status: 409, current, error: 'Someone else changed this first.' };
  }
  const version = Number(rows[0].version);
  publish({ scope, key, version, value, by });
  if (scope === 'shared' && caller.kind === 'user') {
    void query(`INSERT INTO audit_log (actor, action, target) VALUES ($1, 'DATA_UPDATED', $2)`, [caller.session.email, key])
      .then(() => publish({ scope: 'admin', key: 'table:audit_log', version: Date.now() }))
      .catch(() => undefined);
  }
  return { ok: true, version };
}
