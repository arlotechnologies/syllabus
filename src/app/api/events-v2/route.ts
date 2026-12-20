import { EVENT_CATEGORIES, type EventCategory, type EventMode, type EventTemplate } from '@/lib/eventsV2';
import { createRateLimiter } from '@/lib/server/ai';
import { createEvent, listCertificates, listEvents } from '@/lib/server/eventsStore';
import { fail, json, readJson } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
const limited = createRateLimiter(20);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') ?? 'All';
  const mode = searchParams.get('mode') ?? 'all';
  const price = searchParams.get('price') ?? 'all';
  const certOnly = searchParams.get('certificate') === 'true';
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const events = listEvents().filter((e) => {
    if (category !== 'All' && e.category !== category) { return false; }
    if (mode !== 'all' && e.mode !== mode) { return false; }
    if (price === 'free' && e.priceInr > 0) { return false; }
    if (price === 'paid' && e.priceInr === 0) { return false; }
    if (certOnly && !e.certificateAvailable) { return false; }
    if (!q) { return true; }
    return `${e.title} ${e.subtitle} ${e.orgName} ${e.place} ${e.tags.join(' ')}`.toLowerCase().includes(q);
  });

  return json({ success: true, events, certificates: listCertificates() });
}

export async function POST(request: Request) {
  if (limited(request)) { return fail('Too many requests. Wait a minute.', 429); }
  const b = await readJson<{
    title?: string;
    subtitle?: string;
    category?: EventCategory;
    mode?: EventMode;
    template?: EventTemplate;
    orgName?: string;
    start?: string;
    end?: string;
    place?: string;
    priceInr?: number;
    capacity?: number;
    teamSize?: string;
    prizePool?: string;
    certificateAvailable?: boolean;
    about?: string;
  }>(request);

  if (!b?.title || b.title.trim().length < 3 || !b.start || !b.end) {
    return fail('Provide event title, start date, and end date.', 400);
  }
  if (!(new Date(b.end) > new Date(b.start))) {
    return fail('End time must be after start time.', 400);
  }
  const category: EventCategory = EVENT_CATEGORIES.includes(b.category as EventCategory) ? (b.category as EventCategory) : 'Workshop';
  const mode: EventMode = b.mode === 'in_person' || b.mode === 'hybrid' ? b.mode : 'online';

  const event = createEvent({
    title: b.title,
    subtitle: b.subtitle,
    category,
    mode,
    template: b.template,
    orgName: b.orgName ?? 'Verified Organizer',
    start: b.start,
    end: b.end,
    place: b.place ?? '',
    priceInr: Number(b.priceInr) || 0,
    capacity: Number(b.capacity) || 0,
    teamSize: b.teamSize,
    prizePool: b.prizePool,
    certificateAvailable: b.certificateAvailable,
    about: b.about ?? '',
  });
  return json({ success: true, event });
}
