import {
  activeEmailProvider,
  listEmailLogs,
  sendEmail,
  type EmailNotificationType,
} from '@/lib/server/email';
import { fail, json, readJson, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function requireAdminInProd(): Promise<Response | null> {
  if (process.env.NODE_ENV !== 'production') { return null; }
  const session = await requireSession();
  if (!session) { return fail('Authentication required.', 401); }
  if (ADMIN_EMAILS.length > 0 && !ADMIN_EMAILS.includes((session.email ?? '').toLowerCase())) {
    return fail('Admin access required.', 403);
  }
  return null;
}

export async function GET() {
  const denied = await requireAdminInProd();
  if (denied) { return denied; }
  return json({
    ok: true,
    provider: activeEmailProvider(),
    configured: activeEmailProvider() !== 'local-queue',
    logs: listEmailLogs(),
  });
}

export async function POST(request: Request) {
  const denied = await requireAdminInProd();
  if (denied) { return denied; }
  const body = await readJson<{
    to?: string;
    type?: EmailNotificationType;
    subject?: string;
    recipientName?: string;
    headline?: string;
    body?: string;
    ctaLabel?: string;
    ctaUrl?: string;
  }>(request);

  const to = typeof body?.to === 'string' ? body.to.trim() : '';
  if (!EMAIL_RE.test(to)) { return fail('Valid recipient email is required.', 400); }

  const entry = await sendEmail({
    to,
    type: body?.type ?? 'system_announcement',
    subject: body?.subject,
    recipientName: body?.recipientName,
    headline: body?.headline,
    body: body?.body,
    ctaLabel: body?.ctaLabel,
    ctaUrl: body?.ctaUrl,
  });

  return json({ ok: entry.status !== 'failed', entry });
}
