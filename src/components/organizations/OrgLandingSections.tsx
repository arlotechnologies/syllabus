'use client';

import {
  Award,
  BarChart3,
  ClipboardList,
  Gavel,
  LayoutTemplate,
  Megaphone,
  Monitor,
  Palette,
  Trophy,
  Users,
} from 'lucide-react';
import Link from 'next/link';

const MODULES = [
  { icon: LayoutTemplate, title: 'Event Studio', desc: 'Guided event creation & publishing across 6+ categories.' },
  { icon: Palette, title: 'Page Studio', desc: 'Custom event websites with controlled, responsive templates.' },
  { icon: ClipboardList, title: 'Registration Studio', desc: 'Smart forms powered by Syllabus Career ID auto-fill.' },
  { icon: Monitor, title: 'Syllabus Live', desc: 'Full-screen projector display for auditoriums & hackathons.' },
  { icon: Gavel, title: 'Judge Studio', desc: 'Rubric-based evaluations, score revisions & conflict checks.' },
  { icon: Trophy, title: 'Leaderboards', desc: 'Live team & individual rankings with freeze & CSV export.' },
  { icon: Award, title: 'Certificate Studio', desc: 'Dynamic QR-verified certificates issued in one click.' },
  { icon: Megaphone, title: 'Campaign Studio', desc: 'Promotional banners, announcements & referral tracking.' },
  { icon: BarChart3, title: 'Analytics', desc: 'Real database-backed registrations, attendance & conversion.' },
  { icon: Users, title: 'Workspace Roles', desc: 'Isolated organization & event-scoped team permissions.' },
];

const TEMPLATES = [
  { name: 'Hackathon Pro', style: 'Dark futuristic gradients', fit: 'Technology hackathons', grad: 'from-[#0f172a] via-[#1e3a8a] to-[#2563eb]' },
  { name: 'Workshop Studio', style: 'Minimal light editorial', fit: 'Technical workshops', grad: 'from-[#0b3b59] via-[#0284c7] to-[#38bdf8]' },
  { name: 'Conference Elite', style: 'Corporate & structured', fit: 'Multi-track conferences', grad: 'from-[#064e3b] via-[#047857] to-[#10b981]' },
  { name: 'Webinar Minimal', style: 'Clean speaker-focused', fit: 'Online webinars', grad: 'from-[#0f172a] via-[#075E63] to-[#0D9488]' },
  { name: 'Campus Connect', style: 'Bright educational tone', fit: 'College festivals & drives', grad: 'from-[#1e293b] via-[#334155] to-[#0D9488]' },
  { name: 'Competition Arena', style: 'Bold competitive layout', fit: 'Coding & case contests', grad: 'from-[#1e1b4b] via-[#3730a3] to-[#4f46e5]' },
];

const PLANS = [
  {
    name: 'Starter',
    price: 'Free',
    note: 'Ideal for student clubs & early communities',
    features: ['Up to 3 active events', 'Public event website', 'Basic templates & forms', 'Student auto-fill', 'QR attendance & basic leaderboard'],
    cta: 'Start for free',
    highlight: false,
  },
  {
    name: 'Professional',
    price: '₹999 / mo',
    note: 'Illustrative proposed pricing for growing orgs',
    features: ['Up to 20 active events', 'All premium templates', 'Advanced forms & Judge Studio', 'Live leaderboards & Certificate Studio', 'Custom branding & analytics'],
    cta: 'Register organization',
    highlight: true,
  },
  {
    name: 'Institution',
    price: 'Custom',
    note: 'For colleges, universities & enterprises',
    features: ['Configurable active events', 'Expanded team permissions', 'API & webhook access', 'Dedicated onboarding support', 'Campus placement integration'],
    cta: 'Contact team',
    highlight: false,
  },
];

const FAQS = [
  {
    q: 'Do students need a separate account to register for my event?',
    a: 'No. Every event connects directly to the unified Syllabus account and Career ID auto-fill system.',
  },
  {
    q: 'How long does organization verification take?',
    a: 'Complete applications target an initial review within 48 hours. Organizations are never auto-approved simply because time has elapsed.',
  },
  {
    q: 'Can we publish events without building a separate website?',
    a: 'Yes. Every published event automatically gets a dedicated public URL at /events/[slug] along with /leaderboard and /live display routes.',
  },
  {
    q: 'Are paid registrations supported immediately?',
    a: 'Free verified events can launch immediately. Paid ticket settlements require payment-provider KYC and applicable business onboarding.',
  },
];

export default function OrgLandingSections() {
  return (
    <div className="space-y-12">
      {/* Core Product Modules */}
      <section className="space-y-5">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#075E63]">
            Complete Platform
          </span>
          <h2 className="text-heading-4 mt-2 font-semibold text-[#101828]">
            Create. Design. Manage. Grow.
          </h2>
          <p className="mt-1 text-sm text-[#667085]">
            Ten integrated studios connected to one Neon PostgreSQL source of truth — zero duplicate spreadsheets or external tools.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {MODULES.map((m) => (
            <div key={m.title} className="rounded-2xl border border-stroke-3 bg-white p-4 shadow-1 transition hover:border-[#0D9488]">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#075E63]">
                <m.icon className="size-4" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#101828]">{m.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#667085]">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Event Website Templates Gallery */}
      <section id="org-templates" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Page Studio Templates
            </span>
            <h2 className="text-heading-4 mt-2 font-semibold text-[#101828]">Customizable event website designs</h2>
          </div>
          <a href="#org-workspace" className="text-xs font-semibold text-[#0D9488] hover:underline">
            Use a template in Event Studio →
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <div key={t.name} className="overflow-hidden rounded-3xl border border-stroke-3 bg-white shadow-1 transition hover:-translate-y-0.5 hover:border-[#0D9488]">
              <div className={`flex h-28 flex-col justify-between bg-gradient-to-br p-4 text-white ${t.grad}`}>
                <span className="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs">
                  Responsive
                </span>
                <p className="text-base font-bold">{t.name}</p>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-[#101828]">{t.style}</p>
                <p className="mt-0.5 text-[11px] text-[#667085]">Best for: {t.fit}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing (Illustrative Proposals) */}
      <section id="org-pricing" className="space-y-5">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#075E63]">
            Proposed Plans
          </span>
          <h2 className="text-heading-4 mt-2 font-semibold text-[#101828]">Flexible plans for organizations</h2>
          <p className="mt-1 text-xs text-[#667085]">
            Start free with verified events. Pricing below reflects proposed launch tiers and is subject to final confirmation.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`flex flex-col justify-between rounded-3xl border p-6 ${
                p.highlight
                  ? 'border-[#0D9488] bg-gradient-to-b from-[#F0FDFA] to-white shadow-md'
                  : 'border-stroke-3 bg-white shadow-1'
              }`}>
              <div>
                <p className="text-sm font-semibold text-[#075E63]">{p.name}</p>
                <p className="mt-2 text-3xl font-bold text-[#101828]">{p.price}</p>
                <p className="mt-1 text-xs text-[#667085]">{p.note}</p>
                <ul className="mt-5 space-y-2 text-xs text-[#101828]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-0.5 text-[#0D9488]">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={p.name === 'Institution' ? '/contact-us' : '#org-workspace'}
                className={`mt-6 inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  p.highlight
                    ? 'bg-[#0D9488] text-white hover:bg-[#075E63]'
                    : 'border border-stroke-3 bg-white text-[#101828] hover:border-[#0D9488]'
                }`}>
                {p.cta}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="text-heading-4 font-semibold text-[#101828]">Frequently asked questions</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-2xl border border-stroke-3 bg-white p-5">
              <p className="text-sm font-semibold text-[#101828]">{f.q}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#667085]">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#075E63] via-[#0D9488] to-[#0f172a] p-8 text-white md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold">Ready to host your first event on Syllabus?</h2>
          <p className="mt-1 text-sm text-white/85">Create experiences. Connect talent. Inspire growth.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/organization" className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#075E63] hover:bg-[#CCFBF1]">
            Open Organization Dashboard
          </Link>
          <a href="#org-workspace" className="rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20">
            Create Event Now
          </a>
        </div>
      </section>
    </div>
  );
}
