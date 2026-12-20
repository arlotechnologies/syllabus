import { publish } from '@/lib/server/bus';
import { query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

const STAGES = ['applied', 'review', 'assessment', 'interview', 'offer', 'rejected'];
type Body = { job_id?: string; stage?: string; source?: string; job_details?: unknown };
const changed = (uid: string) => publish({ scope: `user:${uid}`, key: 'table:applications', version: Date.now() });
const validJob = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 200;

/** The signed-in student's tracked applications, newest first. */
export function GET() {
  return withUser(async ({ session }) => json({
    data: await query(
      `SELECT job_id, stage, source, job_details, applied_at, updated_at FROM applications WHERE user_id = $1 ORDER BY applied_at DESC`,
      [session.uid],
    ),
  }));
}

export async function POST(request: Request) {
  const b = await readJson<Body>(request);
  if (!b || !validJob(b.job_id) || (b.stage && !STAGES.includes(b.stage))) { return fail('Send a job_id and a valid stage.', 400); }
  return withUser(async ({ session }) => {
    const rows = await query(
      `INSERT INTO applications (user_id, job_id, stage, source, job_details) VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (user_id, job_id) DO NOTHING RETURNING job_id`,
      [session.uid, b.job_id, b.stage ?? 'applied', (b.source ?? 'manual').slice(0, 40), JSON.stringify(b.job_details ?? null)],
    );
    changed(session.uid);
    return json({ created: rows.length > 0 }, rows.length ? 201 : 200);
  });
}

export async function PATCH(request: Request) {
  const b = await readJson<Body>(request);
  if (!b || !validJob(b.job_id) || (b.stage !== undefined && !STAGES.includes(b.stage))) { return fail('Send a job_id and a valid stage.', 400); }
  return withUser(async ({ session }) => {
    const rows = await query(
      `UPDATE applications SET stage = COALESCE($3, stage), job_details = COALESCE($4::jsonb, job_details), updated_at = now()
        WHERE user_id = $1 AND job_id = $2 RETURNING job_id`,
      [session.uid, b.job_id, b.stage ?? null, b.job_details === undefined ? null : JSON.stringify(b.job_details)],
    );
    if (!rows.length) { return fail('The application was not found.', 404); }
    changed(session.uid);
    return json({ ok: true });
  });
}

export async function DELETE(request: Request) {
  const jobId = new URL(request.url).searchParams.get('job_id');
  if (!validJob(jobId)) { return fail('Send a job_id.', 400); }
  return withUser(async ({ session }) => {
    const rows = await query(`DELETE FROM applications WHERE user_id = $1 AND job_id = $2 RETURNING job_id`, [session.uid, jobId]);
    if (!rows.length) { return fail('The application was not found.', 404); }
    changed(session.uid);
    return json({ ok: true });
  });
}
