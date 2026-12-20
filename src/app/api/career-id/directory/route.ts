import { json } from '@/lib/server/http';
import { listPublicStudentProfiles } from '@/lib/server/careerIdStore';

export const dynamic = 'force-dynamic';

/** Public directory of students who joined and opted into publishing their Syllabus Career ID. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const profiles = await listPublicStudentProfiles({
    q: searchParams.get('q') ?? undefined,
    availability: searchParams.get('availability') ?? undefined,
    year: searchParams.get('year') ?? undefined,
    skill: searchParams.get('skill') ?? undefined,
  });
  return json({ count: profiles.length, profiles });
}
