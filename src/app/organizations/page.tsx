'use client';

import OrgHeroCarousel from '@/components/organizations/OrgHeroCarousel';
import OrgLandingSections from '@/components/organizations/OrgLandingSections';
import {
  EVENT_CATEGORIES,
  TEMPLATE_LABELS,
  type EventCategory,
  type EventMode,
  type EventOrg,
  type EventTemplate,
  type OrganizationType,
} from '@/lib/eventsV2';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Plus,
  QrCode,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useCallback, useEffect, useState } from 'react';

const ORG_TYPES: OrganizationType[] = [
  'College', 'University', 'Student club', 'Company', 'Startup', 'Training institute', 'NGO', 'Professional community',
];

export default function OrganizationsPortalPage() {
  const [orgs, setOrgs] = useState<EventOrg[]>([]);
  const [tab, setTab] = useState<'create' | 'register'>('create');
  const [toast, setToast] = useState('');

  const [ev, setEv] = useState({
    title: '',
    subtitle: '',
    category: 'Hackathon' as EventCategory,
    mode: 'hybrid' as EventMode,
    template: 'hackathon-pro' as EventTemplate,
    orgName: 'Syllabus India',
    start: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16),
    end: new Date(Date.now() + 7 * 86_400_000 + 4 * 3_600_000).toISOString().slice(0, 16),
    place: 'Innovation Centre + Online',
    priceInr: 0,
    capacity: 120,
    teamSize: '1–4',
    prizePool: '₹50,000 + Certificates',
    certificateAvailable: true,
    about: '',
  });
  const [createdSlug, setCreatedSlug] = useState('');

  const [orgForm, setOrgForm] = useState({
    name: '',
    type: 'College' as OrganizationType,
    email: '',
    city: '',
    website: '',
    description: '',
  });

  const loadOrgs = useCallback(async () => {
    const res = await fetch('/api/organizations', { cache: 'no-store' });
    const data = (await res.json()) as { organizations?: EventOrg[] };
    setOrgs(data.organizations ?? []);
  }, []);

  useEffect(() => { void loadOrgs(); }, [loadOrgs]);

  const publishEvent = async (e: FormEvent) => {
    e.preventDefault();
    setToast('');
    const res = await fetch('/api/events-v2', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...ev,
        start: new Date(ev.start).toISOString(),
        end: new Date(ev.end).toISOString(),
      }),
    });
    const data = (await res.json()) as { event?: { slug: string; title: string }; error?: string };
    if (!res.ok || !data.event) {
      setToast(data.error || 'Could not publish event.');
      return;
    }
    setCreatedSlug(data.event.slug);
    setToast(`Published "${data.event.title}" with its custom Event Studio website!`);
  };

  const registerOrg = async (e: FormEvent) => {
    e.preventDefault();
    setToast('');
    const res = await fetch('/api/organizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orgForm),
    });
    const data = (await res.json()) as { organization?: EventOrg; error?: string };
    if (!res.ok || !data.organization) {
      setToast(data.error || 'Could not submit organization.');
      return;
    }
    setToast(`Submitted "${data.organization.name}" for 48-hour verification.`);
    setOrgForm({ name: '', type: 'College', email: '', city: '', website: '', description: '' });
    await loadOrgs();
  };

  const inputCls = 'mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-[#0D9488]';
  const labelCls = 'block text-xs font-medium text-secondary';

  return (
    <main className="main-container space-y-12 py-28 md:py-32">
      {/* Premium Hero with Live Dashboard Preview */}
      <section className="grid items-center gap-8 rounded-3xl border border-teal-200/80 bg-gradient-to-br from-[#F0FDFA] via-white to-[#CCFBF1]/40 p-6 shadow-1 md:p-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#075E63]">
            <Building2 className="size-3.5" /> Syllabus for Organizations
          </span>
          <h1 className="text-heading-2 font-bold tracking-tight text-[#101828]">
            Extraordinary events. Effortlessly organized.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#667085] md:text-base">
            Create stunning event websites, connect with talented students, manage registrations and deliver memorable educational experiences — all from one powerful platform.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#org-workspace"
              onClick={() => setTab('register')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#075E63]">
              Create your organization <ArrowRight className="size-4" />
            </a>
            <a
              href="#org-templates"
              className="inline-flex items-center gap-2 rounded-full border border-stroke-3 bg-white px-6 py-3 text-sm font-semibold text-[#101828] transition hover:border-[#0D9488]">
              Explore event templates
            </a>
            <Link
              href="/dashboard/organization"
              className="inline-flex items-center gap-2 rounded-full border border-teal-300 bg-white px-5 py-3 text-sm font-semibold text-[#075E63] hover:bg-[#F0FDFA]">
              Open Dashboard
            </Link>
          </div>
        </div>

        {/* Dashboard Preview Card */}
        <div className="rounded-3xl border border-teal-200/70 bg-white p-5 shadow-lg lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-stroke-4 pb-3">
            <div>
              <p className="inline-flex items-center gap-1 text-xs font-bold text-[#101828]">
                Event Studio Preview <BadgeCheck className="size-3.5 text-[#0D9488]" />
              </p>
              <p className="text-[11px] text-[#667085]">Connected to Syllabus Events</p>
            </div>
            <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[10px] font-semibold text-[#075E63]">
              Verified Org
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-[#F8FAFC] p-3">
              <CalendarDays className="mx-auto size-4 text-[#0D9488]" />
              <p className="mt-1 text-sm font-bold text-[#101828]">{orgs.length}</p>
              <p className="text-[10px] text-[#667085]">Organizations</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-3">
              <QrCode className="mx-auto size-4 text-[#0D9488]" />
              <p className="mt-1 text-sm font-bold text-[#101828]">QR Pass</p>
              <p className="text-[10px] text-[#667085]">Opaque Token</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-3">
              <Trophy className="mx-auto size-4 text-[#0D9488]" />
              <p className="mt-1 text-sm font-bold text-[#101828]">Live</p>
              <p className="text-[10px] text-[#667085]">Leaderboards</p>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-r from-[#075E63] to-[#0D9488] p-4 text-white">
            <p className="text-[10px] font-semibold tracking-wider text-[#CCFBF1] uppercase">One Event · Publish Everywhere</p>
            <p className="mt-1 text-sm font-semibold">Custom Event Page + Student Feed + Live Display</p>
          </div>
        </div>
      </section>

      {/* Organization Use-Cases Carousel */}
      <OrgHeroCarousel />

      {/* Integrated Interactive Event Studio & Org Registration */}
      <section id="org-workspace" className="scroll-mt-28 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-heading-4 font-semibold text-[#101828]">Event Studio &amp; Organization Onboarding</h2>
            <p className="text-sm text-[#667085]">Publish a live event immediately or submit your organization for 48-hour verification.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab('create')} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition ${tab === 'create' ? 'bg-[#0D9488] text-white' : 'border border-stroke-3 bg-white text-secondary'}`}>
              <Plus className="size-3.5" /> Create &amp; Publish Event
            </button>
            <button type="button" onClick={() => setTab('register')} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition ${tab === 'register' ? 'bg-[#0D9488] text-white' : 'border border-stroke-3 bg-white text-secondary'}`}>
              <ShieldCheck className="size-3.5" /> Register Organization ({orgs.length})
            </button>
          </div>
        </div>

        {toast && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-4" /> {toast}</span>
            {createdSlug && <Link href={`/events/${createdSlug}`} className="font-semibold underline">Open live event page →</Link>}
          </div>
        )}

        {tab === 'create' ? (
          <form onSubmit={publishEvent} className="space-y-5 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 md:p-8">
            <h3 className="text-heading-6 font-semibold text-secondary">Event Studio — Quick Publish Wizard</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelCls} sm:col-span-2`}>Event title *<input required className={inputCls} value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} placeholder="e.g., AI Innovation Sprint 2027" /></label>
              <label className={`${labelCls} sm:col-span-2`}>Subtitle<input className={inputCls} value={ev.subtitle} onChange={(e) => setEv({ ...ev, subtitle: e.target.value })} placeholder="Short promotional tagline" /></label>
              <label className={labelCls}>Category
                <select className={inputCls} value={ev.category} onChange={(e) => setEv({ ...ev, category: e.target.value as EventCategory })}>
                  {EVENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className={labelCls}>Event mode
                <select className={inputCls} value={ev.mode} onChange={(e) => setEv({ ...ev, mode: e.target.value as EventMode })}>
                  <option value="online">Online</option>
                  <option value="in_person">In person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </label>
              <label className={labelCls}>Event Studio template
                <select className={inputCls} value={ev.template} onChange={(e) => setEv({ ...ev, template: e.target.value as EventTemplate })}>
                  {Object.entries(TEMPLATE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label className={labelCls}>Organizer name<input className={inputCls} value={ev.orgName} onChange={(e) => setEv({ ...ev, orgName: e.target.value })} /></label>
              <label className={labelCls}>Starts *<input type="datetime-local" required className={inputCls} value={ev.start} onChange={(e) => setEv({ ...ev, start: e.target.value })} /></label>
              <label className={labelCls}>Ends *<input type="datetime-local" required className={inputCls} value={ev.end} onChange={(e) => setEv({ ...ev, end: e.target.value })} /></label>
              <label className={labelCls}>Venue / Platform<input className={inputCls} value={ev.place} onChange={(e) => setEv({ ...ev, place: e.target.value })} /></label>
              <label className={labelCls}>Prize pool / Benefit<input className={inputCls} value={ev.prizePool} onChange={(e) => setEv({ ...ev, prizePool: e.target.value })} /></label>
              <label className={labelCls}>Ticket price (INR, 0 = Free)<input type="number" min={0} className={inputCls} value={ev.priceInr} onChange={(e) => setEv({ ...ev, priceInr: Math.max(0, Number(e.target.value) || 0) })} /></label>
              <label className={labelCls}>Capacity (0 = Unlimited)<input type="number" min={0} className={inputCls} value={ev.capacity} onChange={(e) => setEv({ ...ev, capacity: Math.max(0, Number(e.target.value) || 0) })} /></label>
              <label className={`${labelCls} sm:col-span-2`}>Event description *<textarea rows={3} required className={inputCls} value={ev.about} onChange={(e) => setEv({ ...ev, about: e.target.value })} /></label>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-secondary">
              <input type="checkbox" checked={ev.certificateAvailable} onChange={(e) => setEv({ ...ev, certificateAvailable: e.target.checked })} className="size-4 accent-[#0D9488]" />
              Issue verifiable QR certificates to eligible attendees
            </label>
            <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#075E63]">
              Publish Event Website
            </button>
          </form>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={registerOrg} className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 lg:col-span-7">
              <h3 className="text-heading-6 font-semibold text-secondary">Register &amp; Verify Organization</h3>
              <p className="text-xs text-secondary/70">Target verification turnaround: 48 hours. Supporting documents remain private and are never shown publicly.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelCls}>Organization name *<input required className={inputCls} value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} /></label>
                <label className={labelCls}>Type
                  <select className={inputCls} value={orgForm.type} onChange={(e) => setOrgForm({ ...orgForm, type: e.target.value as OrganizationType })}>
                    {ORG_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className={labelCls}>Official email *<input type="email" required className={inputCls} value={orgForm.email} onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })} /></label>
                <label className={labelCls}>City<input className={inputCls} value={orgForm.city} onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })} /></label>
                <label className={`${labelCls} sm:col-span-2`}>Description *<textarea rows={3} required className={inputCls} value={orgForm.description} onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })} /></label>
              </div>
              <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#075E63]">
                Submit for 48h Verification
              </button>
            </form>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-tagline-1 font-semibold text-secondary">Verified Organizations Directory</h3>
              {orgs.map((o) => (
                <div key={o.id} className="rounded-2xl border border-stroke-3 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary">
                      {o.name} {o.verified && <BadgeCheck className="size-4 text-[#0D9488]" />}
                    </p>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${o.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {o.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-secondary/65">{o.type} · {o.city || 'India'}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Modules, Templates, Pricing, FAQ & Final CTA */}
      <OrgLandingSections />
    </main>
  );
}
