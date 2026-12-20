export type EmailNotificationType =
  | 'welcome'
  | 'contact_confirmation'
  | 'contact_admin_alert'
  | 'password_reset'
  | 'verification'
  | 'mentor_application'
  | 'mentor_booking'
  | 'event_registration'
  | 'interview_invite'
  | 'application_status'
  | 'test_result'
  | 'daily_challenge'
  | 'system_announcement';

export interface SendEmailInput {
  to: string;
  type: EmailNotificationType;
  subject?: string;
  recipientName?: string;
  headline?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  meta?: Record<string, string>;
}

export interface EmailLogEntry {
  id: string;
  to: string;
  type: EmailNotificationType;
  subject: string;
  provider: 'resend' | 'webhook' | 'local-queue';
  status: 'sent' | 'queued' | 'failed';
  error?: string;
  createdAt: string;
}

const g = globalThis as typeof globalThis & {
  __syllabusEmailLogs?: EmailLogEntry[];
};

function logStore(): EmailLogEntry[] {
  if (!g.__syllabusEmailLogs) {
    g.__syllabusEmailLogs = [];
  }
  return g.__syllabusEmailLogs;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(raw?: string): string | null {
  if (!raw) { return null; }
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

const DEFAULT_SUBJECTS: Record<EmailNotificationType, string> = {
  welcome: 'Welcome to Syllabus India',
  contact_confirmation: 'We received your message — Syllabus India',
  contact_admin_alert: 'New form submission — Syllabus Admin',
  password_reset: 'Reset your Syllabus password',
  verification: 'Verify your Syllabus account',
  mentor_application: 'Mentor application status update — Syllabus',
  mentor_booking: 'Mentorship session confirmed — Syllabus',
  event_registration: 'Event registration confirmed — Syllabus Events',
  interview_invite: 'Interview session invitation — Syllabus',
  application_status: 'Application status update — Syllabus Careers',
  test_result: 'Your assessment report is ready — Syllabus Test Arena',
  daily_challenge: 'Daily Coding Challenge is live — Syllabus Code Arena',
  system_announcement: 'Important update from Syllabus India',
};

function renderEmailHtml(input: SendEmailInput, subject: string): { html: string; text: string } {
  const name = escapeHtml(input.recipientName || 'there');
  const headline = escapeHtml(input.headline || subject);
  const body = escapeHtml(input.body || 'You have a new notification on Syllabus India.').replaceAll('\n', '<br />');
  const ctaHref = safeUrl(input.ctaUrl);
  const ctaLabel = escapeHtml(input.ctaLabel || 'Open Syllabus');
  const metaEntries = Object.entries(input.meta ?? {}).slice(0, 8);

  const metaHtml = metaEntries.length
    ? `<table style="width:100%;border-collapse:collapse;margin:16px 0;background:#F8FAFC;border-radius:10px;overflow:hidden;">
        ${metaEntries
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 12px;font-size:12px;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:600;">${escapeHtml(k)}</td><td style="padding:8px 12px;font-size:12px;color:#0F172A;border-bottom:1px solid #E2E8F0;">${escapeHtml(v)}</td></tr>`
          )
          .join('')}
      </table>`
    : '';

  const buttonHtml = ctaHref
    ? `<p style="margin:24px 0;"><a href="${escapeHtml(ctaHref)}" style="display:inline-block;background:#075E63;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;">${ctaLabel}</a></p>`
    : '';

  const html = `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
  <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
    <div style="background:linear-gradient(135deg,#075E63,#0D9488);padding:24px 28px;color:#FFFFFF;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">Syllabus India</p>
      <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;">${headline}</h1>
    </div>
    <div style="padding:24px 28px;">
      <p style="margin:0 0 12px;font-size:14px;">Hi ${name},</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">${body}</p>
      ${metaHtml}
      ${buttonHtml}
      <p style="margin:24px 0 0;font-size:12px;color:#64748B;">This is an automated notification from Syllabus India. Do not reply with sensitive credentials.</p>
    </div>
  </div>
</body>
</html>`;

  const text = `${subject}\n\nHi ${input.recipientName || 'there'},\n\n${input.body || 'You have a new notification on Syllabus India.'}\n${ctaHref ? `\n${input.ctaLabel || 'Open Syllabus'}: ${ctaHref}\n` : ''}`;
  return { html, text };
}

export function activeEmailProvider(): 'resend' | 'webhook' | 'local-queue' {
  if (process.env.RESEND_API_KEY) { return 'resend'; }
  if (process.env.EMAIL_WEBHOOK_URL) { return 'webhook'; }
  return 'local-queue';
}

export function listEmailLogs(): EmailLogEntry[] {
  return logStore().slice(0, 100);
}

/**
 * Sends a transactional notification email via:
 * 1) Resend API (`RESEND_API_KEY`)
 * 2) Custom Render/SMTP Email Webhook (`EMAIL_WEBHOOK_URL`)
 * 3) Safe local in-memory preview queue (when credentials are not yet configured)
 */
export async function sendEmail(input: SendEmailInput): Promise<EmailLogEntry> {
  const provider = activeEmailProvider();
  const subject = input.subject || DEFAULT_SUBJECTS[input.type];
  const from = process.env.EMAIL_FROM || 'Syllabus India <no-reply@syllabus.edu>';
  const { html, text } = renderEmailHtml(input, subject);
  const entry: EmailLogEntry = {
    id: `em-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    to: input.to.trim().toLowerCase(),
    type: input.type,
    subject,
    provider,
    status: 'queued',
    createdAt: new Date().toISOString(),
  };

  try {
    if (provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from, to: [entry.to], subject, html, text }),
      });
      if (!res.ok) {
        entry.status = 'failed';
        entry.error = `Resend HTTP ${res.status}`;
      } else {
        entry.status = 'sent';
      }
    } else if (provider === 'webhook') {
      const res = await fetch(process.env.EMAIL_WEBHOOK_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.EMAIL_WEBHOOK_SECRET
            ? { 'X-Webhook-Secret': process.env.EMAIL_WEBHOOK_SECRET }
            : {}),
        },
        body: JSON.stringify({ from, to: entry.to, type: entry.type, subject, html, text }),
      });
      if (!res.ok) {
        entry.status = 'failed';
        entry.error = `Webhook HTTP ${res.status}`;
      } else {
        entry.status = 'sent';
      }
    } else {
      entry.status = 'queued';
    }
  } catch (err) {
    entry.status = 'failed';
    entry.error = err instanceof Error ? err.message : 'Send failed';
  }

  const logs = logStore();
  logs.unshift(entry);
  if (logs.length > 200) { logs.length = 200; }
  return entry;
}
