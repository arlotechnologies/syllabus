import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Role } from '@/lib/roles';
import type { UserRow } from './users';

type LocalAccount = UserRow & { salt: string; hash: string };

const g = globalThis as unknown as { __sylLocalUsers?: Map<string, LocalAccount> };

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function store(): Map<string, LocalAccount> {
  if (g.__sylLocalUsers) { return g.__sylLocalUsers; }
  const map = new Map<string, LocalAccount>();
  if (process.env.NODE_ENV !== 'production') {
    const salt = randomBytes(16).toString('hex');
    map.set('student@syllabus.edu', {
      id: 'local:student-demo',
      email: 'student@syllabus.edu',
      full_name: 'Aarav Sharma',
      role: 'student',
      requested_role: null,
      salt,
      hash: hashPassword('Syllabus@123', salt),
    });
  }
  g.__sylLocalUsers = map;
  return map;
}

export const localAuthAllowed = () => process.env.NODE_ENV !== 'production';

export function localSignup(email: string, password: string, fullName: string, requestedRole?: Role): { ok: true; user: UserRow } | { ok: false; error: string; status: number } {
  const key = email.trim().toLowerCase();
  const users = store();
  if (users.has(key)) {
    return { ok: false, error: 'An account with this email already exists. Sign in instead.', status: 409 };
  }
  const role: Role = requestedRole && requestedRole !== 'admin' ? requestedRole : 'student';
  const salt = randomBytes(16).toString('hex');
  const user: LocalAccount = {
    id: `local:${randomBytes(8).toString('hex')}`,
    email: key,
    full_name: fullName.trim() || key.split('@')[0],
    role,
    requested_role: requestedRole && requestedRole !== 'student' ? requestedRole : null,
    salt,
    hash: hashPassword(password, salt),
  };
  users.set(key, user);
  return { ok: true, user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role, requested_role: user.requested_role } };
}

export function localLogin(email: string, password: string): { ok: true; user: UserRow } | { ok: false; error: string; status: number } {
  const key = email.trim().toLowerCase();
  const user = store().get(key);
  if (!user || !verifyPassword(password, user.salt, user.hash)) {
    return { ok: false, error: 'Wrong email or password.', status: 401 };
  }
  return { ok: true, user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role, requested_role: user.requested_role } };
}
