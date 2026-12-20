import { MENTOR_BADGE_META, formatInrFromMinor } from '@/lib/mentorship';
import { getPublicMentor } from '@/lib/server/mentorshipStore';
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, Globe, MapPin, Star, Video } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function PublicMentorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const mentor = await getPublicMentor(username);
  if (!mentor) { notFound(); }

  return (
    <main className="main-container py-28 md:py-32">
      <Link href="/mentors" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
        <ArrowLeft className="size-4" /> Back to verified mentors
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Profile */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 md:p-8">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-xl font-bold text-white">
                {mentor.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-heading-4 font-semibold text-secondary">{mentor.name}</h1>
                  <BadgeCheck className="size-5 text-blue-600" aria-label="Syllabus Verified" />
                </div>
                <p className="mt-0.5 text-sm font-medium text-secondary/80">{mentor.headline}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary/65">
                  <span>{mentor.designation} · {mentor.organization}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {mentor.city}, {mentor.country}</span>
                  <span className="inline-flex items-center gap-1"><Globe className="size-3.5" /> {mentor.languages.join(', ')}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {mentor.badges.map((b) => (
                <span key={b} title={MENTOR_BADGE_META[b].desc} className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  <BadgeCheck className="size-3.5" /> {MENTOR_BADGE_META[b].label}
                </span>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-[#f8fafc] p-4 text-center">
              <div>
                <p className="text-heading-5 font-semibold text-secondary">{mentor.rating}</p>
                <p className="text-xs text-secondary/60">Avg rating ({mentor.reviewCount})</p>
              </div>
              <div>
                <p className="text-heading-5 font-semibold text-secondary">{mentor.completedSessions}</p>
                <p className="text-xs text-secondary/60">Sessions completed</p>
              </div>
              <div>
                <p className="text-heading-5 font-semibold text-secondary">{mentor.mentorshipHours}h</p>
                <p className="text-xs text-secondary/60">Mentorship hours</p>
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-3xl border border-stroke-3 bg-white p-6">
            <h2 className="text-heading-6 font-semibold text-secondary">About</h2>
            <p className="text-sm leading-relaxed text-secondary/80">{mentor.bio}</p>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {mentor.expertise.map((e) => (
                <span key={e} className="rounded-lg border border-stroke-4 bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-secondary">
                  {e}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6">
            <h2 className="text-heading-6 font-semibold text-secondary">Education &amp; Certifications</h2>
            <div className="space-y-3 text-sm">
              {mentor.education.map((ed, i) => (
                <div key={i} className="rounded-2xl bg-[#f8fafc] p-3.5">
                  <p className="font-semibold text-secondary">{ed.degree} — {ed.specialization}</p>
                  <p className="text-xs text-secondary/70">{ed.institution} · Class of {ed.year}</p>
                </div>
              ))}
              {mentor.certifications.map((c, i) => (
                <div key={i} className="rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5">
                  <p className="font-semibold text-secondary">{c.name}</p>
                  <p className="text-xs text-secondary/70">Issued by {c.authority}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6">
            <h2 className="text-heading-6 font-semibold text-secondary">Verified Student Reviews ({mentor.reviews.length})</h2>
            {mentor.reviews.length === 0 ? (
              <p className="text-sm text-secondary/60">No published reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {mentor.reviews.map((rv) => (
                  <div key={rv.id} className="rounded-2xl border border-stroke-4 bg-[#f8fafc] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-secondary">{rv.studentName}</p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" /> {rv.rating}/5
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-secondary/80">{rv.comment}</p>
                    <p className="mt-1 text-[11px] text-secondary/50">{rv.createdAt}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Services & Booking Panel */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="sticky top-28 space-y-4 rounded-3xl border border-blue-200 bg-white p-6 shadow-1">
            <div>
              <h2 className="text-heading-6 font-semibold text-secondary">Mentorship Services</h2>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CalendarDays className="size-3.5" /> Next available: {mentor.nextAvailable}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-secondary/65 ml-3">
                <Video className="size-3.5" /> {mentor.meetingPlatform}
              </p>
            </div>

            <div className="space-y-3">
              {mentor.services.map((s) => (
                <div key={s.id} className="rounded-2xl border border-stroke-3 bg-[#f8fafc] p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-secondary">{s.title}</p>
                    <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                      {formatInrFromMinor(s.priceMinor)}
                    </span>
                  </div>
                  <p className="text-xs text-secondary/75">{s.description}</p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-secondary/60">
                    <Clock className="size-3" /> {s.durationMinutes} min · {s.language}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/dashboard/student/mentorship"
              className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
              Book a session
            </Link>
            <p className="text-center text-[11px] text-secondary/55">
              Private contact details, identity docs, and payout credentials are never shown publicly.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
