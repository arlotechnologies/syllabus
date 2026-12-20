import type { OrganizationType } from '@/lib/eventsV2';
import { createRateLimiter } from '@/lib/server/ai';
import { createOrganization, listOrganizations } from '@/lib/server/eventsStore';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(15);

export async function GET() {
  return json({ success: true, organizations: listOrganizations() });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{
    name?: string;
    type?: OrganizationType;
    email?: string;
    city?: string;
    website?: string;
    description?: string;
  }>(request);
  if (!b?.name || !b?.email?.includes('@')) {
    return fail('Organization name and official email are required.', 400);
  }
  const org = createOrganization({
    name: b.name,
    type: b.type ?? 'College',
    email: b.email,
    city: b.city ?? '',
    website: b.website,
    description: b.description ?? '',
  });
  return json({ success: true, organization: org });
}
