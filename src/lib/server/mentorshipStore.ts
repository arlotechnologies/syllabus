import {
  DEFAULT_COMMISSION_PCT,
  SEEDED_APPLICATIONS,
  SEEDED_MENTORS,
  calcCommission,
  type ApplicationStatus,
  type MentorApplicationRecord,
  type MentorBadgeId,
  type MentorshipBookingRecord,
  type PublicMentor,
} from '@/lib/mentorship';
import { dbReady, query } from './db';

type Store = {
  mentors: PublicMentor[];
  applications: MentorApplicationRecord[];
  bookings: MentorshipBookingRecord[];
};

const g = globalThis as unknown as { __sylMentorshipStore?: Store };

function mem(): Store {
  if (!g.__sylMentorshipStore) {
    g.__sylMentorshipStore = {
      mentors: SEEDED_MENTORS.map((m) => ({ ...m, services: [...m.services], reviews: [...m.reviews], badges: [...m.badges] })),
      applications: SEEDED_APPLICATIONS.map((a) => ({ ...a, verifiedBadges: [...a.verifiedBadges] })),
      bookings: [],
    };
  }
  return g.__sylMentorshipStore;
}

export async function listPublicMentors(): Promise<PublicMentor[]> {
  return mem().mentors;
}

export async function getPublicMentor(username: string): Promise<PublicMentor | null> {
  const key = username.trim().toLowerCase();
  return mem().mentors.find((m) => m.username.toLowerCase() === key || m.id === key) ?? null;
}

export async function listApplications(): Promise<MentorApplicationRecord[]> {
  if (await dbReady()) {
    try {
      const rows = await query<{
        id: string;
        email: string;
        display_name: string;
        payload: Partial<MentorApplicationRecord>;
        status: ApplicationStatus;
        reviewer_note: string;
        verified_badges: MentorBadgeId[];
        submitted_at: string | null;
        updated_at: string;
      }>(`SELECT id, email, display_name, payload, status, reviewer_note, verified_badges, submitted_at, updated_at FROM mentor_applications ORDER BY updated_at DESC LIMIT 200`);
      if (rows.length > 0) {
        return rows.map((r) => ({
          ...SEEDED_APPLICATIONS[0],
          ...(r.payload ?? {}),
          id: r.id,
          email: r.email,
          displayName: r.display_name,
          status: r.status,
          reviewerNote: r.reviewer_note ?? '',
          verifiedBadges: Array.isArray(r.verified_badges) ? r.verified_badges : [],
          submittedAt: r.submitted_at ? new Date(r.submitted_at).toISOString() : null,
          updatedAt: new Date(r.updated_at).toISOString(),
        }));
      }
    } catch { /* fallback to mem */ }
  }
  return mem().applications;
}

export async function upsertApplication(app: MentorApplicationRecord): Promise<MentorApplicationRecord> {
  const now = new Date().toISOString();
  const next: MentorApplicationRecord = { ...app, updatedAt: now };
  const s = mem();
  const idx = s.applications.findIndex((a) => a.id === next.id);
  if (idx >= 0) { s.applications[idx] = next; } else { s.applications.unshift(next); }

  if (await dbReady()) {
    try {
      await query(
        `INSERT INTO mentor_applications (id, email, display_name, payload, status, reviewer_note, verified_badges, submitted_at, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7::jsonb, $8, now())
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email, display_name = EXCLUDED.display_name, payload = EXCLUDED.payload,
           status = EXCLUDED.status, reviewer_note = EXCLUDED.reviewer_note, verified_badges = EXCLUDED.verified_badges,
           submitted_at = EXCLUDED.submitted_at, updated_at = now()`,
        [
          next.id,
          next.email,
          next.displayName || next.applicantName,
          JSON.stringify(next),
          next.status,
          next.reviewerNote ?? '',
          JSON.stringify(next.verifiedBadges ?? []),
          next.submittedAt,
        ],
      );
    } catch { /* keep mem copy */ }
  }
  return next;
}

export async function reviewApplication(
  id: string,
  action: 'approve' | 'reject' | 'request_changes' | 'suspend',
  note: string,
  badges: MentorBadgeId[] = ['syllabus_verified'],
  actor = 'admin',
): Promise<MentorApplicationRecord | null> {
  const apps = await listApplications();
  const app = apps.find((a) => a.id === id);
  if (!app) { return null; }

  const statusMap: Record<typeof action, ApplicationStatus> = {
    approve: 'approved',
    reject: 'rejected',
    request_changes: 'changes_required',
    suspend: 'suspended',
  };
  const next: MentorApplicationRecord = {
    ...app,
    status: statusMap[action],
    reviewerNote: note.slice(0, 600),
    verifiedBadges: action === 'approve' ? (badges.length ? badges : ['syllabus_verified']) : app.verifiedBadges,
    updatedAt: new Date().toISOString(),
  };
  await upsertApplication(next);

  // Promote approved mentor into live directory
  if (action === 'approve') {
    const slug = (app.displayName || app.applicantName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || app.id;
    const s = mem();
    if (!s.mentors.some((m) => m.username === slug)) {
      const priceMinor = Math.max(0, Math.round((app.sampleServicePriceInr || 0) * 100));
      s.mentors.unshift({
        id: `m-${app.id}`,
        username: slug,
        name: app.displayName || app.applicantName,
        headline: app.headline || app.designation,
        designation: app.designation,
        organization: app.organization || 'Independent',
        yearsExperience: app.yearsExperience || 1,
        experienceBand: app.yearsExperience >= 5 ? 'experienced' : app.yearsExperience >= 2 ? 'early' : 'student',
        industry: app.industry || 'Software development',
        bio: app.bio,
        education: [{ degree: app.highestQualification, institution: app.institution, year: app.graduationYear, specialization: app.specialization }],
        certifications: app.certifications ? [{ name: app.certifications, authority: 'Verified Issuer' }] : [],
        expertise: app.expertise,
        categories: app.categories.length ? app.categories : ['Career guidance'],
        languages: app.languages.length ? app.languages : ['English'],
        city: app.city || 'India',
        country: app.country || 'India',
        timezone: app.timezone || 'Asia/Kolkata',
        rating: 5.0,
        reviewCount: 0,
        completedSessions: 0,
        mentorshipHours: 0,
        nextAvailable: app.weeklyAvailability || 'Upcoming slots',
        availabilityBucket: 'this_week',
        badges: next.verifiedBadges,
        meetingPlatform: app.meetingPlatform,
        services: [{
          id: `s-${app.id}-1`,
          mentorId: `m-${app.id}`,
          category: app.categories[0] ?? 'Career guidance',
          title: app.sampleServiceTitle || '1:1 Mentorship Session',
          description: app.bio || 'Personalized 1:1 guidance session.',
          durationMinutes: app.sampleServiceDuration || 30,
          priceMinor,
          currency: 'INR',
          preparationRequirements: 'Bring your questions and latest resume.',
          expectedOutcomes: 'Actionable next steps tailored to your goal.',
          language: app.languages[0] ?? 'English',
          cancellationPolicy: 'Free cancel up to 12h prior.',
          isActive: true,
        }],
        reviews: [],
      });
    }
  }

  if (await dbReady()) {
    try {
      await query(
        `INSERT INTO mentorship_audit_logs (actor, action, target_id, reason) VALUES ($1, $2, $3, $4)`,
        [actor, `APPLICATION_${action.toUpperCase()}`, id, note.slice(0, 600)],
      );
    } catch { /* ignore audit write failure */ }
  }
  return next;
}

export async function listBookings(): Promise<MentorshipBookingRecord[]> {
  return mem().bookings;
}

export async function createBooking(input: {
  mentorId: string;
  serviceId: string;
  scheduledSlot: string;
  studentName: string;
  studentNotes: string;
}): Promise<MentorshipBookingRecord | null> {
  const mentor = mem().mentors.find((m) => m.id === input.mentorId);
  const service = mentor?.services.find((s) => s.id === input.serviceId);
  if (!mentor || !service) { return null; }

  const fin = calcCommission(service.priceMinor, DEFAULT_COMMISSION_PCT);
  const now = new Date().toISOString();
  const isFree = fin.priceMinor === 0;
  const booking: MentorshipBookingRecord = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorUsername: mentor.username,
    serviceId: service.id,
    serviceTitle: service.title,
    category: service.category,
    durationMinutes: service.durationMinutes,
    priceMinor: fin.priceMinor,
    commissionRatePct: fin.commissionRatePct,
    commissionMinor: fin.commissionMinor,
    mentorEarningsMinor: fin.mentorEarningsMinor,
    currency: 'INR',
    scheduledSlot: input.scheduledSlot,
    meetingPlatform: mentor.meetingPlatform,
    studentName: input.studentName || 'Student',
    studentNotes: input.studentNotes.slice(0, 1000),
    bookingStatus: 'requested',
    paymentStatus: isFree ? 'not_required' : 'paid',
    payoutStatus: isFree ? 'not_eligible' : 'pending',
    createdAt: now,
    updatedAt: now,
  };
  mem().bookings.unshift(booking);
  return booking;
}

export async function updateBooking(
  id: string,
  action: 'confirm' | 'decline' | 'complete' | 'cancel' | 'review',
  review?: { rating: number; comment: string },
): Promise<MentorshipBookingRecord | null> {
  const s = mem();
  const b = s.bookings.find((x) => x.id === id);
  if (!b) { return null; }

  if (action === 'confirm') {
    b.bookingStatus = 'confirmed';
  } else if (action === 'decline') {
    b.bookingStatus = 'declined';
    if (b.paymentStatus === 'paid') {
      b.paymentStatus = 'refund_pending';
      b.payoutStatus = 'on_hold';
    }
  } else if (action === 'cancel') {
    b.bookingStatus = 'cancelled';
    if (b.paymentStatus === 'paid') {
      b.paymentStatus = 'refund_pending';
      b.payoutStatus = 'on_hold';
    }
  } else if (action === 'complete') {
    b.bookingStatus = 'completed';
    if (b.paymentStatus === 'paid') { b.payoutStatus = 'pending'; }
  } else if (action === 'review' && review) {
    const rating = Math.max(1, Math.min(5, Math.round(review.rating)));
    b.reviewRating = rating;
    b.reviewComment = review.comment.slice(0, 500);
    const mentor = s.mentors.find((m) => m.id === b.mentorId);
    if (mentor) {
      mentor.reviews.unshift({
        id: `rv-${Date.now()}`,
        studentName: b.studentName,
        rating,
        comment: b.reviewComment,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      mentor.reviewCount += 1;
      mentor.rating = Number(((mentor.rating * (mentor.reviewCount - 1) + rating) / mentor.reviewCount).toFixed(1));
    }
  }
  b.updatedAt = new Date().toISOString();
  return b;
}
