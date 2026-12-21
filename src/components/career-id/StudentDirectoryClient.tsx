'use client';

import { COVER_TEMPLATES, EVIDENCE_META } from '@/lib/careerId';
import type { PublicStudentProfile } from '@/lib/server/careerIdStore';
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

const AVAILABILITY_OPTIONS = [
  'All',
  'Open to opportunities',
  'Actively looking',
  'Seeking internships',
  'Open to freelance',
];

export default function StudentDirectoryClient({
  initialProfiles,
}: {
  initialProfiles: PublicStudentProfile[];
}) {
  const [query, setQuery] = useState('');
  const [availability, setAvailability] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('');

  const years = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProfiles) {
      for (const e of p.education) {
        if (e.graduationYear) { set.add(e.graduationYear); }
      }
    }
    return ['All', ...Array.from(set).toSorted()];
  }, [initialProfiles]);

  const topSkills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of initialProfiles) {
      for (const s of p.skills) {
        counts.set(s.name, (counts.get(s.name) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);
  }, [initialProfiles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sk = skillFilter.trim().toLowerCase();
    return initialProfiles.filter((p) => {
      if (availability !== 'All' && p.availability !== availability) { return false; }
      if (yearFilter !== 'All' && !p.education.some((e) => e.graduationYear === yearFilter)) { return false; }
      if (sk && !p.skills.some((s) => s.name.toLowerCase().includes(sk))) { return false; }
      if (q) {
        const hay = [
          p.fullName,
          p.username,
          p.headline,
          p.summary,
          p.city,
          ...p.targetRoles,
          ...p.education.map((e) => `${e.institution} ${e.branch} ${e.qualification}`),
          ...p.skills.map((s) => s.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) { return false; }
      }
      return true;
    });
  }, [initialProfiles, query, availability, yearFilter, skillFilter]);

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#0F172A]">
      {/* LinkedIn-style Brand Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB] pt-28 pb-16 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.35),transparent_50%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Users className="h-3.5 w-3.5" /> Syllabus Student Network
              </span>
              <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                Discover student talent built on Syllabus Career ID.
              </h1>
              <p className="text-sm text-blue-100 sm:text-base">
                Browse opt-in LinkedIn-style profiles published exclusively by students who joined Syllabus India — complete with verified Career IDs, education, projects, and Skills Passports.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/career-id"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1D4ED8] shadow-sm transition hover:bg-blue-50"
              >
                <Sparkles className="h-4 w-4" /> Create Your Career ID
              </Link>
              <Link
                href="/dashboard/student/profile"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Edit in Dashboard
              </Link>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid gap-3 rounded-2xl bg-white p-3 text-[#0F172A] shadow-xl sm:grid-cols-12">
            <label className="relative flex items-center sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search students by name, college, branch, skill, or target role..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-[#2563EB] focus:outline-none sm:col-span-3"
            >
              {AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt === 'All' ? 'All Availability' : opt}</option>
              ))}
            </select>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-[#2563EB] focus:outline-none sm:col-span-3"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y === 'All' ? 'All Batches' : `Class of ${y}`}</option>
              ))}
            </select>
          </div>

          {topSkills.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-blue-100">Filter by skill:</span>
              {skillFilter && (
                <button
                  type="button"
                  onClick={() => setSkillFilter('')}
                  className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1D4ED8]"
                >
                  Clear ({skillFilter}) ×
                </button>
              )}
              {topSkills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSkillFilter(sk === skillFilter ? '' : sk)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    skillFilter === sk
                      ? 'bg-white text-[#1D4ED8]'
                      : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Directory Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">
            Showing <strong className="text-[#0F172A]">{filtered.length}</strong> published student profile{filtered.length === 1 ? '' : 's'}
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" /> Students only · Opt-in visibility
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <Users className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
              {initialProfiles.length === 0
                ? 'Be the first student on the Syllabus Network'
                : 'No student profiles match those filters'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              {initialProfiles.length === 0
                ? 'Only real students who complete their Syllabus Career ID and opt into publishing appear here. Create yours now to launch your LinkedIn-style profile.'
                : 'Try clearing your search or skill filter to explore other students.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/career-id"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
              >
                Build &amp; Publish Career ID <ArrowRight className="h-4 w-4" />
              </Link>
              {initialProfiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setAvailability('All'); setYearFilter('All'); setSkillFilter(''); }}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((student) => {
              const cover = COVER_TEMPLATES.find((c) => c.id === student.coverTemplate) ?? COVER_TEMPLATES[0];
              const initials = student.fullName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase())
                .join('') || 'SY';
              const edu = student.education[0];
              return (
                <article
                  key={student.username}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className={`h-20 bg-gradient-to-r ${cover.className} p-3`}>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur">
                      {student.careerId}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-5">
                    <div className="-mt-9 flex items-end justify-between">
                      <div className="flex h-18 w-18 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-lg font-bold text-white shadow">
                        {initials}
                      </div>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {student.availability}
                      </span>
                    </div>

                    <div className="mt-3 flex-1 space-y-2">
                      <div>
                        <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                          <Link href={`/in/${student.username}`}>{student.fullName}</Link>
                        </h2>
                        <p className="font-mono text-xs text-slate-500">@{student.username}</p>
                      </div>
                      <p className="line-clamp-2 text-sm text-slate-600">
                        {student.headline || 'Syllabus India Student Member'}
                      </p>
                      <div className="space-y-1 pt-1 text-xs text-slate-500">
                        {edu && (
                          <p className="flex items-center gap-1.5">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                            <span className="line-clamp-1">{edu.institution}{edu.graduationYear ? ` · ${edu.graduationYear}` : ''}</span>
                          </p>
                        )}
                        {(student.city || student.country) && (
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{[student.city, student.country].filter(Boolean).join(', ')}</span>
                          </p>
                        )}
                        {student.targetRoles[0] && (
                          <p className="flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                            <span className="line-clamp-1">Target: {student.targetRoles.slice(0, 2).join(', ')}</span>
                          </p>
                        )}
                      </div>

                      {student.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {student.skills.slice(0, 4).map((sk) => (
                            <span
                              key={sk.id}
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${EVIDENCE_META[sk.evidence].cls}`}
                            >
                              {sk.name}
                            </span>
                          ))}
                          {student.skills.length > 4 && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                              +{student.skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/in/${student.username}`}
                      className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs font-bold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white"
                    >
                      View LinkedIn-Style Profile <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
