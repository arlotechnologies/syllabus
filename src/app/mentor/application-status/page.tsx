'use client';

import { MENTOR_BADGE_META, slaInfo, type MentorApplicationRecord } from '@/lib/mentorship';
import { BadgeCheck, Clock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const TIMELINE = ['draft', 'submitted', 'under_review', 'approved'] as const;

export default function MentorApplicationStatusPage() {
  const [appId, setAppId] = useState('');
  const [app, setApp] = useState<MentorApplicationRecord | null>(null);
  const [error, setError] = useState('');

  const lookup = async (id: string) => {
    setError('');
    if (!id.trim()) { return; }
    const res = await fetch(`/api/mentorship/applications?id=${encodeURIComponent(id.trim())}`, { cache: 'no-store' });
    const data = (await res.json()) as { application?: MentorApplicationRecord; error?: string };
    if (!res.ok || !data.application) {
      setApp(null);
      setError(data.error || 'Application not found.');
      return;
    }
    setApp(data.application);
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('syllabus-mentor-last-app-id') || 'app-101';
      setAppId(saved);
      void lookup(saved);
    } catch { /* ignore */ }
  }, []);

  const sla = slaInfo(app?.submittedAt ?? null);

  return (
    <main className="main-container py-28 md:py-32">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <ShieldCheck className="size-3.5" /> 48-Hour Verification SLA
          </span>
          <h1 className="text-heading-3 mt-2 font-semibold text-secondary">Application Status</h1>
          <p className="mt-1 text-sm text-secondary/70">Enter your Application ID to check live review progress and reviewer notes.</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); void lookup(appId); }} className="flex flex-wrap gap-2">
          <input
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="e.g., app-101"
            className="flex-1 rounded-full border border-stroke-3 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <button type="submit" className="cursor-pointer rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white">
            Check status
          </button>
        </form>

        {error && <p className="rounded-2xl bg-[#ffe4dc] px-4 py-3 text-sm text-[#b3361a]">{error}</p>}

        {app && (
          <section className="space-y-5 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-secondary/55">{app.id}</p>
                <h2 className="text-heading-5 font-semibold text-secondary">{app.displayName || app.applicantName}</h2>
                <p className="text-sm text-secondary/70">{app.headline}</p>
              </div>
              <div className="text-right space-y-1">
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase text-blue-700">
                  {app.status.replace('_', ' ')}
                </span>
                <p className="flex items-center justify-end gap-1 text-xs text-secondary/65">
                  <Clock className="size-3.5" /> {sla.label}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIMELINE.map((st, i) => {
                const curIdx = TIMELINE.indexOf(app.status as (typeof TIMELINE)[number]);
                const done = app.status === 'approved' || (curIdx >= 0 && i <= curIdx);
                return (
                  <div key={st} className={`rounded-2xl border p-3 text-center text-xs font-semibold ${done ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-stroke-4 bg-slate-50 text-secondary/50'}`}>
                    {i + 1}. {st.replace('_', ' ')}
                  </div>
                );
              })}
            </div>

            {app.verifiedBadges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {app.verifiedBadges.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <BadgeCheck className="size-3.5" /> {MENTOR_BADGE_META[b].label}
                  </span>
                ))}
              </div>
            )}

            {app.reviewerNote && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <strong>Reviewer note:</strong> {app.reviewerNote}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/mentors" className="text-sm font-medium text-blue-700 hover:underline">Explore live directory →</Link>
              <Link href="/mentor/apply" className="text-sm font-medium text-secondary/70 hover:underline">Submit / update application</Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
