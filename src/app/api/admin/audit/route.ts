import { query } from '@/lib/server/db';
import { fail, json, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

/** The latest 500 audit events. Admins only. */
export function GET() {
  return withUser(async ({ session }) => {
    if (session.role !== 'admin') { return fail('Only admins can read the audit log.', 403); }
    return json({ data: await query(`SELECT id, at, actor, action, target, severity FROM audit_log ORDER BY at DESC LIMIT 500`) });
  });
}
