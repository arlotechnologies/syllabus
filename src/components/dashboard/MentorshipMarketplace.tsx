'use client';

import {
  ALL_INDUSTRIES,
  DEFAULT_COMMISSION_PCT,
  MENTOR_BADGE_META,
  PRIMARY_CATEGORIES,
  calcCommission,
  formatInrFromMinor,
  type MentorService,
  type MentorshipBookingRecord,
  type PublicMentor,
} from '@/lib/mentorship';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Globe,
  Search,
  Star,
  Video,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Modal } from './pageKit';
import { Avatar, Btn, Card, PageHeader, Pill, Tabs, cx } from './ui';

const SLOTS = [
  'Today, 6:30 PM IST',
  'Tomorrow, 11:00 AM IST',
  'Tomorrow, 5:00 PM IST',
  'This Friday, 6:00 PM IST',
  'This Saturday, 10:30 AM IST',
];

const BOOKING_TONE = {
  requested: 'yellow',
  confirmed: 'green',
  completed: 'cyan',
  declined: 'red',
  cancelled: 'gray',
  expired: 'gray',
  no_show: 'red',
} as const;

const PAYMENT_TONE = {
  not_required: 'gray',
  pending: 'yellow',
  paid: 'green',
  failed: 'red',
  refund_pending: 'yellow',
  refunded: 'cyan',
  partially_refunded: 'cyan',
  disputed: 'red',
} as const;

const PAYOUT_TONE = {
  not_eligible: 'gray',
  pending: 'yellow',
  processing: 'cyan',
  settled: 'green',
  failed: 'red',
  on_hold: 'red',
  reversed: 'red',
} as const;

export default function MentorshipMarketplace({ embedded = false }: { embedded?: boolean }) {
  const [tab, setTab] = useState<'explore' | 'sessions'>('explore');
  const [mentors, setMentors] = useState<PublicMentor[]>([]);
  const [bookings, setBookings] = useState<MentorshipBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [price, setPrice] = useState('all');
  const [industry, setIndustry] = useState('all');
  const [language, setLanguage] = useState('all');
  const [exp, setExp] = useState('all');
  const [sort, setSort] = useState('recommended');

  const [bookingMentor, setBookingMentor] = useState<PublicMentor | null>(null);
  const [selectedService, setSelectedService] = useState<MentorService | null>(null);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [studentName, setStudentName] = useState('Student');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const loadMentors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        category,
        price,
        industry,
        language,
        experience: exp,
        sort,
      });
      const res = await fetch(`/api/mentorship/mentors?${params.toString()}`, { cache: 'no-store' });
      const data = (await res.json()) as { mentors?: PublicMentor[] };
      setMentors(data.mentors ?? []);
    } finally {
      setLoading(false);
    }
  }, [q, category, price, industry, language, exp, sort]);

  const loadBookings = useCallback(async () => {
    try {
      const res = await fetch('/api/mentorship/bookings', { cache: 'no-store' });
      const data = (await res.json()) as { bookings?: MentorshipBookingRecord[] };
      setBookings(data.bookings ?? []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { void loadMentors(); }, [loadMentors]);
  useEffect(() => { void loadBookings(); }, [loadBookings]);

  const openBook = (m: PublicMentor) => {
    setBookingMentor(m);
    setSelectedService(m.services[0] ?? null);
    setSlot(m.nextAvailable || SLOTS[0]);
    setNotes('');
  };

  const submitBooking = async () => {
    if (!bookingMentor || !selectedService) { return; }
    setBusy(true);
    try {
      const res = await fetch('/api/mentorship/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mentorId: bookingMentor.id,
          serviceId: selectedService.id,
          scheduledSlot: slot,
          studentName: studentName.trim() || 'Student',
          studentNotes: notes,
        }),
      });
      const data = (await res.json()) as { booking?: MentorshipBookingRecord; error?: string };
      if (res.ok && data.booking) {
        setToast(`Session requested with ${bookingMentor.name} (${formatInrFromMinor(data.booking.priceMinor)}).`);
        setBookingMentor(null);
        await loadBookings();
        setTab('sessions');
      } else {
        setToast(data.error || 'Could not create booking.');
      }
    } finally {
      setBusy(false);
    }
  };

  const bookingAction = async (id: string, action: 'confirm' | 'decline' | 'complete' | 'cancel' | 'review', rating?: number) => {
    await fetch('/api/mentorship/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, rating, comment: action === 'review' ? 'Great verified mentorship session!' : undefined }),
    });
    await loadBookings();
    await loadMentors();
  };

  const fin = selectedService ? calcCommission(selectedService.priceMinor, DEFAULT_COMMISSION_PCT) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Syllabus Mentorship 2.0"
        title="Mentorship"
        sub="Book 1:1 free and paid sessions with verified industry experts across tech, core engineering, and business."
        actions={
          <div className="flex flex-wrap gap-2">
            {!embedded && (
              <Btn variant="outline" size="sm" href="/dashboard/admin/mentorship/applications">
                Admin Queue
              </Btn>
            )}
            <Link
              href="/mentor/apply"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
              Become a mentor <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        }
      />

      {toast && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-4" /> {toast}</span>
          <button type="button" onClick={() => setToast('')} className="cursor-pointer underline">Dismiss</button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'explore', label: `Explore mentors (${mentors.length})` },
            { id: 'sessions', label: `My sessions (${bookings.length})` },
          ]}
        />
        <Link href="/mentor/application-status" className="text-xs font-medium text-blue-700 hover:underline">
          Check mentor application status →
        </Link>
      </div>

      {tab === 'explore' && (
        <>
          {/* Search + Category + Advanced Filters */}
          <Card className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <label className="relative flex-1">
                <Search className="text-secondary/40 pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name, expertise, company, or role…"
                  className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-[#f8fafc] py-2.5 pr-4 pl-10 outline-none focus:border-blue-500 focus:bg-white"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...PRIMARY_CATEGORIES] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={cx(
                      'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                      category === c ? 'bg-secondary text-white' : 'bg-[#f1f5f9] text-secondary/75 hover:bg-blue-50 hover:text-blue-700',
                    )}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2.5 border-t border-stroke-4 pt-3 sm:grid-cols-2 lg:grid-cols-5">
              <select aria-label="Price" value={price} onChange={(e) => setPrice(e.target.value)} className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary">
                <option value="all">Price: Any</option>
                <option value="free">Free sessions</option>
                <option value="under500">Under ₹500</option>
                <option value="paid">Paid only</option>
              </select>
              <select aria-label="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary">
                <option value="all">Industry: All</option>
                {ALL_INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
              </select>
              <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary">
                <option value="all">Language: All</option>
                <option value="English">English</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
              </select>
              <select aria-label="Experience" value={exp} onChange={(e) => setExp(e.target.value)} className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary">
                <option value="all">Experience: All</option>
                <option value="student">Student mentor</option>
                <option value="early">Early career</option>
                <option value="experienced">Experienced (5+ yrs)</option>
              </select>
              <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary">
                <option value="recommended">Sort: Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="rating">Highest Rated</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </Card>

          {/* Mentor Grid */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-3xl border border-stroke-3 bg-slate-100/80" />
              ))}
            </div>
          ) : mentors.length === 0 ? (
            <Card className="py-12 text-center">
              <p className="text-tagline-1 font-medium text-secondary">No verified mentors match these filters.</p>
              <Btn variant="ghost" className="mt-3" onClick={() => { setQ(''); setCategory('All'); setPrice('all'); setIndustry('all'); setLanguage('all'); setExp('all'); }}>
                Reset filters
              </Btn>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {mentors.map((m) => {
                const minPrice = Math.min(...m.services.map((s) => s.priceMinor));
                return (
                  <Card key={m.id} className="flex flex-col justify-between gap-4 border-stroke-3 transition hover:border-blue-300">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <Avatar name={m.name} size="lg" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-tagline-1 font-semibold text-secondary">{m.name}</h3>
                            <BadgeCheck className="size-4 shrink-0 text-blue-600" aria-label="Syllabus Verified" />
                          </div>
                          <p className="text-xs font-medium text-secondary/80">{m.designation} · {m.organization}</p>
                          <p className="text-[11px] text-secondary/60">{m.yearsExperience} yrs experience · {m.industry}</p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {m.badges.slice(0, 3).map((b) => (
                          <Pill key={b} tone={MENTOR_BADGE_META[b].tone}>{MENTOR_BADGE_META[b].label}</Pill>
                        ))}
                      </div>

                      {/* Skills & Meta */}
                      <div className="flex flex-wrap gap-1.5">
                        {m.expertise.slice(0, 4).map((skill) => (
                          <span key={skill} className="rounded-md border border-stroke-4 bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-secondary/80">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary/70">
                        <span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" /> <strong className="text-secondary">{m.rating}</strong> ({m.completedSessions} sessions)</span>
                        <span className="inline-flex items-center gap-1"><Globe className="size-3.5" /> {m.languages.join(' · ')}</span>
                        <span className="inline-flex items-center gap-1"><Video className="size-3.5" /> {m.meetingPlatform}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f8fafc] px-3.5 py-2.5 text-xs">
                        <span className="font-semibold text-secondary">
                          From {formatInrFromMinor(minPrice)} <span className="font-normal text-secondary/60">/ session</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CalendarDays className="size-3.5" /> Next: {m.nextAvailable}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/mentors/${m.username}`}
                        className="inline-flex flex-1 items-center justify-center rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary transition hover:border-blue-400 hover:text-blue-700">
                        View profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => openBook(m)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
                        Book <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'sessions' && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <Card className="py-12 text-center">
              <p className="text-tagline-1 font-medium text-secondary">No mentorship sessions booked yet.</p>
              <Btn variant="primary" className="mt-3" onClick={() => setTab('explore')}>Explore verified mentors</Btn>
            </Card>
          ) : (
            bookings.map((b) => (
              <Card key={b.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-tagline-1 font-semibold text-secondary">{b.serviceTitle}</p>
                    <p className="text-xs text-secondary/70">
                      with <Link href={`/mentors/${b.mentorUsername}`} className="font-medium text-blue-700 hover:underline">{b.mentorName}</Link> · {b.scheduledSlot} · {b.durationMinutes} min · {b.meetingPlatform}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-secondary">{formatInrFromMinor(b.priceMinor)}</p>
                </div>

                {/* Independent Booking / Payment / Payout State Machines */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <Pill tone={BOOKING_TONE[b.bookingStatus]}>Booking: {b.bookingStatus.replace('_', ' ')}</Pill>
                  <Pill tone={PAYMENT_TONE[b.paymentStatus]}>Payment: {b.paymentStatus.replace('_', ' ')}</Pill>
                  <Pill tone={PAYOUT_TONE[b.payoutStatus]}>Payout: {b.payoutStatus.replace('_', ' ')}</Pill>
                  {b.priceMinor > 0 && (
                    <span className="text-[11px] text-secondary/60 self-center">
                      (Platform fee {b.commissionRatePct}%: {formatInrFromMinor(b.commissionMinor)} · Mentor net: {formatInrFromMinor(b.mentorEarningsMinor)})
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.bookingStatus === 'requested' && (
                    <>
                      <Btn variant="outline" size="sm" onClick={() => bookingAction(b.id, 'confirm')}>Simulate Mentor Accept</Btn>
                      <Btn variant="ghost" size="sm" onClick={() => bookingAction(b.id, 'cancel')}>Cancel</Btn>
                    </>
                  )}
                  {b.bookingStatus === 'confirmed' && (
                    <Btn variant="primary" size="sm" onClick={() => bookingAction(b.id, 'complete')}>Mark Completed</Btn>
                  )}
                  {b.bookingStatus === 'completed' && !b.reviewRating && (
                    <Btn variant="outline" size="sm" onClick={() => bookingAction(b.id, 'review', 5)}>Leave 5★ Review</Btn>
                  )}
                  {b.reviewRating && <Pill tone="yellow"><Star className="size-3 fill-amber-400" /> Reviewed {b.reviewRating}/5</Pill>}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Booking Modal */}
      {bookingMentor && selectedService && fin && (
        <Modal title={`Book session with ${bookingMentor.name}`} onClose={() => setBookingMentor(null)} wide>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-secondary">1. Select a mentorship service</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {bookingMentor.services.map((s) => {
                  const active = s.id === selectedService.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedService(s)}
                      className={cx(
                        'cursor-pointer rounded-2xl border p-3 text-left transition',
                        active ? 'border-blue-500 bg-blue-50/70' : 'border-stroke-3 bg-white hover:border-blue-300',
                      )}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-secondary">{s.title}</p>
                        <Pill tone={s.priceMinor === 0 ? 'green' : 'cyan'}>{formatInrFromMinor(s.priceMinor)}</Pill>
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-secondary/60">
                        <Clock className="size-3" /> {s.durationMinutes} min · {s.category}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-secondary">
                Your name
                <input
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-medium text-secondary">
                Select time slot ({bookingMentor.timezone})
                <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs">
                  {SLOTS.map((sl) => <option key={sl}>{sl}</option>)}
                </select>
              </label>
            </div>

            <label className="block text-xs font-medium text-secondary">
              Preparation notes / goals
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your target role, resume questions, or what you want to achieve in this session."
                className="mt-1 w-full rounded-xl border border-stroke-3 bg-white p-3 text-xs outline-none focus:border-blue-500"
              />
            </label>

            <div className="rounded-2xl border border-stroke-4 bg-[#f8fafc] p-3.5 text-xs space-y-1">
              <div className="flex justify-between"><span>Session fee</span><strong className="text-secondary">{formatInrFromMinor(fin.priceMinor)}</strong></div>
              {fin.priceMinor > 0 && (
                <>
                  <div className="flex justify-between text-secondary/70"><span>Syllabus commission ({fin.commissionRatePct}%)</span><span>{formatInrFromMinor(fin.commissionMinor)}</span></div>
                  <div className="flex justify-between text-secondary/70"><span>Mentor earnings (before taxes/PG fees)</span><span>{formatInrFromMinor(fin.mentorEarningsMinor)}</span></div>
                </>
              )}
              <p className="pt-1 text-[11px] text-secondary/60">
                {fin.priceMinor === 0 ? 'Free session — no payment required.' : 'Paid booking gateway snapshot (Razorpay Route eligible in production). Existing confirmed bookings retain original pricing.'}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => setBookingMentor(null)}>Cancel</Btn>
              <Btn variant="primary" disabled={busy} onClick={submitBooking}>
                {busy ? 'Booking…' : fin.priceMinor === 0 ? 'Confirm Free Booking' : `Request Paid Session (${formatInrFromMinor(fin.priceMinor)})`}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
