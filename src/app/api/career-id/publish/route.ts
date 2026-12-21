import type { CareerIdProfile } from '@/lib/careerId';
import { fail, json, readJson, requireSession } from '@/lib/server/http';
import { publishStudentProfile, unpublishStudentProfile } from '@/lib/server/careerIdStore';

export const dynamic = 'force-dynamic';

/** Publish or update a student's opt-in public LinkedIn-style Career ID profile. */
export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) {return fail('Sign in to publish your Career ID.', 401);}
  const body = await readJson<Partial<CareerIdProfile>>(request);
  if (!body) {
    return fail('Invalid profile payload.', 400);
  }
  if (body.publicPublished === false && typeof body.username === 'string') {
    const result = await unpublishStudentProfile(body.username, session.uid);
    if (!result.ok) {return fail(result.error, result.status);}
    return json({ ok: true, published: false });
  }
  if (body.publicPublished !== true) {return fail('Choose to make the profile public first.', 400);}
  const result = await publishStudentProfile(body, session.uid);
  if (!result.ok) {
    return fail(result.error, result.status);
  }
  return json({ ok: true, published: true, profile: result.profile });
}

export async function DELETE(request: Request) {
  const session = await requireSession();
  if (!session) {return fail('Sign in to manage your Career ID.', 401);}
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username') ?? '';
  if (!username.trim()) {
    return fail('username is required.', 400);
  }
  const result = await unpublishStudentProfile(username, session.uid);
  if (!result.ok) {return fail(result.error, result.status);}
  return json({ ok: true, published: false });
}
