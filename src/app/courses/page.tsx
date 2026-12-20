'use client';

import {
  LEARNING_PATHS,
  TRUSTED_SOURCES,
  getAllCourses,
  totalCourseMinutes,
  type Level,
} from '@/lib/learningCatalog';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

export default function CoursesCatalogPage() {
  const courses = useMemo(() => getAllCourses(), []);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState<'All' | Level>('All');
  const [progressMap, setProgressMap] = useState<Record<string, number[]>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('syllabus-courses-v2');
      if (raw) { setProgressMap(JSON.parse(raw) as Record<string, number[]>); }
    } catch { /* ignore */ }
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== 'All' && c.category !== category) { return false; }
      if (level !== 'All' && c.level !== level) { return false; }
      if (!query) { return true; }
      return `${c.title} ${c.summary} ${c.category} ${c.outcomes.join(' ')}`.toLowerCase().includes(query);
    });
  }, [courses, q, category, level]);

  const completedTotal = useMemo(
    () => courses.filter((c) => (progressMap[c.id]?.length ?? 0) >= c.units.length && c.units.length > 0).length,
    [courses, progressMap],
  );

  return (
    <main className="main-container space-y-12 py-28 md:py-32">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#075E63] via-[#0D9488] to-[#0f172a] p-8 text-white shadow-xl md:p-12">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#CCFBF1]">
            <Sparkles className="size-3.5" /> Syllabus Learn · Interactive Classroom
          </span>
          <h1 className="text-heading-2 font-bold text-white">Learn without limits.</h1>
          <p className="text-sm leading-relaxed text-white/85 md:text-base">
            Build real skills through structured modules, original Syllabus notes, official documentation, interactive knowledge checks, CodeLab practice, and verifiable completion certificates.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href="#catalog" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#075E63] hover:bg-[#CCFBF1]">
              Explore courses <ArrowRight className="size-4" />
            </a>
            <Link href="/compiler" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20">
              <Code2 className="size-4" /> Open CodeLab
            </Link>
          </div>
          <div className="flex flex-wrap gap-4 pt-3 text-xs font-medium text-[#CCFBF1]">
            <span>{courses.length} Active Courses</span>
            <span>·</span>
            <span>{LEARNING_PATHS.length} Career Paths</span>
            <span>·</span>
            <span>{TRUSTED_SOURCES.length} Trusted Publishers</span>
            {completedTotal > 0 && <><span>·</span><span>{completedTotal} Completed by You</span></>}
          </div>
        </div>
      </section>

      {/* Career Learning Paths */}
      <section className="space-y-5">
        <div>
          <span className="inline-flex rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#075E63]">
            Structured Roadmaps
          </span>
          <h2 className="text-heading-4 mt-2 font-semibold text-[#101828]">Career Learning Paths</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {LEARNING_PATHS.map((p) => (
            <div key={p.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border border-stroke-3 bg-white shadow-1 transition hover:border-[#0D9488]">
              <div className={`bg-gradient-to-br p-5 text-white ${p.gradient}`}>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold">{p.level} · ~{p.estHours}h</span>
                <h3 className="mt-2 text-lg font-bold">{p.title}</h3>
                <p className="mt-1 text-xs text-white/80">{p.domain}</p>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="text-xs leading-relaxed text-[#667085]">{p.summary}</p>
                <div className="mt-auto space-y-1 border-t border-stroke-4 pt-3 text-[11px] text-[#101828]">
                  <p className="font-semibold">Projects: {p.projects.join(' · ')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Filterable Course Catalog */}
      <section id="catalog" className="scroll-mt-28 space-y-5">
        <div className="flex flex-col gap-3 rounded-3xl border border-stroke-3 bg-white p-4 shadow-1 md:p-5 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex-1 lg:max-w-md">
            <Search className="text-secondary/40 pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search courses, skills, or topics…"
              className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-[#F8FAFC] py-2.5 pr-4 pl-10 outline-none focus:border-[#0D9488] focus:bg-white"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value as 'All' | Level)} className="rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-xs font-medium text-[#101828]">
              <option value="All">Level: All</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === c ? 'bg-[#075E63] text-white' : 'bg-[#F1F5F9] text-[#667085] hover:bg-[#F0FDFA] hover:text-[#075E63]'
                  }`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const doneCount = progressMap[c.id]?.length ?? 0;
            const totalUnits = c.units.length;
            const pct = totalUnits > 0 ? Math.min(100, Math.round((doneCount / totalUnits) * 100)) : 0;
            const mins = totalCourseMinutes(c);
            const hrs = Math.max(1, Math.round(mins / 60));

            return (
              <article key={c.id} className="group flex flex-col justify-between rounded-3xl border border-stroke-3 bg-white p-5 shadow-1 transition hover:-translate-y-0.5 hover:border-[#0D9488] hover:shadow-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F0FDFA] px-3 py-1 text-[11px] font-semibold text-[#075E63]">{c.category}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-[#667085]">{c.level}</span>
                  </div>
                  <h3 className="text-tagline-1 font-semibold text-[#101828]">{c.title}</h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#667085]">{c.summary}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-[#667085]">
                    <span className="inline-flex items-center gap-1"><Layers className="size-3.5 text-[#0D9488]" /> {totalUnits} units</span>
                    <span className="inline-flex items-center gap-1"><Clock className="size-3.5 text-[#0D9488]" /> ~{hrs}h est.</span>
                    <span className="inline-flex items-center gap-1"><Award className="size-3.5 text-[#0D9488]" /> Syllabus Cert</span>
                  </div>
                  {doneCount > 0 && (
                    <div className="space-y-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#0D9488]" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#075E63]">
                        <CheckCircle2 className="size-3" /> {doneCount}/{totalUnits} completed ({pct}%)
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-stroke-4 pt-4">
                  <Link
                    href={`/courses/${c.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#075E63]">
                    {doneCount > 0 ? 'Continue learning' : 'Start learning'} <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    href="/dashboard/student/courses"
                    className="inline-flex items-center justify-center rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                    <BookOpen className="size-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Trusted Educational Sources */}
      <section className="space-y-4 rounded-3xl border border-stroke-3 bg-[#F8FAFC] p-6 md:p-8">
        <div>
          <h2 className="text-heading-5 font-semibold text-[#101828]">Trusted Educational Resources &amp; Official Docs</h2>
          <p className="mt-1 text-xs text-[#667085]">
            Learn with attributed official documentation, open courseware, and original Syllabus notes. Certificates issued by Syllabus clearly identify Syllabus as the issuer.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {TRUSTED_SOURCES.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-2xl border border-stroke-3 bg-white px-4 py-3 text-xs transition hover:border-[#0D9488]">
              <div>
                <p className="font-semibold text-[#101828]">{s.name}</p>
                <p className="text-[11px] text-[#667085]">{s.domain} · {s.type}</p>
              </div>
              <ExternalLink className="size-3.5 shrink-0 text-[#0D9488]" />
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
