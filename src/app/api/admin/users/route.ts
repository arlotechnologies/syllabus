import { isRoleName } from '@/lib/roles';
import { publish } from '@/lib/server/bus';
import { query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

/** Every account, newest first. Admins only. */
export function GET() {
  return withUser(async ({ session }) => {
    if (session.role !== 'admin') { return fail('Only admins can see all users.', 403); }
    return json({ data: await query(`SELECT id, email, full_name, role, requested_role, created_at FROM users ORDER BY created_at DESC`) });
  });
}

/** PATCH { id, role?, requested_role? } — change a user's role or clear their request. Admins only. */
export async function PATCH(request: Request) {
  const b = await readJson<{ id?: string; role?: string; requested_role?: string | null }>(request);
  if (!b?.id || (b.role !== undefined && !isRoleName(b.role)) || (b.requested_role !== undefined && b.requested_role !== null && !isRoleName(b.requested_role))) {
    return fail('Send an id and valid roles.', 400);
  }
  return withUser(async ({ session }) => {
    if (session.role !== 'admin') { return fail('Only admins can change roles.', 403); }
    if (b.id === session.uid && b.role && b.role !== 'admin') { return fail('You cannot remove your own admin role.', 400); }
    const rows = await query<{ email: string; role: string }>(
      `UPDATE users SET role = COALESCE($2, role),
              requested_role = CASE WHEN $3::boolean THEN $4 ELSE requested_role END, updated_at = now()
        WHERE id = $1 RETURNING email, role`,
      [b.id, b.role ?? null, b.requested_role !== undefined, b.requested_role ?? null],
    );
    if (!rows.length) { return fail('That user was not found.', 404); }
    if (b.role) {
      await query(`INSERT INTO audit_log (actor, action, target, severity) VALUES ($1, 'ROLE_CHANGED', $2, 'medium')`, [session.email, `${rows[0].email} to ${rows[0].role}`]);
    }
    publish({ scope: 'admin', key: 'table:users', version: Date.now() });
    if (b.role) { publish({ scope: 'admin', key: 'table:audit_log', version: Date.now() }); }
    return json({ ok: true });
  });
}
