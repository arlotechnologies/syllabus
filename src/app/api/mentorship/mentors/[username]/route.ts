import { fail, json } from '@/lib/server/http';
import { getPublicMentor } from '@/lib/server/mentorshipStore';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ username: string }> }) {
  const { username } = await context.params;
  const mentor = await getPublicMentor(username);
  if (!mentor) { return fail('Mentor not found.', 404); }
  return json({ success: true, mentor });
}
