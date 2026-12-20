import { getCompetitions, refreshCompetitions } from '@/lib/competitionsEngine';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 30;

const refreshLimited = createRateLimiter(10);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = (searchParams.get('type') ?? 'all').toLowerCase();
  const q = (searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 120);

  try {
    const snap = await getCompetitions(false);
    const competitions = snap.competitions.filter((c) => {
      if (type !== 'all' && c.type !== type) { return false; }
      if (!q) { return true; }
      return `${c.title} ${c.org} ${c.type} ${c.prize} ${c.mode}`.toLowerCase().includes(q);
    });
    return json({
      success: true,
      competitions,
      meta: {
        total: snap.competitions.length,
        lastFetchedAt: snap.lastFetchedAt,
        nextRefreshAt: snap.nextRefreshAt,
        sources: snap.sources,
      },
    });
  } catch {
    return fail('Could not load live competitions right now.', 502);
  }
}

export async function POST(request: Request) {
  if (refreshLimited(request)) { return fail('Too many refreshes. Wait a minute.', 429); }
  try {
    const snap = await refreshCompetitions();
    return json({
      success: true,
      competitions: snap.competitions,
      meta: {
        total: snap.competitions.length,
        lastFetchedAt: snap.lastFetchedAt,
        nextRefreshAt: snap.nextRefreshAt,
        sources: snap.sources,
      },
    });
  } catch {
    return fail('Live refresh failed. Try again shortly.', 502);
  }
}
