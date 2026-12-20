import { EventEmitter } from 'node:events';
import { dbConfigured, query } from './db';

/**
 * Change feed for live sync. Writes through this server are published instantly; a light poller
 * picks up writes made by other server instances (e.g. several serverless copies) every 2 seconds.
 */
export type Change = { scope: string; key: string; version: number; value?: unknown; by?: string };

type BusState = { emitter: EventEmitter; listeners: number; timer?: ReturnType<typeof setInterval>; since?: string; seen: Map<string, number> };
const g = globalThis as unknown as { __sylBus?: BusState };
const state: BusState = (g.__sylBus ??= { emitter: new EventEmitter(), listeners: 0, seen: new Map() });
state.emitter.setMaxListeners(0);

const id = (c: { scope: string; key: string }) => `${c.scope}\u0000${c.key}`;

export function publish(change: Change) {
  const known = state.seen.get(id(change)) ?? 0;
  if (change.version <= known && !change.key.startsWith('table:')) { return; }
  state.seen.set(id(change), change.version);
  if (state.seen.size > 5000) { state.seen.clear(); }
  state.emitter.emit('change', change);
}

async function poll() {
  try {
    if (!state.since) {
      state.since = (await query<{ now: string }>('SELECT now()::text AS now'))[0].now;
      return;
    }
    const rows = await query<{ scope: string; key: string; version: string; value: unknown; updated_by: string | null; at: string }>(
      `SELECT scope, key, version, value, updated_by, updated_at::text AS at
         FROM app_state WHERE updated_at > $1::timestamptz ORDER BY updated_at LIMIT 200`,
      [state.since],
    );
    for (const r of rows) {
      publish({ scope: r.scope, key: r.key, version: Number(r.version), value: r.value, by: r.updated_by ?? undefined });
      state.since = r.at;
    }
  } catch (error) {
    console.warn('[sync] Poll failed:', error instanceof Error ? error.message : error);
  }
}

/** Listen for changes. Returns an unsubscribe function. */
export function subscribe(fn: (c: Change) => void): () => void {
  state.emitter.on('change', fn);
  state.listeners += 1;
  if (dbConfigured && !state.timer) {
    void poll();
    state.timer = setInterval(() => void poll(), 2000);
  }
  return () => {
    state.emitter.off('change', fn);
    state.listeners -= 1;
    if (state.listeners <= 0 && state.timer) {
      clearInterval(state.timer);
      state.timer = undefined;
      state.since = undefined;
      state.listeners = 0;
    }
  };
}
