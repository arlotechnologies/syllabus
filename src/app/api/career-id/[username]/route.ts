import { fail, json } from '@/lib/server/http';
import { getPublicStudentProfile } from '@/lib/server/careerIdStore';

export const dynamic = 'force-dynamic';

/** Fetch a single public opt-in student profile by @username. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ username: string }> },
) {
  const { username } = await context.params;
  const profile = await getPublicStudentProfile(username);
  if (!profile) {
    return fail('Student profile not found or not published.', 404);
  }
  return json({ profile });
}
