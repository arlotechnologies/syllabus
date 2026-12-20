import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson } from '@/lib/server/http';
import { createBooking, listBookings, updateBooking } from '@/lib/server/mentorshipStore';

export const dynamic = 'force-dynamic';

const limited = createRateLimiter(30);

export async function GET() {
  return json({ success: true, bookings: await listBookings() });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many booking requests. Wait a minute.', 429); }
  const b = await readJson<{
    mentorId?: string;
    serviceId?: string;
    scheduledSlot?: string;
    studentName?: string;
    studentNotes?: string;
  }>(request);
  if (!b?.mentorId || !b?.serviceId || !b?.scheduledSlot) {
    return fail('Select a mentor, service, and time slot.', 400);
  }
  const booking = await createBooking({
    mentorId: b.mentorId,
    serviceId: b.serviceId,
    scheduledSlot: b.scheduledSlot.slice(0, 100),
    studentName: (b.studentName ?? 'Student').slice(0, 100),
    studentNotes: (b.studentNotes ?? '').slice(0, 1000),
  });
  if (!booking) { return fail('Mentor or service not found.', 404); }
  return json({ success: true, booking });
}

export async function PATCH(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{
    id?: string;
    action?: 'confirm' | 'decline' | 'complete' | 'cancel' | 'review';
    rating?: number;
    comment?: string;
  }>(request);
  if (!b?.id || !b?.action) { return fail('Send booking id and action.', 400); }
  const updated = await updateBooking(
    b.id,
    b.action,
    b.action === 'review' ? { rating: Number(b.rating) || 5, comment: String(b.comment ?? '') } : undefined,
  );
  if (!updated) { return fail('Booking not found.', 404); }
  return json({ success: true, booking: updated });
}
