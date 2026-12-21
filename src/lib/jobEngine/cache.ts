import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { dbReady, query } from '@/lib/server/db';
import { aggregateAllJobs, normalizeJobs } from './aggregator';
import type { JobCache } from './types';

/**
 * The aggregated job feed. With a database it lives in the single-row `job_feed` table, so every
 * server instance shares one copy and only one of them refreshes it at a time (a two-minute lock).
 * Without one, development falls back to a JSON file.
 */
const file = path.join(process.cwd(), 'data', 'jobs-cache.json');
let current: JobCache | null = null;
let activeRefresh: Promise<JobCache | null> | null = null;
let retryAfter = 0;

function readCache(value: unknown): JobCache | null {
  const cache = value as JobCache | null;
  if (!cache || !Array.isArray(cache.jobs) || !Array.isArray(cache.sources)) { return null; }
  const jobs = normalizeJobs(cache.jobs);
  return { ...cache, jobs, totalJobs: jobs.length };
}

export async function getJobCache(): Promise<JobCache | null> {
  if (current && !isStale(current)) { return current; }
  if (await dbReady()) {
    try {
      const [row] = await query<{ data: unknown }>('SELECT data FROM job_feed WHERE id');
      if (row?.data) { current = readCache(row.data); return current; }
    } catch (error) {
      console.warn('[JobEngine] Shared cache is unavailable:', error instanceof Error ? error.message : error);
    }
  }
  if (current) { return current; }
  try {
    current = readCache(JSON.parse(await readFile(file, 'utf-8')));
    return current;
  } catch {
    return null;
  }
}

export function isStale(cache: JobCache) {
  const next = Date.parse(cache.nextRefreshAt);
  return !Number.isFinite(next) || next <= Date.now() || !cache.sources.some(source => source.source === 'startup-map');
}

export async function refreshCacheNow(previous?: JobCache | null, force = false): Promise<JobCache | null> {
  if (activeRefresh) { return activeRefresh; }
  if (!force && Date.now() < retryAfter) { return previous ?? current; }
  activeRefresh = (async () => {
    retryAfter = Date.now() + 60_000;
    const cached = previous === undefined ? await getJobCache() : previous;
    const shared = await dbReady();
    if (shared) {
      // Claim the refresh; another instance holding the lock means it is already refreshing.
      const claim = await query(`UPDATE job_feed SET locked_until = now() + interval '2 minutes' WHERE id AND locked_until < now() RETURNING id`);
      if (claim.length === 0) { return cached; }
    }
    try {
      const result = await aggregateAllJobs(cached);
      if (shared) {
        await query('UPDATE job_feed SET data = $1::jsonb, updated_at = now() WHERE id', [JSON.stringify(result)]);
      } else if (process.env.NODE_ENV !== 'production') {
        await mkdir(path.dirname(file), { recursive: true });
        const temporaryFile = file + '.' + process.pid + '.tmp';
        await writeFile(temporaryFile, JSON.stringify(result));
        await rename(temporaryFile, file);
      }
      current = result;
      return result;
    } finally {
      if (shared) { await query(`UPDATE job_feed SET locked_until = 'epoch' WHERE id`).catch(() => undefined); }
    }
  })();
  try { return await activeRefresh; } finally { activeRefresh = null; }
}
