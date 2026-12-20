'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

/**
 * Synced page documents.
 *
 * - Edits apply on screen immediately and are cached in this browser, then saved to Neon in the background.
 * - Other tabs, devices and users see changes within moments through one server-sent event stream.
 * - If two people edit the same document, the later save is re-applied on top of the newer copy instead of overwriting it.
 * - With no database configured (the API answers 503) everything keeps working from browser storage.
 */

type Updater<T> = T | ((prev: T) => T);
type Snap = { value: unknown; ready: boolean };
type Entry = {
  key: string;
  initial: unknown;
  value: unknown;
  version: number;
  loaded: boolean;
  queue: Updater<unknown>[];
  inflight: boolean;
  retries: number;
  timer?: ReturnType<typeof setTimeout>;
  listeners: Set<() => void>;
  snap: Snap;
};

export type SyncStatus = 'local' | 'connecting' | 'live' | 'saving' | 'offline';
type Mode = 'unknown' | 'db' | 'local';

const entries = new Map<string, Entry>();
const statusListeners = new Set<() => void>();
const tableListeners = new Map<string, Set<() => void>>();
let mode: Mode = 'unknown';
let online = true;
let streamOpen = false;
let stream: EventSource | null = null;
let fetchQueue = new Set<string>();
let fetchTimer: ReturnType<typeof setTimeout> | undefined;
let lastError = '';
let status: { state: SyncStatus; error: string } = { state: 'connecting', error: '' };

const isBrowser = typeof window !== 'undefined';
const apply = (u: Updater<unknown>, prev: unknown) => (typeof u === 'function' ? (u as (p: unknown) => unknown)(prev) : u);

function cacheRead(key: string): unknown {
  try { const raw = localStorage.getItem(key); return raw === null ? undefined : JSON.parse(raw); } catch { return undefined; }
}
function cacheWrite(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or unavailable */ }
}

function refreshStatus() {
  const saving = [...entries.values()].some((e) => e.inflight || e.queue.length > 0);
  const state: SyncStatus = mode === 'local' ? 'local' : !online ? 'offline' : mode === 'unknown' || !streamOpen ? 'connecting' : saving ? 'saving' : 'live';
  if (state !== status.state || lastError !== status.error) {
    status = { state, error: lastError };
    statusListeners.forEach((l) => l());
  }
}

function notify(e: Entry) {
  e.snap = { value: e.value === undefined ? e.initial : e.value, ready: true };
  e.listeners.forEach((l) => l());
  refreshStatus();
}

function entryFor(key: string, initial: unknown): Entry {
  let e = entries.get(key);
  if (!e) {
    const cached = isBrowser ? cacheRead(key) : undefined;
    e = { key, initial, value: cached, version: 0, loaded: false, queue: [], inflight: false, retries: 0, listeners: new Set(), snap: { value: cached ?? initial, ready: isBrowser } };
    entries.set(key, e);
    if (isBrowser) { requestFetch(key); }
  }
  return e;
}

/* ───────── loading ───────── */

function requestFetch(key: string) {
  fetchQueue.add(key);
  clearTimeout(fetchTimer);
  fetchTimer = setTimeout(() => {
    const keys = [...fetchQueue];
    fetchQueue = new Set();
    for (let i = 0; i < keys.length; i += 50) { void load(keys.slice(i, i + 50)); }
  }, 10);
}

let dbProbe: Promise<boolean> | null = null;
/** Whether the server has a database. Asked once through the session endpoint, which always answers 200, so a missing database never shows up as a failed request. */
export function dbAvailable(): Promise<boolean> {
  dbProbe ??= fetch('/api/auth/session', { cache: 'no-store', credentials: 'same-origin' })
    .then((r) => r.json() as Promise<{ configured?: { db?: boolean } }>)
    .then((d) => d?.configured?.db !== false)
    .catch(() => true);
  return dbProbe;
}

async function load(keys: string[]) {
  if (!(await dbAvailable())) { goLocal(); return; }
  let res: Response;
  try {
    res = await fetch(`/api/state?keys=${encodeURIComponent(keys.join(','))}`, { cache: 'no-store', credentials: 'same-origin' });
  } catch {
    online = false; refreshStatus();
    setTimeout(() => keys.forEach(requestFetch), 4000);
    return;
  }
  online = true;
  if (res.status === 503) { goLocal(); return; }
  if (!res.ok) { lastError = 'Could not load saved data.'; refreshStatus(); return; }
  mode = 'db';
  const { values, caller } = (await res.json()) as { values: Record<string, { value: unknown; version: number } | null>; caller: 'guest' | 'user' };
  for (const key of keys) {
    const e = entries.get(key);
    if (!e) { continue; }
    const doc = values[key];
    const wasLoaded = e.loaded;
    e.loaded = true;
    if (doc && doc.version > e.version) {
      e.version = doc.version;
      // Re-apply edits made while the server copy was on its way.
      e.value = e.queue.reduce((v, u) => apply(u, v), doc.value);
      cacheWrite(key, e.value);
    } else if (!doc && !wasLoaded && caller === 'guest' && e.value !== undefined && e.queue.length === 0) {
      // A visitor's data from before the database existed: upload it once into their own sandbox.
      e.queue.push(e.value);
    }
    notify(e);
    if (e.queue.length) { scheduleFlush(e, 0); }
  }
  openStream();
}

function goLocal() {
  mode = 'local';
  for (const e of entries.values()) { e.loaded = true; e.queue = []; notify(e); }
  refreshStatus();
}

/* ───────── saving ───────── */

function scheduleFlush(e: Entry, delay = 150) {
  clearTimeout(e.timer);
  e.timer = setTimeout(() => void flush(e), delay);
}

async function flush(e: Entry) {
  if (mode !== 'db' || e.inflight || !e.loaded || e.queue.length === 0) { return; }
  e.inflight = true;
  refreshStatus();
  const sent = e.queue.length;
  const value = e.value === undefined ? e.initial : e.value;
  let res: Response;
  try {
    res = await fetch('/api/state', {
      method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: e.key, value, baseVersion: e.version }),
    });
  } catch {
    e.inflight = false; online = false; refreshStatus();
    scheduleFlush(e, 3000);
    return;
  }
  online = true;
  e.inflight = false;
  if (res.ok) {
    e.version = ((await res.json()) as { version: number }).version;
    e.queue.splice(0, sent);
    e.retries = 0;
    lastError = '';
  } else if (res.status === 409 && e.retries < 5) {
    const { current } = (await res.json()) as { current: { value: unknown; version: number } | null };
    e.retries += 1;
    e.version = current?.version ?? 0;
    e.value = e.queue.reduce((v, u) => apply(u, v), current ? current.value : e.initial);
    cacheWrite(e.key, e.value);
    notify(e);
  } else if (res.status === 503) {
    goLocal();
    return;
  } else {
    // 403 / 413 / repeated clashes: drop the edit and show the server copy again.
    lastError = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? 'Could not save your change.';
    e.queue = [];
    e.retries = 0;
    e.version = 0;
    e.loaded = false;
    requestFetch(e.key);
  }
  refreshStatus();
  if (e.queue.length) { scheduleFlush(e, 0); }
}

export function setDoc<T>(key: string, initial: T, next: Updater<T>) {
  const e = entryFor(key, initial);
  const prev = e.value === undefined ? e.initial : e.value;
  e.value = apply(next as Updater<unknown>, prev);
  cacheWrite(key, e.value);
  if (mode !== 'local') { e.queue.push(next as Updater<unknown>); }
  notify(e);
  if (mode === 'db') { scheduleFlush(e); }
}

/* ───────── live stream ───────── */

function openStream() {
  if (stream || mode !== 'db' || !isBrowser || typeof EventSource === 'undefined') { return; }
  stream = new EventSource('/api/state/stream');
  stream.onopen = () => {
    const reconnect = !streamOpen && entries.size > 0;
    streamOpen = true; online = true; refreshStatus();
    // After a drop, re-read everything in case changes were missed.
    if (reconnect) { entries.forEach((e) => { if (!e.inflight && !e.queue.length) { requestFetch(e.key); } }); }
  };
  stream.onerror = () => { streamOpen = false; refreshStatus(); };
  stream.onmessage = (msg) => {
    let change: { key: string; version: number; value?: unknown };
    try { change = JSON.parse(msg.data as string); } catch { return; }
    if (change.key.startsWith('table:')) {
      tableListeners.get(change.key.slice(6))?.forEach((l) => l());
      return;
    }
    const e = entries.get(change.key);
    if (!e || change.version <= e.version) { return; }
    if (e.inflight || e.queue.length) { return; } // our save will meet the new version and re-apply on top
    if (change.value === undefined) { requestFetch(e.key); return; }
    e.version = change.version;
    e.value = change.value;
    cacheWrite(e.key, e.value);
    notify(e);
  };
}

/* ───────── hooks ───────── */

/**
 * Like useState, but saved to the database and kept in sync everywhere.
 * Returns [value, setValue, ready] where ready is false only during server rendering.
 */
export function useSynced<T>(key: string, initial: T): [T, (next: Updater<T>) => void, boolean] {
  const [first] = useState(initial);
  const subscribe = useCallback((l: () => void) => {
    const e = entryFor(key, first);
    e.listeners.add(l);
    return () => { e.listeners.delete(l); };
  }, [key, first]);
  const getSnapshot = useCallback(() => entryFor(key, first).snap, [key, first]);
  const serverSnap = useState<Snap>(() => ({ value: first, ready: false }))[0];
  const snap = useSyncExternalStore(subscribe, getSnapshot, () => serverSnap);
  const set = useCallback((next: Updater<T>) => setDoc(key, first, next), [key, first]);
  return [snap.value as T, set, snap.ready];
}

/** Overall sync state for an indicator. */
export function useSyncStatus() {
  return useSyncExternalStore(
    (l) => { statusListeners.add(l); return () => { statusListeners.delete(l); }; },
    () => status,
    () => status,
  );
}

/** Re-run something when the server reports a change to one of the caller's tables (e.g. applications). */
export function onTableChange(table: string, fn: () => void) {
  if (!tableListeners.has(table)) { tableListeners.set(table, new Set()); }
  tableListeners.get(table)?.add(fn);
  openStream();
  return () => { tableListeners.get(table)?.delete(fn); };
}

/**
 * Call after signing in or out. Drops this browser's cached copies so one account's data never
 * shows in, or gets uploaded to, another account; documents then reload for the new account.
 */
export function resetSync() {
  stream?.close();
  stream = null;
  streamOpen = false;
  mode = 'unknown';
  for (const e of entries.values()) {
    clearTimeout(e.timer);
    e.version = 0; e.loaded = false; e.queue = []; e.inflight = false; e.value = undefined;
    try { localStorage.removeItem(e.key); } catch { /* storage unavailable */ }
    notify(e);
    requestFetch(e.key);
  }
  refreshStatus();
}

/** Remove every cached page document from this browser (used on sign-out, including pages not open now). */
export function clearSyncCache() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('syllabus-') || k.startsWith('syllabus_')).forEach((k) => localStorage.removeItem(k));
  } catch { /* storage unavailable */ }
}
