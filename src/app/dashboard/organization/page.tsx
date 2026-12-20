'use client';

import type { EventCertificate, EventOrg, EventRecord, EventRegistration } from '@/lib/eventsV2';
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  ExternalLink,
  Monitor,
  Plus,
  QrCode,
  Trophy,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function OrganizationDashboardPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [orgs, setOrgs] = useState<EventOrg[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [certs, setCerts] = useState<EventCertificate[]>([]);
  const [tab, setTab] = useState<'events' | 'participants' | 'organizations'>('events');

  const loadAll = useCallback(async () => {
    const [evRes, orgRes, regRes] = await Promise.all([
      fetch('/api/events-v2', { cache: 'no-store' }),
      fetch('/api/organizations', { cache: 'no-store' }),
      fetch('/api/events-v2/register', { cache: 'no-store' }),
    ]);
    const evData = (await evRes.json()) as { events?: EventRecord[]; certificates?: EventCertificate[] };
    const orgData = (await orgRes.json()) as { organizations?: EventOrg[] };
    const regData = (await regRes.json()) as { registrations?: EventRegistration[] };
    setEvents(evData.events ?? []);
    setCerts(evData.certificates ?? []);
    setOrgs(orgData.organizations ?? []);
    setRegistrations(regData.registrations ?? []);
  }, []);

  useEffect(() => { void loadAll(); }, [loadAll]);

  const totalSeatsFilled = events.reduce((s, e) => s + e.registeredCount, 0);

  return (
    <main className="main-container space-y-6 py-28 md:py-32">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#075E63]">
            <Building2 className="size-3.5" /> Organization Workspace
          </span>
          <h1 className="text-heading-3 mt-2 font-semibold text-[#101828]">Organization Dashboard</h1>
          <p className="mt-1 text-sm text-[#667085]">Live metrics backed by your connected Syllabus Events and Organization records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/events/leaderboards" className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:border-[#0D9488]">
            <Trophy className="size-3.5 text-[#0D9488]" /> Leaderboards
          </Link>
          <Link href="/organizations#org-workspace" className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2 text-xs font-semibold text-white hover:bg-[#075E63]">
            <Plus className="size-3.5" /> Create Event
          </Link>
        </div>
      </div>

      {/* Real Database-Backed KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Published Events', value: events.length, icon: CalendarDays },
          { label: 'Total Registrations', value: totalSeatsFilled, icon: Users },
          { label: 'Certificates Issued', value: certs.length, icon: Award },
          { label: 'Organizations', value: orgs.length, icon: Building2 },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#667085]">{kpi.label}</p>
              <kpi.icon className="size-4 text-[#0D9488]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#101828] tabular-nums">{kpi.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'events', label: `All Events (${events.length})` },
          { id: 'participants', label: `Recent Registrations (${registrations.length})` },
          { id: 'organizations', label: `Organizations (${orgs.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === t.id ? 'bg-[#075E63] text-white' : 'border border-stroke-3 bg-white text-secondary'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'events' && (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((ev) => (
            <div key={ev.id} className="flex flex-col justify-between gap-4 rounded-3xl border border-stroke-3 bg-white p-5 shadow-1">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 text-[11px] font-semibold text-[#075E63]">{ev.category}</span>
                  <span className="text-xs text-[#667085]">{ev.registeredCount}/{ev.capacity || '∞'} registered</span>
                </div>
                <h2 className="mt-2 text-base font-semibold text-[#101828]">{ev.title}</h2>
                <p className="text-xs text-[#667085]">{ev.orgName} · {ev.place}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/events/${ev.slug}`} className="inline-flex items-center gap-1 rounded-full border border-stroke-3 bg-white px-3 py-1.5 text-xs font-semibold text-secondary hover:border-[#0D9488]">
                  <ExternalLink className="size-3" /> Event Page
                </Link>
                <Link href={`/events/${ev.slug}/leaderboard`} className="inline-flex items-center gap-1 rounded-full border border-stroke-3 bg-white px-3 py-1.5 text-xs font-semibold text-secondary hover:border-[#0D9488]">
                  <Trophy className="size-3" /> Leaderboard
                </Link>
                <Link href={`/events/${ev.slug}/live`} className="inline-flex items-center gap-1 rounded-full bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075E63]">
                  <Monitor className="size-3" /> Live Display
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'participants' && (
        <div className="rounded-3xl border border-stroke-3 bg-white p-5 shadow-1">
          {registrations.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#667085]">No participant registrations recorded yet in this session.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stroke-4 text-[#667085] uppercase">
                    <th className="py-2 pr-3">Participant</th>
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">Pass Token</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stroke-4">
                  {registrations.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#101828]">{r.participantName}</td>
                      <td className="py-2.5 pr-3 text-[#667085]">{r.eventTitle}</td>
                      <td className="py-2.5 pr-3 font-mono"><QrCode className="mr-1 inline size-3 text-[#0D9488]" />{r.passToken}</td>
                      <td className="py-2.5"><span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'organizations' && (
        <div className="grid gap-4 md:grid-cols-3">
          {orgs.map((o) => (
            <div key={o.id} className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101828]">
                  {o.name} {o.verified && <BadgeCheck className="size-4 text-[#0D9488]" />}
                </p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${o.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {o.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#667085]">{o.type} · {o.city || 'India'}</p>
              <p className="mt-2 text-xs text-[#667085]">{o.description}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
