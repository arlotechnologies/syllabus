'use client';

import type { EventLeaderboardState } from '@/lib/server/eventsStore';
import { Crown, Radio, Trophy } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

export default function LiveEventDisplayPage() {
  const { slug } = useParams<{ slug: string }>();
  const [title, setTitle] = useState(slug);
  const [lb, setLb] = useState<EventLeaderboardState | null>(null);
  const [clock, setClock] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/events-v2/${encodeURIComponent(slug)}/leaderboard`, { cache: 'no-store' });
    if (!res.ok) { return; }
    const data = (await res.json()) as { event?: { title: string }; leaderboard?: EventLeaderboardState };
    if (data.event?.title) { setTitle(data.event.title); }
    if (data.leaderboard) { setLb(data.leaderboard); }
  }, [slug]);

  useEffect(() => {
    void load();
    const poll = window.setInterval(() => { void load(); }, 4000);
    const tick = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => { window.clearInterval(poll); window.clearInterval(tick); };
  }, [load]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0b1120] via-[#0f172a] to-[#1e3a8a] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Radio className="size-3.5 animate-pulse" /> {lb?.resultsPublished ? 'Final Results' : lb?.frozen ? 'Frozen' : 'Syllabus Live Display'}
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-semibold text-sky-300 tabular-nums">{clock}</p>
            <Link href={`/events/${slug}/leaderboard`} className="mt-1 inline-block text-xs text-white/70 underline hover:text-white">
              Exit projector mode
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {(lb?.entries ?? []).slice(0, 10).map((entry, idx) => (
            <div
              key={entry.id}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-6 py-4 ${
                idx === 0 ? 'border-amber-400/50 bg-amber-400/15' : 'border-white/10 bg-white/5'
              }`}>
              <div className="flex items-center gap-4">
                <span className={`w-10 text-center text-2xl font-bold tabular-nums ${idx === 0 ? 'text-amber-300' : 'text-white/70'}`}>
                  {idx === 0 ? <Crown className="mx-auto size-7" /> : `#${idx + 1}`}
                </span>
                <div>
                  <p className="text-xl font-bold">{entry.name}</p>
                  <p className="text-xs text-white/70">{entry.college} · {entry.track} · {entry.round}</p>
                </div>
              </div>
              <p className="inline-flex items-center gap-2 text-3xl font-bold text-sky-300 tabular-nums">
                <Trophy className="size-6 text-amber-300" /> {entry.score}
              </p>
            </div>
          ))}
          {(lb?.entries ?? []).length === 0 && (
            <p className="py-16 text-center text-lg text-white/60">Waiting for verified judge scores…</p>
          )}
        </div>
      </div>
    </main>
  );
}
