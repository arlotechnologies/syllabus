'use client';

import { getCourseById, totalCourseMinutes } from '@/lib/learningCatalog';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const PROGRESS_KEY = 'syllabus-courses-v2';

export default function CourseClassroomPage() {
  const { slug } = useParams<{ slug: string }>();
  const course = useMemo(() => getCourseById(slug), [slug]);
  const [unitIdx, setUnitIdx] = useState(0);
  const [doneUnits, setDoneUnits] = useState<number[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!course) { return; }
    try {
      const all = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}') as Record<string, number[]>;
      setDoneUnits(Array.isArray(all[course.id]) ? all[course.id] : []);
      setNote(window.localStorage.getItem(`syllabus-note-${course.id}-${unitIdx}`) ?? '');
    } catch { /* ignore */ }
    setSelectedOpt(null);
  }, [course, unitIdx]);

  if (!course) {
    return (
      <main className="main-container py-32 text-center">
        <h1 className="text-heading-4 font-semibold text-[#101828]">Course not found</h1>
        <Link href="/courses" className="mt-4 inline-block text-sm font-semibold text-[#0D9488] hover:underline">
          ← Back to Syllabus Learn
        </Link>
      </main>
    );
  }

  const unit = course.units[unitIdx] ?? course.units[0];
  const pct = course.units.length > 0 ? Math.min(100, Math.round((doneUnits.length / course.units.length) * 100)) : 0;
  const completedAll = doneUnits.length >= course.units.length && course.units.length > 0;

  const markUnitDone = (idx: number) => {
    const next = doneUnits.includes(idx) ? doneUnits : [...doneUnits, idx];
    setDoneUnits(next);
    try {
      const all = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}') as Record<string, number[]>;
      all[course.id] = next;
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
    } catch { /* ignore */ }
  };

  const saveNote = (val: string) => {
    setNote(val);
    try { window.localStorage.setItem(`syllabus-note-${course.id}-${unitIdx}`, val); } catch { /* ignore */ }
  };

  const answeredCorrect = selectedOpt !== null && selectedOpt === unit.check.answer;

  return (
    <main className="main-container space-y-6 py-28 md:py-32">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#075E63] hover:underline">
          <ArrowLeft className="size-4" /> Back to Courses
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link href="/compiler" className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
            <Code2 className="size-3.5 text-[#0D9488]" /> Open CodeLab
          </Link>
          <Link href="/ai" className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075E63]">
            <Sparkles className="size-3.5" /> Ask AI Tutor
          </Link>
        </div>
      </div>

      {/* Course Header & Progress */}
      <section className="rounded-3xl border border-teal-200 bg-gradient-to-r from-[#F0FDFA] via-white to-white p-6 shadow-1">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#075E63]">
              {course.category} · {course.level} · ~{Math.max(1, Math.round(totalCourseMinutes(course) / 60))}h
            </span>
            <h1 className="text-heading-3 font-bold text-[#101828]">{course.title}</h1>
            <p className="max-w-2xl text-xs text-[#667085]">{course.summary}</p>
          </div>
          <div className="min-w-[180px] space-y-1.5 text-right">
            <p className="text-xs font-bold text-[#075E63]">{pct}% Complete ({doneUnits.length}/{course.units.length})</p>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-teal-100">
              <div className="h-full rounded-full bg-[#0D9488] transition-all" style={{ width: `${pct}%` }} />
            </div>
            {completedAll && (
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <Award className="size-3.5" /> Eligible for Syllabus Certificate
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Classroom Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Curriculum Sidebar */}
        <aside className="space-y-2 rounded-3xl border border-stroke-3 bg-white p-4 shadow-1 lg:col-span-4">
          <p className="px-2 pb-1 text-xs font-bold tracking-wider text-[#667085] uppercase">
            Course Curriculum
          </p>
          {course.units.map((u, idx) => {
            const done = doneUnits.includes(idx);
            const active = idx === unitIdx;
            return (
              <button
                key={`${u.title}-${idx}`}
                type="button"
                onClick={() => setUnitIdx(idx)}
                className={`flex w-full cursor-pointer items-start gap-2.5 rounded-2xl p-3 text-left text-xs transition ${
                  active ? 'bg-[#F0FDFA] text-[#075E63] ring-1 ring-teal-300' : 'hover:bg-[#F8FAFC] text-[#101828]'
                }`}>
                <CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300'}`} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold line-clamp-1">{idx + 1}. {u.title}</p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-[#667085]">
                    <Clock className="size-3" /> {u.mins} min · {u.source}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Lesson Content */}
        <section className="space-y-6 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stroke-4 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#0D9488]">Unit {unitIdx + 1} of {course.units.length}</p>
              <h2 className="text-heading-5 mt-0.5 font-semibold text-[#101828]">{unit.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={unit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                <BookOpen className="size-3.5 text-[#0D9488]" /> {unit.source} <ExternalLink className="size-3" />
              </a>
              {unit.gfgUrl && (
                <a
                  href={unit.gfgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                  Reference <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#101828]">Original Syllabus Study Notes</h3>
            <ul className="space-y-2">
              {unit.notes.map((n, i) => (
                <li key={i} className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-[#101828]">
                  • {n}
                </li>
              ))}
            </ul>
          </div>

          {/* Knowledge Check Quiz */}
          <div className="space-y-3 rounded-2xl border border-teal-200 bg-[#F0FDFA]/70 p-5">
            <p className="text-xs font-bold tracking-wider text-[#075E63] uppercase">Knowledge Check</p>
            <p className="text-sm font-semibold text-[#101828]">{unit.check.q}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {unit.check.options.map((opt, idx) => {
                const chosen = selectedOpt === idx;
                const isCorrect = idx === unit.check.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedOpt(idx);
                      if (idx === unit.check.answer) { markUnitDone(unitIdx); }
                    }}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      selectedOpt === null
                        ? 'border-stroke-3 bg-white text-[#101828] hover:border-[#0D9488]'
                        : isCorrect
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : chosen
                            ? 'border-red-300 bg-red-50 text-red-700'
                            : 'border-stroke-3 bg-white text-[#667085]'
                    }`}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedOpt !== null && (
              <p className={`text-xs font-medium ${answeredCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                {answeredCorrect ? '✓ Correct! Unit marked complete. ' : 'Not quite. '}
                {unit.check.why}
              </p>
            )}
          </div>

          {/* Personal Student Notes */}
          <div>
            <label className="block text-xs font-semibold text-[#101828]">My Personal Notes (saved locally)</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => saveNote(e.target.value)}
              placeholder="Write key takeaways or questions from this lesson…"
              className="mt-1.5 w-full rounded-2xl border border-stroke-3 bg-[#F8FAFC] p-3 text-xs text-[#101828] outline-none focus:border-[#0D9488] focus:bg-white"
            />
          </div>

          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stroke-4 pt-4">
            <button
              type="button"
              disabled={unitIdx === 0}
              onClick={() => setUnitIdx((i) => Math.max(0, i - 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-[#101828] disabled:opacity-40">
              <ArrowLeft className="size-3.5" /> Previous
            </button>
            <button
              type="button"
              onClick={() => markUnitDone(unitIdx)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-teal-300 bg-[#F0FDFA] px-4 py-2 text-xs font-semibold text-[#075E63]">
              <CheckCircle2 className="size-3.5" /> {doneUnits.includes(unitIdx) ? 'Completed' : 'Mark Complete'}
            </button>
            <button
              type="button"
              disabled={unitIdx >= course.units.length - 1}
              onClick={() => setUnitIdx((i) => Math.min(course.units.length - 1, i + 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2 text-xs font-semibold text-white disabled:opacity-40">
              Next lesson <ArrowRight className="size-3.5" />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
