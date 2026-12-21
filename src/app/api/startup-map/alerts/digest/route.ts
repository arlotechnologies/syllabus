import { alertReady, dispatchAlerts } from '@/lib/server/startup-alerts';
import { getStartupJobs } from '@/lib/server/startup-jobs';
import { fail, json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get('authorization') !== 'Bearer ' + process.env.CRON_SECRET) {
    return fail('Unauthorized', 401);
  }
  if (!alertReady()) { return fail('Alerts unavailable.', 503); }
  const snapshot = await getStartupJobs();
  if (!Object.values(snapshot.feeds).includes('available')) { return fail('No available job boards.', 503); }
  const result = await dispatchAlerts(snapshot.jobs);
  return json(result, result.failed ? 503 : 200);
}
