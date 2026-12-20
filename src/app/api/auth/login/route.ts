import { arloConfigured, arloLogin } from '@/lib/server/arlo';
import { authBody, limited, profileOf } from '@/lib/server/authRoute';
import { dbReady } from '@/lib/server/db';
import { fail, json, offline } from '@/lib/server/http';
import { localAuthAllowed, localLogin } from '@/lib/server/localAuth';
import { setSession } from '@/lib/server/session';
import { toSession, upsertUser } from '@/lib/server/users';

export const dynamic = 'force-dynamic';

/** POST { email, password } — checks the password with Arlo (or local dev fallback), then starts a Syllabus session. */
export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many attempts. Wait a minute and try again.', 429); }
  const body = await authBody(request);
  if (!body.email || !body.password) { return fail('Enter your email and password.', 400); }
  const hasDb = await dbReady();
  if (!hasDb || !arloConfigured) {
    if (!localAuthAllowed()) { return offline(); }
    const local = localLogin(body.email, body.password);
    if (!local.ok) { return fail(local.error, local.status); }
    await setSession(toSession(local.user));
    return json({ profile: profileOf(local.user) });
  }
  const result = await arloLogin(body.email, body.password);
  if (!result.ok) { return fail(result.error, result.status); }
  if (!result.user) { return fail('Confirm your email first, then sign in.', 403); }
  const row = await upsertUser(result.user);
  await setSession(toSession(row));
  return json({ profile: profileOf(row) });
}
