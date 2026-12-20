'use client';

import {
  CAREER_ROLE_PROFILES,
  LEVEL_LABELS,
  type CompetencyLevel,
  type EvidenceStatus,
  type SkillGapAnalysis,
} from '@/lib/skillIntelligence';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const EVIDENCE_BADGE: Record<EvidenceStatus, { label: string; cls: string }> = {
  not_assessed: { label: 'Not assessed', cls: 'bg-slate-100 text-slate-600' },
  self_reported: { label: 'Self-reported (unverified)', cls: 'bg-amber-50 text-amber-800' },
  learning: { label: 'Learning', cls: 'bg-blue-50 text-blue-700' },
  knowledge_assessed: { label: 'Knowledge assessed', cls: 'bg-cyan-50 text-cyan-800' },
  practically_assessed: { label: 'Practically assessed', cls: 'bg-emerald-50 text-emerald-700' },
};

export default function PublicSkillGapAnalyzerPage() {
  const [roleId, setRoleId] = useState(CAREER_ROLE_PROFILES[0].id);
  const [resumeText, setResumeText] = useState('');
  const [dailyHours, setDailyHours] = useState(1.5);
  const [assessedLevels, setAssessedLevels] = useState<Record<string, CompetencyLevel>>({});
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedRole = CAREER_ROLE_PROFILES.find((r) => r.id === roleId) ?? CAREER_ROLE_PROFILES[0];

  const runAnalysis = async (overrides?: Record<string, CompetencyLevel>) => {
    setBusy(true);
    try {
      const res = await fetch('/api/skill-gap/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId,
          resumeText,
          dailyHours,
          assessedLevels: overrides ?? assessedLevels,
        }),
      });
      const data = (await res.json()) as { analysis?: SkillGapAnalysis };
      if (data.analysis) { setAnalysis(data.analysis); }
    } finally {
      setBusy(false);
    }
  };

  const setSkillAssessed = (skill: string, lvl: CompetencyLevel) => {
    const next = { ...assessedLevels, [skill]: lvl };
    setAssessedLevels(next);
    if (analysis) { void runAnalysis(next); }
  };

  return (
    <main className="main-container space-y-10 py-28 md:py-32">
      {/* Hero */}
      <section className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#075E63]">
            <Sparkles className="size-3.5" /> Syllabus Skill Intelligence
          </span>
          <h1 className="text-heading-2 font-bold tracking-tight text-[#101828]">
            Your dream career starts with knowing what to learn.
          </h1>
          <p className="text-sm leading-relaxed text-[#667085] md:text-base">
            Separates <strong>Resume Alignment</strong> (self-reported claims) from <strong>Assessed Competency</strong> and <strong>Evidence Coverage</strong> — then builds a realistic study timeline from your actual daily hours.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/courses" className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-5 py-2.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
              Explore Courses
            </Link>
            <Link href="/mentors" className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-[#F0FDFA] px-5 py-2.5 text-xs font-semibold text-[#075E63]">
              Book Mentor Guidance
            </Link>
          </div>
        </div>

        {/* Input Card */}
        <div className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6 shadow-lg lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#101828]">
              Target career role
              <select
                value={roleId}
                onChange={(e) => { setRoleId(e.target.value); setAnalysis(null); }}
                className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-xs font-medium text-[#101828]">
                {CAREER_ROLE_PROFILES.map((r) => (
                  <option key={r.id} value={r.id}>{r.title} ({r.domain})</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-[#101828]">
              Daily study time (hours / day)
              <input
                type="number"
                min={0.5}
                max={8}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Math.max(0.5, Math.min(8, Number(e.target.value) || 1.5)))}
                className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-xs text-[#101828]"
              />
            </label>
          </div>

          <p className="text-xs text-[#667085]">{selectedRole.summary}</p>

          <label className="block text-xs font-semibold text-[#101828]">
            Paste your resume text or listed skills
            <textarea
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume or skills (e.g., Python, React, SQL, Git, Docker, Verilog)…"
              className="mt-1 w-full rounded-2xl border border-stroke-3 bg-[#F8FAFC] p-3 text-xs text-[#101828] outline-none focus:border-[#0D9488] focus:bg-white"
            />
          </label>

          <button
            type="button"
            disabled={busy}
            onClick={() => void runAnalysis()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#075E63] disabled:opacity-55">
            {busy ? 'Analyzing competency evidence…' : <>Analyze Skill Gaps &amp; Generate Roadmap <ArrowRight className="size-4" /></>}
          </button>
        </div>
      </section>

      {/* Results Dashboard */}
      {analysis && (
        <section className="space-y-6">
          {/* 3 Honest Separate Indicators */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
              <p className="text-xs font-medium text-[#667085]">Resume Alignment</p>
              <p className="mt-1 text-3xl font-bold text-[#101828] tabular-nums">{analysis.resumeAlignmentPct}%</p>
              <p className="mt-1 text-[11px] text-[#667085]">Self-reported evidence only</p>
            </div>
            <div className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
              <p className="text-xs font-medium text-[#667085]">Assessed Competency</p>
              <p className="mt-1 text-3xl font-bold text-[#075E63] tabular-nums">
                {analysis.assessedAlignmentPct === null ? '—' : `${analysis.assessedAlignmentPct}%`}
              </p>
              <p className="mt-1 text-[11px] text-[#667085]">
                {analysis.assessedAlignmentPct === null ? 'Insufficient assessment evidence' : 'Relative to target role'}
              </p>
            </div>
            <div className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
              <p className="text-xs font-medium text-[#667085]">Evidence Coverage</p>
              <p className="mt-1 text-3xl font-bold text-blue-700 tabular-nums">{analysis.evidenceCoveragePct}%</p>
              <p className="mt-1 text-[11px] text-[#667085]">Role requirements assessed</p>
            </div>
            <div className="rounded-2xl border border-stroke-3 bg-white p-5 shadow-1">
              <p className="inline-flex items-center gap-1 text-xs font-medium text-[#667085]">
                <CalendarClock className="size-3.5 text-[#0D9488]" /> Preparation Timeline
              </p>
              <p className="mt-1 text-3xl font-bold text-[#101828] tabular-nums">{analysis.totalGapHours}h</p>
              <p className="mt-1 text-[11px] text-[#667085]">
                ~{analysis.estimatedDays} study days ({analysis.estimatedWeeks} wk at {analysis.dailyHours}h/day)
              </p>
            </div>
          </div>

          {/* Competency Breakdown & Evidence Matrix */}
          <div className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-heading-5 flex items-center gap-2 font-semibold text-[#101828]">
                <Target className="size-5 text-[#0D9488]" /> Competency Map: {analysis.roleTitle}
              </h2>
              <p className="text-xs text-[#667085]">Tip: Set self-assessed level (0–5) below to recalculate your timeline.</p>
            </div>
            <div className="space-y-3">
              {analysis.rows.map((r) => {
                const badge = EVIDENCE_BADGE[r.evidenceStatus];
                return (
                  <div key={r.skill} className="rounded-2xl border border-stroke-4 bg-[#F8FAFC] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#101828]">{r.skill}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>{badge.label}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${r.priority === 'high' ? 'bg-red-50 text-red-700' : r.priority === 'medium' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                          {r.priority}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[#667085]">Target: L{r.targetLevel} ({LEVEL_LABELS[r.targetLevel]})</span>
                        <select
                          aria-label={`${r.skill} self-check level`}
                          value={assessedLevels[r.skill] ?? 0}
                          onChange={(e) => setSkillAssessed(r.skill, Number(e.target.value) as CompetencyLevel)}
                          className="rounded-lg border border-stroke-3 bg-white px-2 py-1 text-[11px] font-medium text-[#101828]">
                          <option value={0}>Unassessed</option>
                          <option value={1}>L1 Awareness</option>
                          <option value={2}>L2 Foundation</option>
                          <option value={3}>L3 Applied</option>
                          <option value={4}>L4 Proficient</option>
                          <option value={5}>L5 Advanced</option>
                        </select>
                      </div>
                    </div>
                    <p className="text-xs text-[#667085]">{r.reason}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-[#075E63]">
                        <ClipboardCheck className="size-3.5" /> Skill Bridge: {r.bridgeTitle} ({r.estHours}h est.)
                      </span>
                      {r.courseId ? (
                        <Link href={`/courses/${r.courseId}`} className="inline-flex items-center gap-1 font-semibold text-[#0D9488] hover:underline">
                          <BookOpen className="size-3.5" /> Open course →
                        </Link>
                      ) : (
                        <Link href="/courses" className="inline-flex items-center gap-1 font-semibold text-[#0D9488] hover:underline">
                          Browse Learn →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personalized Weekly Roadmap */}
          <div className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 space-y-4">
            <h2 className="text-heading-5 font-semibold text-[#101828]">Generated Weekly Roadmap</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {analysis.roadmap.map((w) => (
                <div key={w.week} className="rounded-2xl border border-teal-200 bg-[#F0FDFA]/60 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#075E63]">
                    <span>Week {w.week}</span>
                    <span>{w.hours} hrs</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#101828]">
                    {w.items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#0D9488]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
