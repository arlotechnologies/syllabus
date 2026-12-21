import { dbConfigured } from '@/lib/server/db';
import { getSession, type Session } from '@/lib/server/session';
import { fail, json, readJson, withUser as withDatabaseUser } from '@/lib/server/http';
import { startupQuery as query, canAcceptStartupSubmissions, isSameOrigin } from '@/lib/server/startup-submissions';

export const dynamic = 'force-dynamic';

async function withUser(handler: (caller: { session: Session }) => Promise<Response>) {
  if (dbConfigured) { return withDatabaseUser(handler); }
  const session = await getSession();
  if (!session) { return fail('Sign in to review submissions.', 401); }
  return handler({ session });
}

export function GET() {
  if (!canAcceptStartupSubmissions()) {return fail('Submission review is unavailable.', 503);}
  return withUser(async ({ session }) => {
    if (session.role !== 'admin') {return fail('Admin access required.', 403);}
    const items = await query(
      "SELECT id, company, website, area, description, venture_details, contact_email, latitude, longitude, status, published, version, created_at FROM startup_map_submissions ORDER BY CASE WHEN status='new' THEN 0 ELSE 1 END, created_at DESC"
    );
    return json({ items });
  });
}

export async function PATCH(request: Request) {
  if (!canAcceptStartupSubmissions()) {return fail('Submission review is unavailable.', 503);}
  if (!isSameOrigin(request)) {return fail('Origin could not be verified.', 403);}
  return withUser(async ({ session }) => {
    if (session.role !== 'admin') {return fail('Admin access required.', 403);}
    const input = await readJson<{ id?: string; version?: number; status?: string }>(request);
    if (!input || typeof input.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.id) || !Number.isSafeInteger(input.version) ||
        !['publish','reviewed','declined','withdraw'].includes(input.status ?? '')) {
      return fail('Choose a valid review decision.', 400);
    }
    const items = await query(
      "UPDATE startup_map_submissions SET status = $1, version = version + 1, reviewed_by = $2, reviewed_at = now(), published=$5 WHERE id = $3 AND version = $4 AND (status = 'new' OR published=1) RETURNING id",
      [input.status === 'declined' ? 'declined' : 'reviewed', session.uid, input.id, input.version!, input.status === 'publish' ? 1 : 0]
    );
    return items.length ? json({ ok: true }) : fail('This record was already reviewed. Refresh the queue.', 409);
  });
}
