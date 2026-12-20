import { arloConfigured } from '@/lib/server/arlo';
import { profileOf } from '@/lib/server/authRoute';
import { dbReady } from '@/lib/server/db';
import { currentCaller, json } from '@/lib/server/http';
import { localAuthAllowed } from '@/lib/server/localAuth';
import { getSession } from '@/lib/server/session';
import { findUser } from '@/lib/server/users';

export const dynamic = 'force-dynamic';

/** GET — who is signed in (fresh from the database, or signed cookie in local dev) and which services are configured. */
export async function GET() {
  const db = await dbReady();
  const configured = { db: db || localAuthAllowed(), auth: arloConfigured || localAuthAllowed() };
  if (!db) {
    if (localAuthAllowed()) {
      const s = await getSession();
      if (s) {
        return json({
          configured,
          profile: { id: s.uid, email: s.email, fullName: s.name, role: s.role, requestedRole: null },
        });
      }
    }
    return json({ configured, profile: null });
  }
  try {
    const caller = await currentCaller();
    const row = caller.kind === 'user' ? await findUser(caller.session.uid) : null;
    return json({ configured, profile: row ? profileOf(row) : null });
  } catch (error) {
    console.error('[auth/session]', error);
    return json({ configured, profile: null, error: 'Could not check your session.' }, 500);
  }
}
