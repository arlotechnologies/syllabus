import { createRateLimiter } from '@/lib/server/ai';
import {
  createSubmission,
  deleteSubmission,
  listSubmissions,
  updateSubmission,
  type SubmissionKind,
  type SubmissionStatus,
} from '@/lib/server/contactStore';
import { sendEmail } from '@/lib/server/email';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

const limited = createRateLimiter(10);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

async function requireAdminInProd(): Promise<Response | null> {
  if (process.env.NODE_ENV !== 'production') { return null; }
  const session = await requireSession();
  if (!session) { return fail('Authentication required.', 401); }
  if (ADMIN_EMAILS.length > 0 && !ADMIN_EMAILS.includes((session.email ?? '').toLowerCase())) {
    return fail('Admin access required.', 403);
  }
  return null;
}

type ContactBody = {
  kind?: SubmissionKind;
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  website?: string;
};

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many submissions. Please wait a minute.', 429); }
  const b = await readJson<ContactBody>(request);
  // Honeypot spam trap
  if (typeof b?.website === 'string' && b.website.trim()) {
    return json({ ok: true, stored: false });
  }
  const kind: SubmissionKind = b?.kind === 'newsletter' || b?.kind === 'comment' ? b.kind : 'contact';
  const email = typeof b?.email === 'string' ? b.email.trim().toLowerCase().slice(0, 160) : '';
  if (!EMAIL_RE.test(email)) { return fail('Enter a valid email address.', 400); }

  const name = typeof b?.name === 'string' ? b.name.trim().slice(0, 120) : '';
  const phone = typeof b?.phone === 'string' ? b.phone.trim().slice(0, 40) : '';
  const subject = typeof b?.subject === 'string' ? b.subject.trim().slice(0, 160) : '';
  const message = typeof b?.message === 'string' ? b.message.trim().slice(0, 4000) : '';

  if (kind !== 'newsletter' && !message) {
    return fail('Please enter a message before submitting.', 400);
  }

  const { record, backend } = await createSubmission({ kind, name, email, phone, subject, message });

  // Fire-and-forget transactional notifications (works via Resend, Render webhook, or local preview queue)
  void sendEmail({
    to: email,
    type: 'contact_confirmation',
    recipientName: name || 'there',
    body:
      kind === 'newsletter'
        ? 'Thank you for subscribing to Syllabus India updates.'
        : 'We received your message and our team will respond within one working day.',
    meta: subject ? { Subject: subject, Reference: record.id.slice(0, 8) } : { Reference: record.id.slice(0, 8) },
  });
  for (const adminEmail of ADMIN_EMAILS) {
    void sendEmail({
      to: adminEmail,
      type: 'contact_admin_alert',
      recipientName: 'Admin',
      subject: `New ${kind} submission: ${subject || email}`,
      body: message || `New ${kind} signup from ${email}`,
      meta: { From: name ? `${name} <${email}>` : email, Type: kind, Phone: phone || '—' },
    });
  }

  return json({ ok: true, stored: true, id: record.id, backend });
}

export async function GET(request: Request) {
  const denied = await requireAdminInProd();
  if (denied) { return denied; }

  const url = new URL(request.url);
  const { items, backend } = await listSubmissions({
    kind: url.searchParams.get('kind') ?? 'all',
    status: url.searchParams.get('status') ?? 'all',
    search: url.searchParams.get('q') ?? '',
  });

  const all = await listSubmissions();
  const counts = {
    total: all.items.length,
    newCount: all.items.filter((i) => i.status === 'new').length,
    inReview: all.items.filter((i) => i.status === 'in_review').length,
    resolved: all.items.filter((i) => i.status === 'resolved').length,
    contact: all.items.filter((i) => i.kind === 'contact').length,
    newsletter: all.items.filter((i) => i.kind === 'newsletter').length,
    comment: all.items.filter((i) => i.kind === 'comment').length,
  };

  return json({ ok: true, backend, counts, items });
}

export async function PATCH(request: Request) {
  const denied = await requireAdminInProd();
  if (denied) { return denied; }

  const b = await readJson<{ id?: string; status?: SubmissionStatus; adminNote?: string }>(request);
  const id = typeof b?.id === 'string' ? b.id.trim() : '';
  if (!id) { return fail('Submission id is required.', 400); }

  const allowedStatuses: SubmissionStatus[] = ['new', 'in_review', 'resolved'];
  const status = b?.status && allowedStatuses.includes(b.status) ? b.status : undefined;
  const updated = await updateSubmission(id, { status, adminNote: b?.adminNote });
  if (!updated) { return fail('Submission not found.', 404); }
  return json({ ok: true, item: updated });
}

export async function DELETE(request: Request) {
  const denied = await requireAdminInProd();
  if (denied) { return denied; }

  const url = new URL(request.url);
  const id = url.searchParams.get('id')?.trim() ?? '';
  if (!id) { return fail('Submission id is required.', 400); }

  const removed = await deleteSubmission(id);
  if (!removed) { return fail('Submission not found.', 404); }
  return json({ ok: true, id });
}
