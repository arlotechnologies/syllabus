import { randomBytes } from 'node:crypto';
import {
  seedCertificates,
  seedEvents,
  seedOrganizations,
  type EventCategory,
  type EventCertificate,
  type EventMode,
  type EventOrg,
  type EventRecord,
  type EventRegistration,
  type EventTemplate,
  type OrganizationType,
} from '@/lib/eventsV2';

export type LeaderboardEntry = {
  id: string;
  name: string;
  college: string;
  track: string;
  round: string;
  score: number;
  prevRank: number;
  updatedAt: string;
};

export type EventLeaderboardState = {
  eventSlug: string;
  frozen: boolean;
  resultsPublished: boolean;
  updatedAt: string;
  entries: LeaderboardEntry[];
};

type EventsStore = {
  orgs: EventOrg[];
  events: EventRecord[];
  registrations: EventRegistration[];
  certificates: EventCertificate[];
  leaderboards: Record<string, EventLeaderboardState>;
};

const g = globalThis as unknown as { __sylEventsV2Store?: EventsStore };

function seedLeaderboards(): Record<string, EventLeaderboardState> {
  const now = new Date().toISOString();
  return {
    'national-innovation-hackathon-2027': {
      eventSlug: 'national-innovation-hackathon-2027',
      frozen: false,
      resultsPublished: false,
      updatedAt: now,
      entries: [
        { id: 'lb1', name: 'Team Alpha', college: 'IIT Hyderabad', track: 'AI', round: 'Final', score: 980, prevRank: 2, updatedAt: now },
        { id: 'lb2', name: 'Team Nexus', college: 'NIT Warangal', track: 'FinTech', round: 'Final', score: 950, prevRank: 1, updatedAt: now },
        { id: 'lb3', name: 'Team Innovate', college: 'BITS Pilani', track: 'Cloud', round: 'Final', score: 920, prevRank: 4, updatedAt: now },
        { id: 'lb4', name: 'Team Quantum', college: 'IIIT Hyderabad', track: 'AI', round: 'Final', score: 890, prevRank: 3, updatedAt: now },
        { id: 'lb5', name: 'Team Zenith', college: 'VIT Vellore', track: 'Full-Stack', round: 'Round 2', score: 845, prevRank: 5, updatedAt: now },
      ],
    },
    'dsa-sprint-24h-challenge': {
      eventSlug: 'dsa-sprint-24h-challenge',
      frozen: false,
      resultsPublished: false,
      updatedAt: now,
      entries: [
        { id: 'd1', name: 'Ananya Deshmukh', college: 'IIT Delhi', track: 'Algorithms', round: 'Round 1', score: 600, prevRank: 1, updatedAt: now },
        { id: 'd2', name: 'Karthik Raja', college: 'NIT Trichy', track: 'Algorithms', round: 'Round 1', score: 560, prevRank: 3, updatedAt: now },
        { id: 'd3', name: 'Tanvi Saxena', college: 'BITS Pilani', track: 'Algorithms', round: 'Round 1', score: 540, prevRank: 2, updatedAt: now },
      ],
    },
  };
}

function store(): EventsStore {
  if (!g.__sylEventsV2Store) {
    g.__sylEventsV2Store = {
      orgs: seedOrganizations(),
      events: seedEvents(),
      registrations: [],
      certificates: seedCertificates(),
      leaderboards: seedLeaderboards(),
    };
  }
  if (!g.__sylEventsV2Store.leaderboards) {
    g.__sylEventsV2Store.leaderboards = seedLeaderboards();
  }
  return g.__sylEventsV2Store;
}

export function listEvents(): EventRecord[] {
  return store().events;
}

export function getEventBySlug(slug: string): EventRecord | null {
  const k = slug.trim().toLowerCase();
  return store().events.find((e) => e.slug.toLowerCase() === k || e.id === k) ?? null;
}

export function createEvent(input: {
  title: string;
  subtitle?: string;
  category: EventCategory;
  mode: EventMode;
  template?: EventTemplate;
  orgName: string;
  start: string;
  end: string;
  place: string;
  priceInr: number;
  capacity: number;
  teamSize?: string;
  prizePool?: string;
  certificateAvailable?: boolean;
  about: string;
  tags?: string[];
}): EventRecord {
  const s = store();
  const baseSlug = input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `event-${Date.now()}`;
  const slug = s.events.some((e) => e.slug === baseSlug) ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;
  const ev: EventRecord = {
    id: `ev-${Date.now().toString(36)}`,
    slug,
    title: input.title.trim(),
    subtitle: (input.subtitle || input.about).slice(0, 160),
    category: input.category,
    mode: input.mode,
    template: input.template ?? 'hackathon-pro',
    orgId: 'org-custom',
    orgName: input.orgName.trim() || 'Verified Organizer',
    orgVerified: true,
    start: input.start,
    end: input.end,
    timezone: 'Asia/Kolkata',
    place: input.place.trim() || (input.mode === 'online' ? 'Online' : 'Venue TBA'),
    priceInr: Math.max(0, Number(input.priceInr) || 0),
    capacity: Math.max(0, Math.floor(Number(input.capacity) || 0)),
    registeredCount: 0,
    teamSize: input.teamSize || 'Solo',
    prizePool: input.prizePool || (input.certificateAvailable ? 'Certificate' : 'Learning & Networking'),
    certificateAvailable: Boolean(input.certificateAvailable),
    coverGradient: 'from-[#0f172a] via-[#1e40af] to-[#2563eb]',
    tags: input.tags?.length ? input.tags : [input.category],
    about: input.about.trim(),
    highlights: [
      input.priceInr > 0 ? `Student pass ₹${input.priceInr}` : 'Free registration',
      input.certificateAvailable ? 'Verified certificate issued' : 'Interactive session',
      `Mode: ${input.mode.replace('_', ' ')}`,
    ],
    agenda: [{ time: 'Session Start', title: input.title.trim() }],
    speakers: [],
    faqs: [],
  };
  s.events.unshift(ev);
  return ev;
}

export function listRegistrations(): EventRegistration[] {
  return store().registrations;
}

export function registerForEvent(input: {
  eventId: string;
  participantName: string;
  participantEmail: string;
}): { ok: true; registration: EventRegistration } | { ok: false; error: string; status: number } {
  const s = store();
  const ev = s.events.find((e) => e.id === input.eventId || e.slug === input.eventId);
  if (!ev) { return { ok: false, error: 'Event not found.', status: 404 }; }

  const email = input.participantEmail.trim().toLowerCase();
  const existing = s.registrations.find((r) => r.eventId === ev.id && r.participantEmail === email);
  if (existing) { return { ok: true, registration: existing }; }

  const isFull = ev.capacity > 0 && ev.registeredCount >= ev.capacity;
  const token = `SYL-${randomBytes(4).toString('hex').toUpperCase()}`;
  const reg: EventRegistration = {
    id: `reg-${Date.now().toString(36)}`,
    eventId: ev.id,
    eventSlug: ev.slug,
    eventTitle: ev.title,
    eventStart: ev.start,
    eventPlace: ev.place,
    orgName: ev.orgName,
    participantName: input.participantName.trim() || 'Student',
    participantEmail: email,
    ticketLabel: ev.priceInr > 0 ? 'Student Pass' : 'Free Entry Pass',
    priceInr: ev.priceInr,
    passToken: token,
    status: isFull ? 'waitlisted' : 'confirmed',
    paymentStatus: ev.priceInr > 0 ? 'paid' : 'not_required',
    registeredAt: new Date().toISOString(),
  };

  if (!isFull) { ev.registeredCount += 1; }
  s.registrations.unshift(reg);
  return { ok: true, registration: reg };
}

export function listOrganizations(): EventOrg[] {
  return store().orgs;
}

export function createOrganization(input: {
  name: string;
  type: OrganizationType;
  email: string;
  city: string;
  website?: string;
  description: string;
}): EventOrg {
  const s = store();
  const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `org-${Date.now()}`;
  const org: EventOrg = {
    id: `org-${Date.now().toString(36)}`,
    slug,
    name: input.name.trim(),
    type: input.type,
    email: input.email.trim().toLowerCase(),
    city: input.city.trim(),
    website: input.website?.trim() ?? '',
    description: input.description.trim(),
    verified: false,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
  };
  s.orgs.unshift(org);
  return org;
}

export function listCertificates(): EventCertificate[] {
  return store().certificates;
}

export function getCertificate(certificateId: string): EventCertificate | null {
  const key = certificateId.trim().toUpperCase();
  return store().certificates.find((c) => c.certificateId.toUpperCase() === key) ?? null;
}

export function getLeaderboard(eventSlug: string): EventLeaderboardState {
  const s = store();
  const key = eventSlug.trim().toLowerCase();
  if (!s.leaderboards[key]) {
    s.leaderboards[key] = {
      eventSlug: key,
      frozen: false,
      resultsPublished: false,
      updatedAt: new Date().toISOString(),
      entries: [],
    };
  }
  const lb = s.leaderboards[key];
  lb.entries.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return lb;
}

export function submitLeaderboardScore(
  eventSlug: string,
  input: { name: string; college: string; track: string; round: string; score: number },
): EventLeaderboardState {
  const lb = getLeaderboard(eventSlug);
  const rankMap = new Map<string, number>();
  lb.entries.forEach((e, i) => rankMap.set(e.name.toLowerCase(), i + 1));

  const now = new Date().toISOString();
  const existing = lb.entries.find((e) => e.name.toLowerCase() === input.name.toLowerCase());
  if (existing) {
    existing.prevRank = rankMap.get(input.name.toLowerCase()) ?? existing.prevRank;
    existing.score = input.score;
    existing.college = input.college;
    existing.track = input.track;
    existing.round = input.round;
    existing.updatedAt = now;
  } else {
    lb.entries.push({
      id: `lb-${Date.now().toString(36)}`,
      name: input.name,
      college: input.college,
      track: input.track,
      round: input.round,
      score: input.score,
      prevRank: lb.entries.length + 1,
      updatedAt: now,
    });
  }
  lb.entries.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  lb.updatedAt = now;
  return lb;
}

export function toggleLeaderboardState(
  eventSlug: string,
  action: 'freeze' | 'unfreeze' | 'publish_results',
): EventLeaderboardState {
  const lb = getLeaderboard(eventSlug);
  if (action === 'freeze') { lb.frozen = true; }
  if (action === 'unfreeze') { lb.frozen = false; }
  if (action === 'publish_results') {
    lb.resultsPublished = true;
    lb.frozen = true;
  }
  lb.updatedAt = new Date().toISOString();
  return lb;
}

export function getGlobalLeaderboards() {
  const s = store();
  const globalPoints = new Map<string, { name: string; college: string; points: number; events: number }>();
  const collegePoints = new Map<string, { college: string; points: number; participants: number }>();

  for (const lb of Object.values(s.leaderboards)) {
    const sorted = [...lb.entries].sort((a, b) => b.score - a.score);
    sorted.forEach((e, idx) => {
      const award = idx === 0 ? 500 : idx === 1 ? 250 : idx === 2 ? 150 : idx < 10 ? 100 : 10;
      const gKey = e.name.toLowerCase();
      const prevG = globalPoints.get(gKey) ?? { name: e.name, college: e.college, points: 0, events: 0 };
      prevG.points += award;
      prevG.events += 1;
      globalPoints.set(gKey, prevG);

      const cKey = e.college.toLowerCase();
      const prevC = collegePoints.get(cKey) ?? { college: e.college, points: 0, participants: 0 };
      prevC.points += award;
      prevC.participants += 1;
      collegePoints.set(cKey, prevC);
    });
  }

  return {
    global: [...globalPoints.values()].sort((a, b) => b.points - a.points),
    colleges: [...collegePoints.values()].sort((a, b) => b.points - a.points),
    activeEvents: Object.values(s.leaderboards).map((lb) => {
      const ev = s.events.find((x) => x.slug === lb.eventSlug);
      return {
        slug: lb.eventSlug,
        title: ev?.title ?? lb.eventSlug,
        category: ev?.category ?? 'Competition',
        entriesCount: lb.entries.length,
        frozen: lb.frozen,
        resultsPublished: lb.resultsPublished,
        updatedAt: lb.updatedAt,
      };
    }),
  };
}
