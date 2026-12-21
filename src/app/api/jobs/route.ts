import { after, NextResponse } from 'next/server';
import { getJobCache, isStale, refreshCacheNow } from '@/lib/jobEngine/cache';

export const dynamic = 'force-dynamic';
export const maxDuration = 90;

function positiveInteger(raw: string | null, fallback: number, max: number) {
  if (!raw || !/^\d+$/.test(raw)) { return fallback; }
  const value = Number(raw);
  return Number.isSafeInteger(value) ? Math.min(Math.max(value, 1), max) : fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 150);
    const sector = searchParams.get('sector') ?? 'all';
    const type = (searchParams.get('type') ?? 'all').toLowerCase();
    const sort = searchParams.get('sort') ?? 'new';
    const page = positiveInteger(searchParams.get('page'), 1, 1_000_000);
    const ids = new Set(searchParams.getAll('id').slice(0, 150));
    const limit = positiveInteger(searchParams.get('limit'), 20, 100);
    let cache = await getJobCache();
    if (!cache) { cache = await refreshCacheNow(null); }
    else if (isStale(cache)) {
      const cached = cache;
      after(async () => {
        try { await refreshCacheNow(cached); } catch (error) { console.warn('[JobEngine] Refresh failed:', error); }
      });
    }
    if (!cache) { return NextResponse.json({ success: false, error: 'The job feed is refreshing. Try again shortly.' }, { status: 503 }); }
    const list = cache.jobs.filter((job) => {
      if (ids.size && !ids.has(job.id)) { return false; }
      if (sector === 'startup' && job.source !== 'startup-map') { return false; }
      if (sector === 'govt' && !(job.isGovt || job.source === 'freejobalert')) { return false; }
      if (sector === 'tech' && !['greenhouse', 'arbeitnow', 'startup-map'].includes(job.source)) { return false; }
      if (sector === 'remote' && !(['himalayas', 'remoteok'].includes(job.source) || job.location.toLowerCase().includes('remote'))) { return false; }
      if (type !== 'all' && !job.type.toLowerCase().includes(type)) { return false; }
      return !q || (job.title + ' ' + job.company + ' ' + job.location + ' ' + job.skills.join(' ') + ' ' + job.category + ' ' + job.about).toLowerCase().includes(q);
    });
    if (sort === 'az') { list.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id)); }
    const offset = (page - 1) * limit;
    return NextResponse.json({
      success: true, jobs: list.slice(offset, offset + limit),
      pagination: { page, limit, totalJobs: list.length, totalPages: Math.ceil(list.length / limit) },
      meta: { totalInEngine: cache.totalJobs, lastFetchedAt: cache.lastFetchedAt, nextRefreshAt: cache.nextRefreshAt, stale: isStale(cache), sources: cache.sources },
    });
  } catch (error) {
    console.error('[JobEngine] Could not load jobs:', error);
    return NextResponse.json({ success: false, error: 'The external job feed is temporarily unavailable.' }, { status: 503 });
  }
}
