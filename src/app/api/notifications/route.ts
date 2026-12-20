import { publish } from '@/lib/server/bus';
import { query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

/** The signed-in user's latest 100 notifications. */
export function GET() {
  return withUser(async ({ session }) => json({
    data: await query(
      `SELECT id, type, title, sub, read, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
      [session.uid],
    ),
  }));
}

/** PATCH { id } marks one as read; PATCH { all: true } marks every one as read. */
export async function PATCH(request: Request) {
  const b = await readJson<{ id?: string; all?: boolean }>(request);
  if (!b || (!b.all && !(typeof b.id === 'string' && /^[0-9a-f-]{36}$/i.test(b.id)))) { return fail('Send an id or all: true.', 400); }
  return withUser(async ({ session }) => {
    await (b.all
      ? query(`UPDATE notifications SET read = true WHERE user_id = $1 AND NOT read`, [session.uid])
      : query(`UPDATE notifications SET read = true WHERE user_id = $1 AND id = $2::uuid`, [session.uid, b.id]));
    publish({ scope: `user:${session.uid}`, key: 'table:notifications', version: Date.now() });
    return json({ ok: true });
  });
}
