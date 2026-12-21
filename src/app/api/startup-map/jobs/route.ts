import { getStartupJobs } from '@/lib/server/startup-jobs';

export const dynamic = 'force-dynamic';

export async function GET() {
  const snapshot = await getStartupJobs();
  const unavailable = Object.values(snapshot.feeds).every((state) => state === 'unavailable');
  return Response.json(snapshot, {
    headers: { 'Cache-Control': unavailable ? 'no-store' : 'public, max-age=60, stale-while-revalidate=120' },
  });
}
