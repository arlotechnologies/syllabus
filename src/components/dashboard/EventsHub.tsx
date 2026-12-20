'use client';

import {
  EVENT_CATEGORIES,
  type EventCertificate,
  type EventRecord,
  type EventRegistration,
} from '@/lib/eventsV2';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  CalendarPlus,
  Clock,
  MapPin,
  QrCode,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, downloadText } from './pageKit';
import { Btn, Card, PageHeader, Pill, Progress, Tabs, cx } from './ui';

type Tab = 'explore' | 'registrations' | 'saved' | 'past' | 'certificates';

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

function countdownLabel(startIso: string, endIso: string) {
  const now = Date.now();
  const s = new Date(startIso).getTime();
  const e = new Date(endIso).getTime();
  if (now >= s && now <= e) { return 'Live now'; }
  if (now > e) { return 'Ended'; }
  const hrs = Math.round((s - now) / 3_600_000);
  if (hrs < 48) { return `Starts in ${Math.max(1, hrs)}h`; }
  return `Starts in ${Math.round(hrs / 24)}d`;
}

function buildIcs(ev: { id: string; title: string; start: string; end: string; place: string; about: string }) {
  const z = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (t: string) => t.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Syllabus//Events//EN', 'BEGIN:VEVENT',
    `UID:${ev.id}@syllabus`, `DTSTAMP:${z(new Date().toISOString())}`,
    `DTSTART:${z(ev.start)}`, `DTEND:${z(ev.end)}`,
    `SUMMARY:${esc(ev.title)}`, `LOCATION:${esc(ev.place)}`, `DESCRIPTION:${esc(ev.about)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}

function googleCalUrl(ev: { title: string; start: string; end: string; place: string; about: string }) {
  const z = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title)}&dates=${z(ev.start)}/${z(ev.end)}&details=${encodeURIComponent(ev.about)}&location=${encodeURIComponent(ev.place)}`;
}

/** Deterministic SVG QR-like visual for opaque pass tokens. */
function PassQrVisual({ token }: { token: string }) {
  let seed = 0;
  for (let i = 0; i < token.length; i++) { seed = (seed * 31 + token.charCodeAt(i)) >>> 0; }
  const cells: boolean[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      cells.push(corner ? (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1) || r === 0 || r === 2 || c === 0 || c === 2 || r === 6 || r === 8 || c === 6 || c === 8 : (seed & 1) === 1);
    }
  }
  return (
    <div className="mx-auto grid size-36 grid-cols-9 gap-0.5 rounded-xl border border-stroke-3 bg-white p-2.5 shadow-2xs" aria-label={`Pass token ${token}`}>
      {cells.map((on, i) => (
        <span key={i} className={on ? 'rounded-[1px] bg-slate-900' : 'bg-transparent'} />
      ))}
    </div>
  );
}

export default function EventsHub() {
  const [tab, setTab] = useState<Tab>('explore');
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [certs, setCerts] = useState<EventCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState('all');
  const [price, setPrice] = useState('all');
  const [certOnly, setCertOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') { return []; }
    try { return JSON.parse(window.localStorage.getItem('syllabus-events-saved') ?? '[]') as string[]; } catch { return []; }
  });

  const [regTarget, setRegTarget] = useState<EventRecord | null>(null);
  const [partName, setPartName] = useState('Aarav Sharma');
  const [partEmail, setPartEmail] = useState('student@syllabus.edu');
  const [activePass, setActivePass] = useState<EventRegistration | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, rgRes] = await Promise.all([
        fetch('/api/events-v2', { cache: 'no-store' }),
        fetch('/api/events-v2/register', { cache: 'no-store' }),
      ]);
      const evData = (await evRes.json()) as { events?: EventRecord[]; certificates?: EventCertificate[] };
      const rgData = (await rgRes.json()) as { registrations?: EventRegistration[] };
      setEvents(evData.events ?? []);
      setCerts(evData.certificates ?? []);
      setRegistrations(rgData.registrations ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadAll(); }, [loadAll]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { window.localStorage.setItem('syllabus-events-saved', JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const featured = useMemo(() => events.find((e) => e.featured) ?? events[0], [events]);

  const filtered = useMemo(() => {
    const now = Date.now();
    const query = q.trim().toLowerCase();
    return events.filter((e) => {
      const ended = new Date(e.end).getTime() < now;
      if (tab === 'explore' && ended) { return false; }
      if (tab === 'past' && !ended) { return false; }
      if (tab === 'saved' && !savedIds.includes(e.id)) { return false; }
      if (category !== 'All' && e.category !== category) { return false; }
      if (mode !== 'all' && e.mode !== mode) { return false; }
      if (price === 'free' && e.priceInr > 0) { return false; }
      if (price === 'paid' && e.priceInr === 0) { return false; }
      if (certOnly && !e.certificateAvailable) { return false; }
      if (!query) { return true; }
      return `${e.title} ${e.orgName} ${e.place} ${e.tags.join(' ')}`.toLowerCase().includes(query);
    });
  }, [events, tab, savedIds, category, mode, price, certOnly, q]);

  const submitRegistration = async () => {
    if (!regTarget) { return; }
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/events-v2/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: regTarget.id, participantName: partName, participantEmail: partEmail }),
      });
      const data = (await res.json()) as { registration?: EventRegistration; error?: string };
      if (!res.ok || !data.registration) {
        setMsg(data.error || 'Registration failed.');
        return;
      }
      setRegTarget(null);
      setActivePass(data.registration);
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Syllabus Events"
        title="Events and workshops"
        sub="Discover hackathons, workshops, competitions and career-building opportunities from verified organizations."
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn variant="outline" size="sm" onClick={() => setTab('registrations')}>
              <QrCode className="size-4" /> My registrations ({registrations.length})
            </Btn>
            <Btn variant="outline" size="sm" href="/events/leaderboards">
              Leaderboards
            </Btn>
            <Link
              href="/organizations"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-[#1d4ed8] hover:to-[#1e40af]">
              For Organizations <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        }
      />

      {/* Featured Event Banner */}
      {featured && tab === 'explore' && (
        <section className={cx('relative overflow-hidden rounded-3xl bg-gradient-to-r p-6 text-white shadow-lg md:p-8', featured.coverGradient)}>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase backdrop-blur-xs">
                <Sparkles className="size-3.5" /> Featured Event
              </span>
              <h2 className="text-heading-4 font-semibold text-white">{featured.title}</h2>
              <p className="text-sm text-white/85">{featured.subtitle}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-white/90">
                <span>{featured.prizePool}</span>
                <span>·</span>
                <span>Teams: {featured.teamSize}</span>
                <span>·</span>
                <span>{featured.registeredCount}/{featured.capacity || '∞'} registered</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href={`/events/${featured.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-blue-50">
                Explore event <ArrowRight className="size-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setRegTarget(featured)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20">
                Quick Register
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Navigation Tabs */}
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'explore', label: 'Explore' },
          { id: 'registrations', label: `My registrations (${registrations.length})` },
          { id: 'saved', label: `Saved (${savedIds.length})` },
          { id: 'past', label: 'Past events' },
          { id: 'certificates', label: `My certificates (${certs.length})` },
        ]}
      />

      {(tab === 'explore' || tab === 'saved' || tab === 'past') && (
        <>
          {/* Search + Category Chips + Advanced Filters */}
          <Card className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <label className="relative flex-1">
                <Search className="text-secondary/40 pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search events, skills, or verified organizations…"
                  className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-[#f8fafc] py-2.5 pr-4 pl-10 outline-none focus:border-blue-500 focus:bg-white"
                />
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                <select aria-label="Mode" value={mode} onChange={(e) => setMode(e.target.value)} className="rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-secondary">
                  <option value="all">Mode: All</option>
                  <option value="online">Online</option>
                  <option value="in_person">In person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
                <select aria-label="Price" value={price} onChange={(e) => setPrice(e.target.value)} className="rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-secondary">
                  <option value="all">Price: Any</option>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                </select>
                <button
                  type="button"
                  onClick={() => setCertOnly((v) => !v)}
                  className={cx('cursor-pointer rounded-full px-3.5 py-2 font-medium transition', certOnly ? 'bg-blue-600 text-white' : 'border border-stroke-3 bg-white text-secondary/75')}>
                  Certificate included
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-stroke-4 pt-3">
              {(['All', ...EVENT_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cx(
                    'cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition',
                    category === c ? 'bg-secondary text-white' : 'bg-[#f1f5f9] text-secondary/75 hover:bg-blue-50 hover:text-blue-700',
                  )}>
                  {c}
                </button>
              ))}
            </div>
          </Card>

          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-3xl border border-stroke-3 bg-slate-100/80" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="py-12 text-center">
              <p className="text-tagline-1 font-medium text-secondary">No events match your filters.</p>
              <Btn variant="ghost" className="mt-3" onClick={() => { setQ(''); setCategory('All'); setMode('all'); setPrice('all'); setCertOnly(false); }}>
                Reset filters
              </Btn>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((ev) => {
                const isSaved = savedIds.includes(ev.id);
                const pct = ev.capacity > 0 ? Math.min(100, Math.round((ev.registeredCount / ev.capacity) * 100)) : 0;
                const ended = new Date(ev.end).getTime() < Date.now();
                return (
                  <article key={ev.id} className="group flex flex-col overflow-hidden rounded-3xl border border-stroke-3 bg-white shadow-1 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-2">
                    <div className={cx('relative flex h-36 flex-col justify-between bg-gradient-to-br p-4 text-white', ev.coverGradient)}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                          {ev.category}
                        </span>
                        <button
                          type="button"
                          aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
                          onClick={() => toggleSave(ev.id)}
                          className="cursor-pointer rounded-full bg-black/25 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/40">
                          {isSaved ? <BookmarkCheck className="size-4 text-amber-300" /> : <Bookmark className="size-4" />}
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/90">
                        <span>{ev.mode.replace('_', ' ')}</span>
                        <span className="rounded-full bg-black/25 px-2.5 py-0.5">{countdownLabel(ev.start, ev.end)}</span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div>
                        <h3 className="text-tagline-1 line-clamp-1 font-semibold text-secondary">{ev.title}</h3>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-secondary/70">
                          {ev.orgName} {ev.orgVerified && <BadgeCheck className="size-3.5 text-blue-600" />}
                        </p>
                      </div>

                      <div className="space-y-1 text-xs text-secondary/70">
                        <p className="flex items-center gap-1.5"><Clock className="size-3.5 shrink-0" /> {fmtWhen(ev.start)}</p>
                        <p className="flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0" /> <span className="line-clamp-1">{ev.place}</span></p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Pill tone={ev.priceInr === 0 ? 'green' : 'cyan'}>{ev.priceInr === 0 ? 'Free' : `₹${ev.priceInr}`}</Pill>
                        {ev.certificateAvailable && <Pill tone="violet"><Award className="size-3" /> Certificate</Pill>}
                        <Pill tone="gray"><Users className="size-3" /> {ev.teamSize}</Pill>
                      </div>

                      {ev.capacity > 0 && (
                        <div className="space-y-1">
                          <Progress value={pct} />
                          <p className="text-[11px] text-secondary/60">{Math.max(0, ev.capacity - ev.registeredCount)} seats remaining of {ev.capacity}</p>
                        </div>
                      )}

                      <div className="mt-auto flex items-center gap-2 pt-2">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="inline-flex flex-1 items-center justify-center rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-xs font-semibold text-secondary hover:border-blue-400 hover:text-blue-700">
                          View event
                        </Link>
                        {!ended && (
                          <button
                            type="button"
                            onClick={() => setRegTarget(ev)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white hover:from-[#1d4ed8] hover:to-[#1e40af]">
                            Register
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'registrations' && (
        <div className="space-y-3">
          {registrations.length === 0 ? (
            <Card className="py-12 text-center">
              <p className="text-tagline-1 font-medium text-secondary">No registrations yet.</p>
              <Btn variant="primary" className="mt-3" onClick={() => setTab('explore')}>Explore events</Btn>
            </Card>
          ) : (
            registrations.map((r) => (
              <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-tagline-1 font-semibold text-secondary">{r.eventTitle}</p>
                  <p className="text-xs text-secondary/70">{r.orgName} · {fmtWhen(r.eventStart)} · {r.eventPlace}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Pill tone={r.status === 'confirmed' ? 'green' : 'yellow'}>{r.status}</Pill>
                    <Pill tone="cyan">{r.ticketLabel}</Pill>
                    <Pill tone="gray">Pass: {r.passToken}</Pill>
                  </div>
                </div>
                <Btn variant="outline" size="sm" onClick={() => setActivePass(r)}>
                  <QrCode className="size-4" /> View Digital Pass
                </Btn>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'certificates' && (
        <div className="grid gap-4 md:grid-cols-2">
          {certs.map((c) => (
            <Card key={c.certificateId} className="flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <Pill tone="green"><Award className="size-3" /> {c.type} Certificate</Pill>
                <h3 className="text-tagline-1 mt-2 font-semibold text-secondary">{c.eventTitle}</h3>
                <p className="text-xs text-secondary/70">Issued by {c.orgName} · {c.issuedAt}</p>
                <p className="font-mono text-[11px] text-secondary/55">{c.certificateId}</p>
              </div>
              <Link
                href={`/verify/certificate/${c.certificateId}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                Verify certificate <ArrowRight className="size-3.5" />
              </Link>
            </Card>
          ))}
        </div>
      )}

      {/* Registration Modal */}
      {regTarget && (
        <Modal title={`Register: ${regTarget.title}`} onClose={() => setRegTarget(null)}>
          <div className="space-y-4">
            <p className="text-xs text-secondary/70">
              {fmtWhen(regTarget.start)} · {regTarget.place} · <strong>{regTarget.priceInr === 0 ? 'Free' : `₹${regTarget.priceInr}`}</strong>
            </p>
            <label className="block text-xs font-medium text-secondary">
              Full name
              <input value={partName} onChange={(e) => setPartName(e.target.value)} className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2 text-sm" />
            </label>
            <label className="block text-xs font-medium text-secondary">
              Email address
              <input type="email" value={partEmail} onChange={(e) => setPartEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2 text-sm" />
            </label>
            {msg && <p className="rounded-xl bg-[#ffe4dc] px-3 py-2 text-xs text-[#b3361a]">{msg}</p>}
            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <div className="flex gap-2">
                <Btn variant="ghost" size="sm" onClick={() => downloadText(`${regTarget.slug}.ics`, buildIcs(regTarget))}>
                  <CalendarPlus className="size-3.5" /> .ics
                </Btn>
                <a href={googleCalUrl(regTarget)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 self-center text-xs font-semibold text-blue-700 hover:underline">
                  <CalendarDays className="size-3.5" /> Google Cal
                </a>
              </div>
              <div className="flex gap-2">
                <Btn variant="ghost" onClick={() => setRegTarget(null)}>Cancel</Btn>
                <Btn variant="primary" disabled={busy} onClick={submitRegistration}>
                  {busy ? 'Confirming…' : 'Confirm Registration'}
                </Btn>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Digital Event Pass Modal */}
      {activePass && (
        <Modal title="Syllabus Digital Event Pass" onClose={() => setActivePass(null)}>
          <div className="space-y-4 rounded-2xl border border-blue-200 bg-gradient-to-b from-blue-50/70 to-white p-6 text-center">
            <p className="text-[11px] font-bold tracking-widest text-blue-700 uppercase">Syllabus Events Pass</p>
            <h3 className="text-heading-6 font-semibold text-secondary">{activePass.eventTitle}</h3>
            <p className="text-xs text-secondary/70">{activePass.participantName} · {activePass.ticketLabel}</p>
            <PassQrVisual token={activePass.passToken} />
            <p className="font-mono text-sm font-bold tracking-wider text-secondary">{activePass.passToken}</p>
            <p className="text-xs text-secondary/65">{fmtWhen(activePass.eventStart)} · {activePass.eventPlace}</p>
            <Pill tone={activePass.status === 'confirmed' ? 'green' : 'yellow'}>
              {activePass.status === 'confirmed' ? 'Confirmed ✓' : 'Waitlisted'}
            </Pill>
            <p className="text-[10px] text-secondary/50">QR token contains no raw personal information.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
