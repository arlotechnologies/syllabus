import { publish } from '@/lib/server/bus';
import { query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

const changed = (uid: string) => publish({ scope: `user:${uid}`, key: 'table:saved_jobs', version: Date.now() });
const validJob = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 200;

export function GET() {
  return withUser(async ({ session }) => json({
    data: await query(`SELECT job_id, job_details, created_at AS saved_at FROM saved_jobs WHERE user_id = $1 ORDER BY created_at DESC`, [session.uid]),
  }));
}

export async function POST(request: Request) {
  const b = await readJson<{ job_id?: string; job_details?: unknown }>(request);
  if (!b || !validJob(b.job_id)) { return fail('Send a job_id.', 400); }
  return withUser(async ({ session }) => {
    await query(
      `INSERT INTO saved_jobs (user_id, job_id, job_details) VALUES ($1, $2, $3::jsonb) ON CONFLICT (user_id, job_id) DO NOTHING`,
      [session.uid, b.job_id, JSON.stringify(b.job_details ?? null)],
    );
    changed(session.uid);
    return json({ ok: true });
  });
}

export async function DELETE(request: Request) {
  const jobId = new URL(request.url).searchParams.get('job_id');
  if (!validJob(jobId)) { return fail('Send a job_id.', 400); }
  return withUser(async ({ session }) => {
    await query(`DELETE FROM saved_jobs WHERE user_id = $1 AND job_id = $2`, [session.uid, jobId]);
    changed(session.uid);
    return json({ ok: true });
  });
}
