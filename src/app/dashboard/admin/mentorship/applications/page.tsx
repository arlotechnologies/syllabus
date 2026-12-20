'use client';

import {
  MENTOR_BADGE_META,
  slaInfo,
  type MentorApplicationRecord,
  type MentorBadgeId,
} from '@/lib/mentorship';
import { BadgeCheck, Check, Clock, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

const REVIEW_BADGES: MentorBadgeId[] = [
  'syllabus_verified',
  'identity_verified',
  'employment_verified',
  'education_verified',
  'certification_verified',
  'alumni_mentor',
];

export default function AdminMentorshipApplicationsPage() {
  const [apps, setApps] = useState<MentorApplicationRecord[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [selectedBadges, setSelectedBadges] = useState<Record<string, MentorBadgeId[]>>({});
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/mentorship/applications', { cache: 'no-store' });
    const data = (await res.json()) as { applications?: MentorApplicationRecord[] };
    setApps(data.applications ?? []);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const toggleBadge = (appId: string, badge: MentorBadgeId) => {
    setSelectedBadges((prev) => {
      const cur = prev[appId] ?? ['syllabus_verified', 'identity_verified'];
      return { ...prev, [appId]: cur.includes(badge) ? cur.filter((b) => b !== badge) : [...cur, badge] };
    });
  };

  const decide = async (app: MentorApplicationRecord, action: 'approve' | 'reject' | 'request_changes' | 'suspend') => {
    const res = await fetch('/api/mentorship/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: app.id,
        action,
        note: notes[app.id] ?? '',
        badges: selectedBadges[app.id] ?? ['syllabus_verified', 'identity_verified', 'employment_verified'],
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      setToast(`${app.displayName || app.applicantName}: marked ${action.replace('_', ' ')}.`);
      await load();
    } else {
      setToast(data.error || 'Action failed.');
    }
  };

  const pendingCount = apps.filter((a) => ['submitted', 'under_review', 'resubmitted'].includes(a.status)).length;
  const urgentCount = apps.filter((a) => ['submitted', 'under_review'].includes(a.status) && slaInfo(a.submittedAt).state !== 'on_track').length;

  return (
    <main className="main-container py-28 md:py-32">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ShieldCheck className="size-3.5" /> Admin Verification Queue · 48h SLA
            </span>
            <h1 className="text-heading-3 mt-2 font-semibold text-secondary">Mentor Applications</h1>
            <p className="mt-1 text-sm text-secondary/70">
              Review submitted claims, assign verification badges, and approve mentors into the live directory. Applications are never auto-approved.
            </p>
          </div>
          <Link href="/mentors" className="rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:border-blue-400">
            View live directory →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-stroke-3 bg-white p-4">
            <p className="text-xs text-secondary/60">Total applications</p>
            <p className="text-heading-4 font-semibold text-secondary">{apps.length}</p>
          </div>
          <div className="rounded-2xl border border-stroke-3 bg-white p-4">
            <p className="text-xs text-secondary/60">Pending review</p>
            <p className="text-heading-4 font-semibold text-blue-700">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-stroke-3 bg-white p-4">
            <p className="text-xs text-secondary/60">Approaching / past 48h SLA</p>
            <p className={`text-heading-4 font-semibold ${urgentCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>{urgentCount}</p>
          </div>
        </div>

        {toast && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {toast}
          </div>
        )}

        <div className="space-y-4">
          {apps.map((app) => {
            const sla = slaInfo(app.submittedAt);
            const badges = selectedBadges[app.id] ?? (app.verifiedBadges.length ? app.verifiedBadges : ['syllabus_verified', 'identity_verified']);
            return (
              <section key={app.id} className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-secondary/50">{app.id} · {app.email}</p>
                    <h2 className="text-heading-6 font-semibold text-secondary">{app.displayName || app.applicantName}</h2>
                    <p className="text-sm text-secondary/75">{app.headline} · {app.organization} · {app.yearsExperience} yrs</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-secondary">
                      {app.status.replace('_', ' ')}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      sla.state === 'escalate' ? 'bg-red-50 text-red-700' : sla.state === 'reminder' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {sla.state === 'escalate' ? <ShieldAlert className="size-3.5" /> : <Clock className="size-3.5" />}
                      {sla.label}
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 text-xs md:grid-cols-3">
                  <div className="rounded-2xl bg-[#f8fafc] p-3">
                    <p className="font-semibold text-secondary">Education</p>
                    <p className="mt-1 text-secondary/75">{app.highestQualification} · {app.specialization}</p>
                    <p className="text-secondary/60">{app.institution} ({app.graduationYear})</p>
                  </div>
                  <div className="rounded-2xl bg-[#f8fafc] p-3">
                    <p className="font-semibold text-secondary">Evidence ({app.verificationType})</p>
                    <p className="mt-1 text-secondary/75">{app.evidenceSummary || 'Private docs pending review.'}</p>
                  </div>
                  <div className="rounded-2xl bg-[#f8fafc] p-3">
                    <p className="font-semibold text-secondary">Proposed Service</p>
                    <p className="mt-1 text-secondary/75">{app.sampleServiceTitle}</p>
                    <p className="text-secondary/60">{app.sampleServiceDuration} min · {app.sampleServicePriceInr > 0 ? `₹${app.sampleServicePriceInr}` : 'Free'}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-secondary">Badges to grant on approval:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {REVIEW_BADGES.map((b) => {
                      const on = badges.includes(b);
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => toggleBadge(app.id, b)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                            on ? 'bg-blue-600 text-white' : 'border border-stroke-3 bg-white text-secondary/70'
                          }`}>
                          <BadgeCheck className="size-3" /> {MENTOR_BADGE_META[b].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <input
                  value={notes[app.id] ?? app.reviewerNote}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
                  placeholder="Reviewer decision note (recorded in audit log)…"
                  className="w-full rounded-xl border border-stroke-3 bg-[#f8fafc] px-3.5 py-2 text-xs outline-none focus:border-blue-500"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => decide(app, 'approve')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                    <Check className="size-3.5" /> Approve &amp; Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(app, 'request_changes')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(app, 'reject')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">
                    <X className="size-3.5" /> Reject
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
