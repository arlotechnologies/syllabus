import { getGlobalLeaderboards } from '@/lib/server/eventsStore';
import { ArrowRight, Building2, Crown, Radio, Trophy } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function GlobalEventLeaderboardsPage() {
  const { global, colleges, activeEvents } = getGlobalLeaderboards();

  return (
    <main className="main-container py-28 md:py-32 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Trophy className="size-3.5" /> Syllabus Leaderboards
          </span>
          <h1 className="text-heading-3 mt-2 font-semibold text-secondary">Global Event Leaderboards</h1>
          <p className="mt-1 max-w-2xl text-sm text-secondary/70">
            Verified achievement rankings across hackathons, coding sprints, and competitions. Only eligible, verified event outcomes award global points.
          </p>
        </div>
        <Link href="/events" className="rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:border-blue-400">
          ← Explore Events
        </Link>
      </div>

      {/* Active Event Leaderboards */}
      <section className="space-y-3">
        <h2 className="text-heading-6 font-semibold text-secondary">Active Competition Leaderboards</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {activeEvents.map((ev) => (
            <div key={ev.slug} className="flex flex-col justify-between gap-4 rounded-3xl border border-stroke-3 bg-white p-5 shadow-1">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <Radio className="size-3" /> {ev.resultsPublished ? 'Final Results' : ev.frozen ? 'Frozen' : 'Live Rankings'}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-secondary/75">{ev.category}</span>
                </div>
                <h3 className="text-tagline-1 mt-2 font-semibold text-secondary">{ev.title}</h3>
                <p className="text-xs text-secondary/65">{ev.entriesCount} ranked participants/teams</p>
              </div>
              <div className="flex gap-2">
                <Link href={`/events/${ev.slug}/leaderboard`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white">
                  View Leaderboard <ArrowRight className="size-3.5" />
                </Link>
                <Link href={`/events/${ev.slug}/live`} className="inline-flex items-center justify-center rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:border-blue-400">
                  Live Display
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Global Achievement Leaderboard */}
        <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Crown className="size-5 text-amber-500" />
            <h2 className="text-heading-6 font-semibold text-secondary">Global Achievement Points</h2>
          </div>
          <ul className="divide-y divide-stroke-4">
            {global.map((row, idx) => (
              <li key={row.name} className="flex items-center gap-3 py-3">
                <span className={`w-7 text-center text-sm font-bold tabular-nums ${idx < 3 ? 'text-blue-700' : 'text-secondary/55'}`}>
                  #{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-secondary">{row.name}</p>
                  <p className="text-xs text-secondary/60">{row.college} · {row.events} event(s)</p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 tabular-nums">
                  {row.points.toLocaleString()} pts
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* College Leaderboard */}
        <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-blue-600" />
            <h2 className="text-heading-6 font-semibold text-secondary">College Rankings</h2>
          </div>
          <ul className="divide-y divide-stroke-4">
            {colleges.map((c, idx) => (
              <li key={c.college} className="flex items-center gap-3 py-3">
                <span className="w-6 text-center text-sm font-bold text-secondary/60 tabular-nums">#{idx + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-secondary">{c.college}</p>
                  <p className="text-xs text-secondary/60">{c.participants} ranked entries</p>
                </div>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">{c.points.toLocaleString()} pts</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
