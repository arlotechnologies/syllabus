import { getGlobalLeaderboards } from '@/lib/server/eventsStore';
import { json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  return json({ success: true, ...getGlobalLeaderboards() });
}
