import type { MentorApplicationRecord, MentorBadgeId } from '@/lib/mentorship';
import { createRateLimiter } from '@/lib/server/ai';
import { fail, json, readJson, requireSession } from '@/lib/server/http';
import { listApplications, reviewApplication, upsertApplication } from '@/lib/server/mentorshipStore';

export const dynamic = 'force-dynamic';

const limited = createRateLimiter(20);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const email = searchParams.get('email')?.trim().toLowerCase();
  const apps = await listApplications();
  if (id) {
    const found = apps.find((a) => a.id === id);
    return found ? json({ success: true, application: found }) : fail('Application not found.', 404);
  }
  if (email) {
    const found = apps.find((a) => a.email.toLowerCase() === email);
    return json({ success: true, application: found ?? null });
  }
  return json({ success: true, applications: apps });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<Partial<MentorApplicationRecord> & { submit?: boolean }>(request);
  if (!b || !b.email || !b.applicantName) {
    return fail('Name and email are required.', 400);
  }
  const now = new Date().toISOString();
  const isSubmit = Boolean(b.submit);
  const record: MentorApplicationRecord = {
    id: b.id || `app-${Date.now()}`,
    applicantName: String(b.applicantName).slice(0, 120),
    displayName: String(b.displayName || b.applicantName).slice(0, 120),
    email: String(b.email).trim().toLowerCase().slice(0, 160),
    phone: String(b.phone ?? '').slice(0, 40),
    country: String(b.country ?? 'India').slice(0, 80),
    city: String(b.city ?? '').slice(0, 80),
    timezone: String(b.timezone ?? 'Asia/Kolkata').slice(0, 60),
    languages: Array.isArray(b.languages) ? b.languages.slice(0, 8) : ['English'],
    headline: String(b.headline ?? '').slice(0, 160),
    designation: String(b.designation ?? '').slice(0, 120),
    organization: String(b.organization ?? '').slice(0, 120),
    employmentType: String(b.employmentType ?? 'Full-time').slice(0, 40),
    yearsExperience: Number(b.yearsExperience) || 0,
    industry: String(b.industry ?? 'Software development').slice(0, 80),
    bio: String(b.bio ?? '').slice(0, 2000),
    expertise: Array.isArray(b.expertise) ? b.expertise.slice(0, 16) : [],
    linkedinUrl: String(b.linkedinUrl ?? '').slice(0, 300),
    githubUrl: String(b.githubUrl ?? '').slice(0, 300),
    portfolioUrl: String(b.portfolioUrl ?? '').slice(0, 300),
    highestQualification: String(b.highestQualification ?? '').slice(0, 80),
    institution: String(b.institution ?? '').slice(0, 160),
    specialization: String(b.specialization ?? '').slice(0, 120),
    graduationYear: String(b.graduationYear ?? '').slice(0, 10),
    certifications: String(b.certifications ?? '').slice(0, 300),
    verificationType: String(b.verificationType ?? 'Identity & employment').slice(0, 120),
    evidenceSummary: String(b.evidenceSummary ?? '').slice(0, 600),
    categories: Array.isArray(b.categories) ? b.categories.slice(0, 4) : ['Career guidance'],
    sampleServiceTitle: String(b.sampleServiceTitle ?? '1:1 Mentorship Session').slice(0, 150),
    sampleServiceDuration: Math.max(15, Math.min(180, Number(b.sampleServiceDuration) || 30)),
    sampleServicePriceInr: Math.max(0, Number(b.sampleServicePriceInr) || 0),
    meetingPlatform: b.meetingPlatform === 'Zoom' || b.meetingPlatform === 'Microsoft Teams' ? b.meetingPlatform : 'Google Meet',
    weeklyAvailability: String(b.weeklyAvailability ?? 'Weekends, 10 AM – 2 PM IST').slice(0, 200),
    accountHolderName: String(b.accountHolderName ?? '').slice(0, 120),
    payoutMode: b.payoutMode === 'free_only' ? 'free_only' : 'paid_kyc_pending',
    agreedTerms: Boolean(b.agreedTerms),
    status: isSubmit ? 'submitted' : 'draft',
    submittedAt: isSubmit ? now : (b.submittedAt ?? null),
    reviewerNote: '',
    verifiedBadges: [],
    updatedAt: now,
  };

  if (isSubmit && !record.agreedTerms) {
    return fail('Accept the mentor agreement and code of conduct before submitting.', 400);
  }
  const saved = await upsertApplication(record);
  return json({ success: true, application: saved });
}

export async function PATCH(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const session = await requireSession();
  if (process.env.NODE_ENV === 'production' && session?.role !== 'admin') {
    return fail('Only admins can review mentor applications.', 403);
  }
  const b = await readJson<{
    id?: string;
    action?: 'approve' | 'reject' | 'request_changes' | 'suspend';
    note?: string;
    badges?: MentorBadgeId[];
  }>(request);
  if (!b?.id || !b?.action) {
    return fail('Send application id and review action.', 400);
  }
  const updated = await reviewApplication(b.id, b.action, b.note ?? '', b.badges ?? ['syllabus_verified']);
  if (!updated) { return fail('Application not found.', 404); }
  return json({ success: true, application: updated });
}
