import { createRateLimiter } from '@/lib/server/ai';
import { getEventBySlug, getLeaderboard, submitLeaderboardScore, toggleLeaderboardState } from '@/lib/server/eventsStore';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(30);

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const ev = getEventBySlug(slug);
  if (!ev) { return fail('Event not found.', 404); }
  const lb = getLeaderboard(ev.slug);
  return json({ success: true, event: { id: ev.id, slug: ev.slug, title: ev.title, orgName: ev.orgName, category: ev.category }, leaderboard: lb });
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (limited(request)) { return fail('Too many score updates. Wait a minute.', 429); }
  const { slug } = await context.params;
  const ev = getEventBySlug(slug);
  if (!ev) { return fail('Event not found.', 404); }
  const b = await readJson<{ name?: string; college?: string; track?: string; round?: string; score?: number }>(request);
  if (!b?.name?.trim() || typeof b.score !== 'number' || Number.isNaN(b.score)) {
    return fail('Provide participant/team name and numeric score.', 400);
  }
  const lb = submitLeaderboardScore(ev.slug, {
    name: b.name.trim().slice(0, 80),
    college: (b.college ?? 'Independent').trim().slice(0, 80),
    track: (b.track ?? 'General').trim().slice(0, 40),
    round: (b.round ?? 'Final').trim().slice(0, 40),
    score: Math.max(0, Math.min(10000, Math.round(b.score))),
  });
  return json({ success: true, leaderboard: lb });
}

export async function PATCH(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const { slug } = await context.params;
  const ev = getEventBySlug(slug);
  if (!ev) { return fail('Event not found.', 404); }
  const b = await readJson<{ action?: 'freeze' | 'unfreeze' | 'publish_results' }>(request);
  if (!b?.action) { return fail('Provide action.', 400); }
  const lb = toggleLeaderboardState(ev.slug, b.action);
  return json({ success: true, leaderboard: lb });
}
