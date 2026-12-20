import { createRateLimiter } from '@/lib/server/ai';
import { listRegistrations, registerForEvent } from '@/lib/server/eventsStore';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(30);

export async function GET() {
  return json({ success: true, registrations: listRegistrations() });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{ eventId?: string; participantName?: string; participantEmail?: string }>(request);
  if (!b?.eventId || !b?.participantEmail?.includes('@')) {
    return fail('Provide eventId and a valid email address.', 400);
  }
  const res = registerForEvent({
    eventId: b.eventId,
    participantName: b.participantName ?? 'Student',
    participantEmail: b.participantEmail,
  });
  if (!res.ok) { return fail(res.error, res.status); }
  return json({ success: true, registration: res.registration });
}
