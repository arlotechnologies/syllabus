import { arloConfigured, arloSignup } from '@/lib/server/arlo';
import { authBody, limited, profileOf } from '@/lib/server/authRoute';
import { dbReady } from '@/lib/server/db';
import { fail, json, offline } from '@/lib/server/http';
import { localAuthAllowed, localSignup } from '@/lib/server/localAuth';
import { setSession } from '@/lib/server/session';
import { toSession, upsertUser } from '@/lib/server/users';

export const dynamic = 'force-dynamic';

/** POST { fullName, email, password, requestedRole } — creates the Arlo account (or local dev account) and the Syllabus profile. */
export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many attempts. Wait a minute and try again.', 429); }
  const body = await authBody(request);
  if (!body.fullName || !body.email) { return fail('Enter your name and a valid email.', 400); }
  if (body.password.length < 8) { return fail('Use a password of at least 8 characters.', 400); }
  const hasDb = await dbReady();
  if (!hasDb || !arloConfigured) {
    if (!localAuthAllowed()) { return offline(); }
    const local = localSignup(body.email, body.password, body.fullName, body.requestedRole);
    if (!local.ok) { return fail(local.error, local.status); }
    await setSession(toSession(local.user));
    return json({ needsConfirmation: false, profile: profileOf(local.user) });
  }
  const result = await arloSignup(body.email, body.password, body.fullName);
  if (!result.ok) { return fail(result.error, result.status); }
  // Everyone starts as a student; staff roles are requests an admin approves.
  const row = result.user ? await upsertUser({ ...result.user, name: body.fullName }, body.requestedRole) : null;
  if (result.needsConfirmation || !row) { return json({ needsConfirmation: true }); }
  await setSession(toSession(row));
  return json({ needsConfirmation: false, profile: profileOf(row) });
}
