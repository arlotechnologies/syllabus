import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { refreshCacheNow } from '@/lib/jobEngine/cache';

export const dynamic = 'force-dynamic';
export const maxDuration = 90;

function authorized(request: Request): boolean {
  const secrets = [process.env.CRON_SECRET, process.env.JOB_REFRESH_SECRET].filter((s): s is string => Boolean(s));
  if (!secrets.length) { return false; }
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  return secrets.some((secret) => {
    const expected = Buffer.from(`Bearer ${secret}`);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
}

async function handle(request: Request) {
  if (!process.env.CRON_SECRET && !process.env.JOB_REFRESH_SECRET) {
    return NextResponse.json({ error: 'Refresh is unavailable.' }, { status: 404 });
  }
  if (!authorized(request)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  try {
    const cache = await refreshCacheNow(undefined, true);
    return NextResponse.json({ success: Boolean(cache), lastFetchedAt: cache?.lastFetchedAt }, { status: cache ? 200 : 503 });
  } catch (error) {
    console.error('[JobEngine] Scheduled refresh failed:', error);
    return NextResponse.json({ error: 'The job feed could not be refreshed.' }, { status: 503 });
  }
}

export function GET(request: Request) { return handle(request); }
export function POST(request: Request) { return handle(request); }
