import { isRoleName, type Role } from '@/lib/roles';
import type { ArloUser } from './arlo';
import { publish } from './bus';
import { query } from './db';
import type { Session } from './session';

export type UserRow = { id: string; email: string; full_name: string; role: Role; requested_role: Role | null };

const adminEmails = () => (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

/** Create the user's row on first sign-in, or refresh their email and name. Emails in ADMIN_EMAILS become admins. */
export async function upsertUser(u: ArloUser, requestedRole?: Role): Promise<UserRow> {
  const role: Role = adminEmails().includes(u.email) ? 'admin' : 'student';
  const requested = requestedRole && requestedRole !== 'student' && requestedRole !== 'admin' ? requestedRole : null;
  const rows = await query<UserRow>(
    `INSERT INTO users (id, email, full_name, role, requested_role) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email,
       full_name = CASE WHEN users.full_name = '' THEN EXCLUDED.full_name ELSE users.full_name END,
       role = CASE WHEN EXCLUDED.role = 'admin' THEN 'admin' ELSE users.role END,
       updated_at = now()
     RETURNING id, email, full_name, role, requested_role`,
    [u.id, u.email, u.name, role, requested],
  );
  publish({ scope: 'admin', key: 'table:users', version: Date.now() });
  return rows[0];
}

export async function findUser(id: string): Promise<UserRow | null> {
  const rows = await query<UserRow>(`SELECT id, email, full_name, role, requested_role FROM users WHERE id = $1`, [id]);
  return rows[0] && isRoleName(rows[0].role) ? rows[0] : null;
}

export const toSession = (u: UserRow): Omit<Session, 'exp'> => ({ uid: u.id, email: u.email, name: u.full_name || u.email.split('@')[0], role: u.role });
