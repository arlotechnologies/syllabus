'use client';

import type { EventLeaderboardState } from '@/lib/server/eventsStore';
import { ArrowLeft, Crown, Download, Lock, Monitor, Radio, Search, Trophy, Unlock } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

export default function EventLeaderboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const [title, setTitle] = useState(slug);
  const [lb, setLb] = useState<EventLeaderboardState | null>(null);
  const [q, setQ] = useState('');
  const [track, setTrack] = useState('All');
  const [judgeOpen, setJudgeOpen] = useState(false);
  const [form, setForm] = useState({ name: '', college: '', track: 'AI', round: 'Final', score: 900 });
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/events-v2/${encodeURIComponent(slug)}/leaderboard`, { cache: 'no-store' });
    if (!res.ok) { return; }
    const data = (await res.json()) as { event?: { title: string }; leaderboard?: EventLeaderboardState };
    if (data.event?.title) { setTitle(data.event.title); }
    if (data.leaderboard) { setLb(data.leaderboard); }
  }, [slug]);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => { void load(); }, 5000);
    return () => window.clearInterval(id);
  }, [load]);

  const tracks = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const e of lb?.entries ?? []) { set.add(e.track); }
    return [...set];
  }, [lb]);

  const entries = useMemo(() => {
    const query = q.trim().toLowerCase();
    return (lb?.entries ?? []).filter((e) => {
      if (track !== 'All' && e.track !== track) { return false; }
      if (!query) { return true; }
      return `${e.name} ${e.college} ${e.track}`.toLowerCase().includes(query);
    });
  }, [lb, q, track]);

  const submitScore = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch(`/api/events-v2/${encodeURIComponent(slug)}/leaderboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, score: Number(form.score) }),
    });
    if (res.ok) {
      setMsg(`Score updated for ${form.name}.`);
      setForm({ name: '', college: '', track: 'AI', round: 'Final', score: 900 });
      await load();
    } else {
      setMsg('Failed to submit score.');
    }
  };

  const toggleState = async (action: 'freeze' | 'unfreeze' | 'publish_results') => {
    await fetch(`/api/events-v2/${encodeURIComponent(slug)}/leaderboard`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    await load();
  };

  const exportCsv = () => {
    const rows = [
      ['Rank', 'Participant', 'College', 'Track', 'Round', 'Score'],
      ...(lb?.entries ?? []).map((e, i) => [String(i + 1), e.name, e.college, e.track, e.round, String(e.score)]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-leaderboard.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const top3 = (lb?.entries ?? []).slice(0, 3);
  const podium = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <main className="main-container py-28 md:py-32 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/events/${slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
          <ArrowLeft className="size-4" /> Back to event page
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link href={`/events/${slug}/live`} className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-secondary hover:border-blue-400">
            <Monitor className="size-3.5" /> Full-Screen Live Display
          </Link>
          <button type="button" onClick={exportCsv} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-secondary hover:border-blue-400">
            <Download className="size-3.5" /> Export CSV
          </button>
          <button type="button" onClick={() => setJudgeOpen((v) => !v)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-1.5 text-xs font-semibold text-white">
            Judge Studio
          </button>
        </div>
      </div>

      <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${lb?.resultsPublished ? 'bg-blue-50 text-blue-700' : lb?.frozen ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
            <Radio className="size-3.5" /> {lb?.resultsPublished ? 'Final Results Published' : lb?.frozen ? 'Leaderboard Frozen' : 'Live Rankings (auto-syncing)'}
          </span>
          <span className="text-xs text-secondary/60">
            {lb?.updatedAt ? `Updated ${new Date(lb.updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : ''}
          </span>
        </div>
        <h1 className="text-heading-3 font-semibold text-secondary">{title}</h1>
      </section>

      {/* Judge Studio Panel */}
      {judgeOpen && (
        <section className="rounded-3xl border border-blue-200 bg-blue-50/60 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-tagline-1 font-semibold text-secondary">Organizer &amp; Judge Score Controls</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => toggleState(lb?.frozen ? 'unfreeze' : 'freeze')} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-secondary">
                {lb?.frozen ? <><Unlock className="size-3.5" /> Unfreeze</> : <><Lock className="size-3.5" /> Freeze</>}
              </button>
              <button type="button" onClick={() => toggleState('publish_results')} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white">
                <Trophy className="size-3.5" /> Publish Final Results
              </button>
            </div>
          </div>

          <form onSubmit={submitScore} className="grid gap-3 sm:grid-cols-5">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Team / Participant" className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs" />
            <input required value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="College" className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs" />
            <input value={form.track} onChange={(e) => setForm({ ...form, track: e.target.value })} placeholder="Track" className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs" />
            <input type="number" min={0} max={10000} required value={form.score} onChange={(e) => setForm({ ...form, score: Number(e.target.value) })} placeholder="Score" className="rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs" />
            <button type="submit" className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">Save Score</button>
          </form>
          {msg && <p className="text-xs font-medium text-emerald-700">{msg}</p>}
        </section>
      )}

      {/* Top 3 Podium */}
      {podium.length > 0 && (
        <div className="grid items-end gap-4 sm:grid-cols-3">
          {podium.map((entry) => {
            const rank = (lb?.entries.indexOf(entry) ?? 0) + 1;
            return (
              <div key={entry.id} className={`rounded-3xl border p-6 text-center ${rank === 1 ? 'border-0 bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-lg sm:-translate-y-3' : 'border-stroke-3 bg-white'}`}>
                {rank === 1 && <Crown className="mx-auto mb-2 size-7 text-amber-300" />}
                <p className={`text-xs font-bold uppercase ${rank === 1 ? 'text-white/80' : 'text-secondary/55'}`}>Rank #{rank}</p>
                <p className={`text-heading-6 mt-1 font-semibold ${rank === 1 ? 'text-white' : 'text-secondary'}`}>{entry.name}</p>
                <p className={`text-xs ${rank === 1 ? 'text-white/75' : 'text-secondary/60'}`}>{entry.college}</p>
                <p className={`text-heading-5 mt-2 font-bold tabular-nums ${rank === 1 ? 'text-emerald-200' : 'text-blue-700'}`}>{entry.score}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter & Rankings Table */}
      <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {tracks.map((tr) => (
              <button key={tr} type="button" onClick={() => setTrack(tr)} className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold ${track === tr ? 'bg-secondary text-white' : 'bg-slate-100 text-secondary/75'}`}>
                {tr}
              </button>
            ))}
          </div>
          <label className="relative">
            <Search className="text-secondary/40 pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search team or college…" className="rounded-full border border-stroke-3 bg-[#f8fafc] py-1.5 pr-4 pl-8 text-xs outline-none focus:border-blue-500" />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stroke-4 text-xs font-semibold text-secondary/60 uppercase">
                <th className="py-2.5 pr-3">Rank</th>
                <th className="py-2.5 pr-3">Participant / Team</th>
                <th className="py-2.5 pr-3">College</th>
                <th className="py-2.5 pr-3">Track</th>
                <th className="py-2.5 pr-3 text-right">Score</th>
                <th className="py-2.5 text-right">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stroke-4">
              {entries.map((entry) => {
                const rank = (lb?.entries.indexOf(entry) ?? 0) + 1;
                const delta = entry.prevRank - rank;
                return (
                  <tr key={entry.id}>
                    <td className="py-3 pr-3 font-bold text-secondary tabular-nums">{String(rank).padStart(2, '0')}</td>
                    <td className="py-3 pr-3 font-semibold text-secondary">{entry.name}</td>
                    <td className="py-3 pr-3 text-xs text-secondary/70">{entry.college}</td>
                    <td className="py-3 pr-3"><span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">{entry.track}</span></td>
                    <td className="py-3 pr-3 text-right font-bold text-secondary tabular-nums">{entry.score}</td>
                    <td className={`py-3 text-right text-xs font-semibold tabular-nums ${delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-red-500' : 'text-secondary/45'}`}>
                      {delta > 0 ? `↑ ${delta}` : delta < 0 ? `↓ ${Math.abs(delta)}` : '—'}
                    </td>
                  </tr>
                );
              })}
              {entries.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-xs text-secondary/55">No entries yet. Use Judge Studio to post scores.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
