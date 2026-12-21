import { dbReady, query } from '@/lib/server/db';
import { fail, readJson, requireSession } from '@/lib/server/http';
import { SESSION_COOKIE } from '@/lib/server/session';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type DeleteBody = {
  confirmation?: string;
};

function norm(v: string): string {
  return v.trim().replace(/\s+/g, ' ').toLowerCase();
}

export async function DELETE(request: Request) {
  const session = await requireSession();
  if (!session) {
    return fail('Sign in required to permanently delete your account.', 401);
  }

  const body = await readJson<DeleteBody>(request);
  const typed = typeof body?.confirmation === 'string' ? norm(body.confirmation) : '';
  const displayName = (session.name || session.email?.split('@')[0] || '').trim();
  const expectedPhrase = norm(`delete account ${displayName}`);

  if (!displayName || typed !== expectedPhrase) {
    return fail(`Please type "delete account ${displayName}" to confirm permanent deletion.`, 400);
  }

  let backend: 'postgres' | 'local' = 'local';
  const deletedTables: string[] = [];

  if (await dbReady()) {
    backend = 'postgres';
    // Cascade/cleanup user records across known tables safely
    const cleanups: [string, string, unknown[]][] = [
      ['student_career_directory', `DELETE FROM student_career_directory WHERE owner_id = $1`, [session.uid]],
      ['student_profiles', `DELETE FROM student_profiles WHERE user_id = $1`, [session.uid]],
      ['app_state', `DELETE FROM app_state WHERE user_id = $1`, [session.uid]],
      ['saved_jobs', `DELETE FROM saved_jobs WHERE user_id = $1`, [session.uid]],
      ['applications', `DELETE FROM applications WHERE user_id = $1`, [session.uid]],
      ['users', `DELETE FROM users WHERE id = $1`, [session.uid]],
    ];
    for (const [table, sql, params] of cleanups) {
      try {
        await query(sql, params);
        deletedTables.push(table);
      } catch {
        // Optional table may not be migrated yet in this database
      }
    }
  }

  const res = NextResponse.json({
    ok: true,
    deleted: true,
    backend,
    deletedTables,
  });
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
