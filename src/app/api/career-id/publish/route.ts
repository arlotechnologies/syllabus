import type { CareerIdProfile } from '@/lib/careerId';
import { fail, json, readJson } from '@/lib/server/http';
import { publishStudentProfile, unpublishStudentProfile } from '@/lib/server/careerIdStore';

export const dynamic = 'force-dynamic';

/** Publish or update a student's opt-in public LinkedIn-style Career ID profile. */
export async function POST(request: Request) {
  const body = await readJson<Partial<CareerIdProfile>>(request);
  if (!body) {
    return fail('Invalid profile payload.', 400);
  }
  if (body.publicPublished === false && typeof body.username === 'string') {
    await unpublishStudentProfile(body.username);
    return json({ ok: true, published: false });
  }
  const result = await publishStudentProfile(body);
  if (!result.ok) {
    return fail(result.error || 'Could not publish profile.', 400);
  }
  return json({ ok: true, published: true, profile: result.profile });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username') ?? '';
  if (!username.trim()) {
    return fail('username is required.', 400);
  }
  await unpublishStudentProfile(username);
  return json({ ok: true, published: false });
}
