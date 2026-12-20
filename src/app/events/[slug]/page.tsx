import { TEMPLATE_LABELS } from '@/lib/eventsV2';
import { getEventBySlug } from '@/lib/server/eventsStore';
import { ArrowLeft, Award, BadgeCheck, CalendarDays, Clock, MapPin, Users } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = getEventBySlug(slug);
  if (!ev) { notFound(); }

  const pct = ev.capacity > 0 ? Math.min(100, Math.round((ev.registeredCount / ev.capacity) * 100)) : 0;

  return (
    <main className="main-container py-28 md:py-32 space-y-8">
      <Link href="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
        <ArrowLeft className="size-4" /> Back to all events
      </Link>

      {/* Event Studio Hero */}
      <section className={`overflow-hidden rounded-3xl bg-gradient-to-br p-8 text-white shadow-lg md:p-12 ${ev.coverGradient}`}>
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-xs">{ev.category}</span>
            <span className="rounded-full bg-white/15 px-3 py-1">{ev.mode.replace('_', ' ')}</span>
            <span className="rounded-full bg-black/25 px-3 py-1">Template: {TEMPLATE_LABELS[ev.template]}</span>
          </div>
          <h1 className="text-heading-2 font-semibold text-white">{ev.title}</h1>
          <p className="text-base text-white/85">{ev.subtitle}</p>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-white/95">
            Hosted by {ev.orgName} {ev.orgVerified && <BadgeCheck className="size-4 text-sky-300" />}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-3xl border border-stroke-3 bg-white p-6 space-y-3">
            <h2 className="text-heading-6 font-semibold text-secondary">About this event</h2>
            <p className="text-sm leading-relaxed text-secondary/80">{ev.about}</p>
            <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
              {ev.highlights.map((h) => (
                <div key={h} className="rounded-2xl bg-[#f8fafc] px-4 py-2.5 text-xs font-medium text-secondary">
                  ✓ {h}
                </div>
              ))}
            </div>
          </section>

          {ev.agenda.length > 0 && (
            <section className="rounded-3xl border border-stroke-3 bg-white p-6 space-y-3">
              <h2 className="text-heading-6 font-semibold text-secondary">Agenda</h2>
              <div className="space-y-2.5">
                {ev.agenda.map((a, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f8fafc] px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-secondary">{a.title}</p>
                      {a.speaker && <p className="text-xs text-secondary/65">Speaker: {a.speaker}</p>}
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700">{a.time}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {ev.speakers.length > 0 && (
            <section className="rounded-3xl border border-stroke-3 bg-white p-6 space-y-3">
              <h2 className="text-heading-6 font-semibold text-secondary">Speakers &amp; Judges</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {ev.speakers.map((sp) => (
                  <div key={sp.name} className="rounded-2xl border border-stroke-4 bg-[#f8fafc] p-4">
                    <p className="font-semibold text-secondary">{sp.name}</p>
                    <p className="text-xs text-secondary/70">{sp.role} · {sp.org}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {ev.faqs.length > 0 && (
            <section className="rounded-3xl border border-stroke-3 bg-white p-6 space-y-3">
              <h2 className="text-heading-6 font-semibold text-secondary">FAQ</h2>
              <div className="space-y-2.5">
                {ev.faqs.map((f, i) => (
                  <div key={i} className="rounded-2xl bg-[#f8fafc] p-4">
                    <p className="text-sm font-semibold text-secondary">{f.q}</p>
                    <p className="mt-1 text-xs text-secondary/75">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-4 rounded-3xl border border-blue-200 bg-white p-6 shadow-1">
            <div className="flex items-center justify-between">
              <span className="text-heading-5 font-semibold text-secondary">{ev.priceInr === 0 ? 'Free' : `₹${ev.priceInr}`}</span>
              {ev.certificateAvailable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                  <Award className="size-3.5" /> Certificate
                </span>
              )}
            </div>

            <div className="space-y-2.5 text-xs text-secondary/80">
              <p className="flex items-center gap-2"><CalendarDays className="size-4 text-blue-600" /> {new Date(ev.start).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
              <p className="flex items-center gap-2"><Clock className="size-4 text-blue-600" /> Timezone: {ev.timezone}</p>
              <p className="flex items-center gap-2"><MapPin className="size-4 text-blue-600" /> {ev.place}</p>
              <p className="flex items-center gap-2"><Users className="size-4 text-blue-600" /> Team size: {ev.teamSize}</p>
            </div>

            {ev.capacity > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-secondary/65">{ev.registeredCount} of {ev.capacity} seats filled</p>
              </div>
            )}

            <Link
              href="/dashboard/student/events"
              className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-[#1d4ed8] hover:to-[#1e40af]">
              Register &amp; Get QR Pass
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/events/${ev.slug}/leaderboard`}
                className="inline-flex items-center justify-center rounded-full border border-stroke-3 bg-white px-3 py-2 text-xs font-semibold text-secondary hover:border-blue-400">
                Leaderboard
              </Link>
              <Link
                href={`/events/${ev.slug}/live`}
                className="inline-flex items-center justify-center rounded-full border border-stroke-3 bg-white px-3 py-2 text-xs font-semibold text-secondary hover:border-blue-400">
                Live Display
              </Link>
            </div>
            <p className="text-center text-[11px] text-secondary/55">
              Private meeting links and check-in tokens are issued only to confirmed participants.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
