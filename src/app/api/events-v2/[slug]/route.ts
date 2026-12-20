import { getEventBySlug } from '@/lib/server/eventsStore';
import { fail, json } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const event = getEventBySlug(slug);
  if (!event) { return fail('Event not found.', 404); }
  return json({ success: true, event });
}
