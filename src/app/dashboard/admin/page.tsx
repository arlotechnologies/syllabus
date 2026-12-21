'use client';

import type { ContactSubmissionRecord } from '@/lib/server/contactStore';
import {
  Activity,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  FileCheck2,
  IdCard,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type AdminModule = {
  title: string;
  description: string;
  href: string;
  badge: string;
  icon: typeof Inbox;
};

const ADMIN_MODULES: AdminModule[] = [
  { title: 'Startup Map', description: 'Review and publish startup submissions.', href: '/dashboard/admin/startup-map/submissions', badge: 'Review', icon: Building2 },
  {
    title: 'Form Submissions Inbox',
    description: 'View, triage, annotate, export CSV, and resolve contact, newsletter, and comment submissions.',
    href: '/dashboard/admin/submissions',
    badge: 'Live Inbox',
    icon: Inbox,
  },
  {
    title: 'Banner Studio',
    description: 'Manage promotional hero carousels across Internships, Events, Mentorship, and Learning.',
    href: '/dashboard/admin/content/banners',
    badge: 'CMS',
    icon: ImageIcon,
  },
  {
    title: 'Mentor Verification Queue',
    description: 'Review 8-step mentor onboarding applications, credentials, and approval status.',
    href: '/dashboard/admin/mentorship/applications',
    badge: 'Trust',
    icon: Users,
  },
  {
    title: 'Organization Workspace',
    description: 'Manage verified organizations, event hosting requests, and institutional publishing.',
    href: '/dashboard/organization',
    badge: 'B2B',
    icon: Building2,
  },
  {
    title: 'Events & Live Leaderboards',
    description: 'Monitor public hackathons, registrations, live rankings, and certificate verification.',
    href: '/events',
    badge: 'Events',
    icon: CalendarDays,
  },
  {
    title: 'Test Arena & Question Bank',
    description: 'Inspect published role assessments, company-style mocks, and scoring rules.',
    href: '/mock-tests',
    badge: 'Assessments',
    icon: FileCheck2,
  },
  {
    title: 'Code Arena (365-Day)',
    description: 'Manage the annual 365-day coding curriculum, daily schedule, and prize pool policies.',
    href: '/daily-challenge',
    badge: 'Coding',
    icon: Code2,
  },
  {
    title: 'Hiring Simulator',
    description: 'Oversee multi-stage placement tracks, archetypes, and readiness evaluation flows.',
    href: '/hiring-simulator',
    badge: 'Placement',
    icon: Award,
  },
  {
    title: 'Career ID Studio',
    description: 'Preview student identity schema, cover templates, visibility defaults, and digital ID cards.',
    href: '/career-id',
    badge: 'Identity',
    icon: IdCard,
  },
  {
    title: 'ATS Studio',
    description: 'Review deterministic resume parsing, job match scoring, and formatting checks.',
    href: '/ats-checker',
    badge: 'Resumes',
    icon: Sparkles,
  },
  {
    title: 'Internship Portal',
    description: 'Audit internship listings, domain discovery, and Quick Apply profile autofill flows.',
    href: '/internships',
    badge: 'Careers',
    icon: Briefcase,
  },
  {
    title: 'System Health Endpoint',
    description: 'Live JSON runtime check verifying API availability and database connectivity.',
    href: '/api/health',
    badge: 'Ops',
    icon: Activity,
  },
];

export default function AdminCommandCentrePage() {
  const [health, setHealth] = useState<'checking' | 'ok' | 'degraded'>('checking');
  const [subCounts, setSubCounts] = useState({ total: 0, newCount: 0, resolved: 0 });
  const [recentSubs, setRecentSubs] = useState<ContactSubmissionRecord[]>([]);
  const [mentorCount, setMentorCount] = useState<number | null>(null);
  const [eventCount, setEventCount] = useState<number | null>(null);
  const [bannerCount, setBannerCount] = useState<number | null>(null);
  const [storageMode, setStorageMode] = useState<'postgres' | 'memory' | 'unknown'>('unknown');

  const refresh = useCallback(async () => {
    setHealth('checking');
    try {
      const [hRes, cRes, mRes, eRes, bRes] = await Promise.allSettled([
        fetch('/api/health', { cache: 'no-store' }),
        fetch('/api/contact', { cache: 'no-store' }),
        fetch('/api/mentorship/applications', { cache: 'no-store' }),
        fetch('/api/events-v2', { cache: 'no-store' }),
        fetch('/api/banners', { cache: 'no-store' }),
      ]);

      if (hRes.status === 'fulfilled' && hRes.value.ok) { setHealth('ok'); }
      else { setHealth('degraded'); }

      if (cRes.status === 'fulfilled' && cRes.value.ok) {
        const d = (await cRes.value.json()) as {
          backend?: 'postgres' | 'memory';
          counts?: { total: number; newCount: number; resolved: number };
          items?: ContactSubmissionRecord[];
        };
        if (d.counts) { setSubCounts(d.counts); }
        if (d.items) { setRecentSubs(d.items.slice(0, 5)); }
        if (d.backend) { setStorageMode(d.backend); }
      }

      if (mRes.status === 'fulfilled' && mRes.value.ok) {
        const d = (await mRes.value.json()) as { applications?: unknown[]; items?: unknown[] };
        setMentorCount(Array.isArray(d.applications) ? d.applications.length : Array.isArray(d.items) ? d.items.length : 0);
      }

      if (eRes.status === 'fulfilled' && eRes.value.ok) {
        const d = (await eRes.value.json()) as { events?: unknown[]; items?: unknown[] };
        setEventCount(Array.isArray(d.events) ? d.events.length : Array.isArray(d.items) ? d.items.length : 0);
      }

      if (bRes.status === 'fulfilled' && bRes.value.ok) {
        const d = (await bRes.value.json()) as { banners?: unknown[]; items?: unknown[] };
        setBannerCount(Array.isArray(d.banners) ? d.banners.length : Array.isArray(d.items) ? d.items.length : 0);
      }
    } catch {
      setHealth('degraded');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#075E63] text-white">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#101828]">Syllabus Admin Command Centre</p>
              <p className="text-xs text-slate-500">Operations, moderation, forms &amp; platform modules</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              health === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : health === 'checking'
                  ? 'border-slate-200 bg-slate-100 text-slate-600'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}>
              <ShieldCheck className="h-3.5 w-3.5" />
              API: {health === 'ok' ? 'Healthy' : health === 'checking' ? 'Checking...' : 'Check Needed'}
            </span>
            <button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#075E63] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#064e52]">
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Live Data
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        {/* Live KPI Row */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <Link href="/dashboard/admin/submissions" className="rounded-2xl border border-teal-200 bg-gradient-to-br from-[#075E63] to-[#0D9488] p-5 text-white shadow-sm">
            <p className="text-xs text-teal-100">Form Submissions</p>
            <p className="mt-1 text-3xl font-bold">{subCounts.total}</p>
            <p className="mt-1 text-[11px] text-teal-50">{subCounts.newCount} new · {subCounts.resolved} resolved</p>
          </Link>
          <Link href="/dashboard/admin/mentorship/applications" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300">
            <p className="text-xs text-slate-500">Mentor Applications</p>
            <p className="mt-1 text-3xl font-bold text-[#101828]">{mentorCount ?? '—'}</p>
            <p className="mt-1 text-[11px] text-[#0D9488]">Open verification queue</p>
          </Link>
          <Link href="/events" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300">
            <p className="text-xs text-slate-500">Published Events</p>
            <p className="mt-1 text-3xl font-bold text-[#101828]">{eventCount ?? '—'}</p>
            <p className="mt-1 text-[11px] text-[#0D9488]">Events &amp; hackathons</p>
          </Link>
          <Link href="/dashboard/admin/content/banners" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300">
            <p className="text-xs text-slate-500">Active Banners</p>
            <p className="mt-1 text-3xl font-bold text-[#101828]">{bannerCount ?? '—'}</p>
            <p className="mt-1 text-[11px] text-[#0D9488]">Banner Studio CMS</p>
          </Link>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-slate-500">Forms Storage</p>
            <p className="mt-1 text-xl font-bold uppercase text-[#075E63]">{storageMode}</p>
            <p className="mt-1 text-[11px] text-slate-500">{storageMode === 'postgres' ? 'Neon PostgreSQL' : 'Local memory fallback'}</p>
          </div>
        </section>

        {/* Recent Form Submissions Quick Triage */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#101828]">Recent Form Submissions</h2>
              <p className="text-xs text-slate-500">Direct feed from `/api/contact` (Contact Us, Newsletter &amp; Comment forms).</p>
            </div>
            <Link href="/dashboard/admin/submissions" className="inline-flex items-center gap-1 text-sm font-bold text-[#0D9488] hover:underline">
              Open Full Inbox <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentSubs.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              No submissions recorded yet. Test the form on <Link href="/contact-us" className="font-semibold text-[#0D9488] underline">/contact-us</Link> and click Refresh Live Data.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentSubs.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <span className="mr-2 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-600">{s.kind}</span>
                    <strong className="text-[#101828]">{s.subject || s.name || s.email}</strong>
                    <span className="ml-2 text-xs text-slate-500">{s.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold capitalize text-[#075E63]">{s.status.replace('_', ' ')}</span>
                    <span className="text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* All Admin Modules */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-[#101828]">Platform Modules</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ADMIN_MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <Link key={m.href} href={m.href} className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">{m.badge}</span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#101828] group-hover:text-[#075E63]">{m.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{m.description}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
                    Manage <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
