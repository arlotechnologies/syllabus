import { isRoleName, type Role } from '@/lib/roles';
import { createRateLimiter } from './ai';
import { readJson } from './http';
import type { UserRow } from './users';

/** Normalised sign-in form fields. */
export async function authBody(request: Request) {
  const b = await readJson<{ email?: unknown; password?: unknown; fullName?: unknown; requestedRole?: unknown }>(request);
  const email = typeof b?.email === 'string' ? b.email.trim().toLowerCase().slice(0, 254) : '';
  const password = typeof b?.password === 'string' ? b.password.slice(0, 200) : '';
  const fullName = typeof b?.fullName === 'string' ? b.fullName.trim().slice(0, 120) : '';
  const requestedRole: Role | undefined = isRoleName(b?.requestedRole) ? b.requestedRole : undefined;
  return { email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '', password, fullName, requestedRole };
}

/** At most 10 sign-in attempts per address per minute, per server. */
export const limited = createRateLimiter(10);

export const profileOf = (u: UserRow) => ({ id: u.id, email: u.email, fullName: u.full_name || u.email.split('@')[0], role: u.role, requestedRole: u.requested_role });
