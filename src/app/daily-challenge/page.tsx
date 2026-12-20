'use client';

import {
  CODING_ACHIEVEMENTS,
  CURRICULUM_365,
  DIFFICULTY_DISTRIBUTION,
  getCurriculumForDay,
  getDayOfYearIst,
  getIstDateKey,
  getIstMidnightCountdown,
  getTodayChallenge,
  loadCodeArenaProgress,
  NATIVE_CHALLENGES,
  PRIZE_STRUCTURE,
  runJsPracticeTests,
  saveCodeArenaProgress,
  SUPPORTED_LANGUAGES,
  type ArenaLang,
  type CodeArenaProgress,
  type CodingChallengeProblem,
  type JsRunOutcome,
  type SubmissionRecord,
} from '@/lib/codeArena';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type ArenaTab = 'workspace' | 'calendar' | 'archive' | 'leaderboard' | 'achievements' | 'curriculum';
type LeftPane = 'description' | 'hints' | 'editorial' | 'submissions';

export default function DailyChallengePage() {
  const todayChallenge = useMemo(() => getTodayChallenge(), []);
  const todayDayNum = useMemo(() => getDayOfYearIst(), []);
  const todayDateKey = useMemo(() => getIstDateKey(), []);

  const [tab, setTab] = useState<ArenaTab>('workspace');
  const [leftPane, setLeftPane] = useState<LeftPane>('description');
  const [activeProblem, setActiveProblem] = useState<CodingChallengeProblem>(todayChallenge);
  const [lang, setLang] = useState<ArenaLang>('javascript');
  const [code, setCode] = useState(todayChallenge.starterCode.javascript);
  const [hintsShown, setHintsShown] = useState(0);
  const [showEditorial, setShowEditorial] = useState(false);

  const [countdown, setCountdown] = useState('--:--:--');
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<CodeArenaProgress>({
    solvedProblemIds: [],
    solvedDates: [],
    streak: 0,
    longestStreak: 0,
    submissions: [],
    drafts: {},
  });
  const [runOutcome, setRunOutcome] = useState<JsRunOutcome | null>(null);
  const [langNotice, setLangNotice] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  useEffect(() => {
    const loaded = loadCodeArenaProgress();
    setProgress(loaded);
    const key = `${todayChallenge.id}:javascript`;
    setCode(loaded.drafts[key] ?? todayChallenge.starterCode.javascript);
    setCountdown(getIstMidnightCountdown());
    setHydrated(true);
    const id = window.setInterval(() => setCountdown(getIstMidnightCountdown()), 1000);
    return () => window.clearInterval(id);
  }, [todayChallenge]);

  const draftKey = `${activeProblem.id}:${lang}`;

  const switchProblem = (p: CodingChallengeProblem, targetLang: ArenaLang = lang) => {
    setActiveProblem(p);
    setLang(targetLang);
    setCode(progress.drafts[`${p.id}:${targetLang}`] ?? p.starterCode[targetLang]);
    setHintsShown(0);
    setShowEditorial(false);
    setRunOutcome(null);
    setLangNotice(null);
    setLeftPane('description');
    setTab('workspace');
  };

  const switchLanguage = (nextLang: ArenaLang) => {
    setLang(nextLang);
    setCode(progress.drafts[`${activeProblem.id}:${nextLang}`] ?? activeProblem.starterCode[nextLang]);
    setRunOutcome(null);
    setLangNotice(null);
  };

  const handleCodeChange = (val: string) => {
    setCode(val);
    const next: CodeArenaProgress = {
      ...progress,
      drafts: { ...progress.drafts, [draftKey]: val },
    };
    setProgress(next);
    saveCodeArenaProgress(next);
  };

  const resetStarter = () => {
    handleCodeChange(activeProblem.starterCode[lang]);
    setRunOutcome(null);
    setLangNotice(null);
  };

  const executePractice = async (recordSubmission: boolean) => {
    if (lang !== 'javascript') {
      setRunOutcome(null);
      setLangNotice(`Instant browser execution is currently available for JavaScript practice only. Use /compiler for multi-language execution or connect Judge0/Piston for competitive ${SUPPORTED_LANGUAGES.find((l) => l.id === lang)?.label} judging.`);
      return;
    }
    setLangNotice(null);
    const result = await runJsPracticeTests(code, activeProblem);
    setRunOutcome(result);

    if (!recordSubmission) { return; }
    const isAccepted = !result.error && result.passed === result.total;
    const verdict: SubmissionRecord['verdict'] = result.error
      ? 'Runtime Error'
      : isAccepted
        ? 'Accepted (Practice)'
        : 'Wrong Answer';

    const sub: SubmissionRecord = {
      id: `sub-${Date.now()}`,
      problemId: activeProblem.id,
      problemTitle: activeProblem.title,
      language: lang,
      verdict,
      passed: result.passed,
      total: result.total,
      runtimeMs: result.runtimeMs,
      submittedAt: new Date().toISOString(),
      isDaily: activeProblem.id === todayChallenge.id,
      dateKey: todayDateKey,
    };

    const nextSolvedIds = isAccepted && !progress.solvedProblemIds.includes(activeProblem.id)
      ? [...progress.solvedProblemIds, activeProblem.id]
      : progress.solvedProblemIds;

    const alreadySolvedToday = progress.solvedDates.includes(todayDateKey);
    const nextSolvedDates = isAccepted && !alreadySolvedToday
      ? [todayDateKey, ...progress.solvedDates]
      : progress.solvedDates;
    const nextStreak = isAccepted && !alreadySolvedToday ? progress.streak + 1 : progress.streak;
    const nextLongest = Math.max(progress.longestStreak, nextStreak);

    const updated: CodeArenaProgress = {
      ...progress,
      solvedProblemIds: nextSolvedIds,
      solvedDates: nextSolvedDates,
      streak: nextStreak,
      longestStreak: nextLongest,
      submissions: [sub, ...progress.submissions].slice(0, 60),
    };
    setProgress(updated);
    saveCodeArenaProgress(updated);
    if (isAccepted) { setShowEditorial(true); }
  };

  const problemSubmissions = useMemo(
    () => progress.submissions.filter((s) => s.problemId === activeProblem.id),
    [progress.submissions, activeProblem.id]
  );

  const localAcceptedSubmissions = useMemo(
    () => progress.submissions.filter((s) => s.verdict === 'Accepted (Practice)'),
    [progress.submissions]
  );

  const diffBadge = (d: CodingChallengeProblem['difficulty']) => {
    if (d === 'Easy') { return 'bg-emerald-50 text-emerald-700 border-emerald-200'; }
    if (d === 'Medium') { return 'bg-amber-50 text-amber-800 border-amber-200'; }
    if (d === 'Hard') { return 'bg-rose-50 text-rose-700 border-rose-200'; }
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/student"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Syllabus Code Arena</p>
              <p className="text-xs text-slate-500">365 Days. 365 Challenges. One Better You.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live Challenge
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
              <Trophy className="h-3.5 w-3.5" />
              ₹{PRIZE_STRUCTURE.dailyTotalInr} Daily Pool
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 font-mono text-xs font-bold text-[#075E63] border border-teal-200">
              <Clock className="h-3.5 w-3.5" />
              {countdown} IST
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0B192C] via-[#075E63] to-[#0D9488] p-6 text-white shadow-lg sm:p-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50">
                <Sparkles className="h-3.5 w-3.5" />
                Day {String(todayDayNum).padStart(3, '0')} / 365 · {getCurriculumForDay(todayDayNum).topic}
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {todayChallenge.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-teal-50/90">
                A new algorithmic problem every midnight IST. Practice directly in the Code Arena, track your 365-day streak, and prepare for competitive coding and placements.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => switchProblem(todayChallenge)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#075E63] hover:bg-teal-50"
                >
                  <Play className="h-4 w-4" />
                  Solve Today&apos;s Challenge
                </button>
                <button
                  type="button"
                  onClick={() => setTab('calendar')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <CalendarDays className="h-4 w-4" />
                  365-Day Calendar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Daily Reward Policy</p>
                <p className="mt-1 text-2xl font-bold text-amber-300">₹{PRIZE_STRUCTURE.dailyTotalInr}</p>
                <p className="text-[11px] text-teal-100">3 × ₹{PRIZE_STRUCTURE.perWinnerInr}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Next Reset (IST)</p>
                <p className="mt-1 font-mono text-2xl font-bold">{countdown}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Current Streak</p>
                <p className="mt-1 text-2xl font-bold">{hydrated ? `${progress.streak}d` : '0d'}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Problems Solved</p>
                <p className="mt-1 text-2xl font-bold">{hydrated ? `${progress.solvedProblemIds.length}/365` : '0/365'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Primary Tabs */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'workspace', label: 'Code Arena', icon: Code2 },
            { id: 'calendar', label: '365-Day Calendar', icon: CalendarDays },
            { id: 'archive', label: `Native Problems (${NATIVE_CHALLENGES.length})`, icon: BookOpen },
            { id: 'leaderboard', label: 'Leaderboard & Rewards', icon: Trophy },
            { id: 'achievements', label: 'Achievements', icon: Award },
            { id: 'curriculum', label: 'Annual Curriculum', icon: Flame },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ArenaTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active ? 'bg-[#075E63] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* 1. CODING WORKSPACE */}
        {tab === 'workspace' && (
          <section className="mt-6 grid gap-5 lg:grid-cols-12">
            {/* Left Problem Panel */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5">
              <div className="flex flex-wrap gap-1 border-b border-slate-100 p-2">
                {(['description', 'hints', 'editorial', 'submissions'] as LeftPane[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setLeftPane(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      leftPane === p ? 'bg-teal-50 text-[#075E63]' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p === 'submissions' ? `Submissions (${problemSubmissions.length})` : p}
                  </button>
                ))}
              </div>

              <div className="flex-1 space-y-4 p-5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    Day {String(activeProblem.daySlot).padStart(3, '0')}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${diffBadge(activeProblem.difficulty)}`}>
                    {activeProblem.difficulty}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{activeProblem.topic}</span>
                </div>

                <h2 className="text-xl font-bold text-[#101828]">{activeProblem.title}</h2>

                {leftPane === 'description' && (
                  <div className="space-y-4">
                    <p className="leading-relaxed text-slate-700">{activeProblem.statement}</p>
                    <div className="rounded-xl bg-slate-50 p-3 text-xs">
                      <p><strong>Input:</strong> {activeProblem.inputFormat}</p>
                      <p className="mt-1"><strong>Output:</strong> {activeProblem.outputFormat}</p>
                      <p className="mt-1"><strong>Expected Complexity:</strong> {activeProblem.timeComplexity} time · {activeProblem.spaceComplexity} space</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Constraints</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {activeProblem.constraints.map((c) => <li key={c}>{c}</li>)}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Sample Test Cases ({activeProblem.sampleTests.length} public / {activeProblem.totalConfiguredTests} planned)
                      </p>
                      {activeProblem.sampleTests.map((tc, i) => (
                        <div key={tc.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 font-mono text-xs">
                          <p className="text-slate-600"><strong>Example {i + 1}:</strong> {tc.displayInput}</p>
                          <p className="mt-0.5 text-[#075E63]"><strong>Output:</strong> {tc.displayOutput}</p>
                          {tc.explanation && <p className="mt-1 font-sans text-slate-500">{tc.explanation}</p>}
                        </div>
                      ))}
                    </div>
                    {activeProblem.externalRef && (
                      <a
                        href={activeProblem.externalRef.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        External reference ({activeProblem.externalRef.platform}): {activeProblem.externalRef.label}
                      </a>
                    )}
                  </div>
                )}

                {leftPane === 'hints' && (
                  <div className="space-y-3">
                    {activeProblem.hints.slice(0, hintsShown).map((h, idx) => (
                      <div key={h} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                        <strong>Hint {idx + 1}:</strong> {h}
                      </div>
                    ))}
                    {hintsShown < activeProblem.hints.length ? (
                      <button
                        type="button"
                        onClick={() => setHintsShown((c) => c + 1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                      >
                        <Lightbulb className="h-4 w-4" />
                        Reveal Hint {hintsShown + 1} of {activeProblem.hints.length}
                      </button>
                    ) : (
                      <p className="text-xs text-slate-500">All hints revealed.</p>
                    )}
                  </div>
                )}

                {leftPane === 'editorial' && (
                  showEditorial ? (
                    <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-[#075E63]">
                      <p className="font-bold">Official Solution Approach</p>
                      <p className="leading-relaxed">{activeProblem.editorial}</p>
                      <p className="font-mono">Time: {activeProblem.timeComplexity} · Space: {activeProblem.spaceComplexity}</p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
                      <p className="text-xs text-slate-600">Try solving the challenge first, or reveal the editorial for learning.</p>
                      <button
                        type="button"
                        onClick={() => setShowEditorial(true)}
                        className="mt-3 rounded-lg bg-[#075E63] px-4 py-2 text-xs font-bold text-white"
                      >
                        Reveal Editorial
                      </button>
                    </div>
                  )
                )}

                {leftPane === 'submissions' && (
                  problemSubmissions.length === 0 ? (
                    <p className="text-xs text-slate-500">No submissions yet for this problem.</p>
                  ) : (
                    <div className="space-y-2">
                      {problemSubmissions.map((s) => (
                        <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                          <div>
                            <p className={`font-bold ${s.verdict === 'Accepted (Practice)' ? 'text-emerald-700' : 'text-rose-700'}`}>{s.verdict}</p>
                            <p className="text-slate-500">{s.language} · {s.passed}/{s.total} sample tests · {s.runtimeMs}ms</p>
                          </div>
                          <span className="text-[11px] text-slate-400">{new Date(s.submittedAt).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Right Code Editor & Results */}
            <div className="flex flex-col space-y-4 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-teal-50 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={lang}
                      onChange={(e) => switchLanguage(e.target.value as ArenaLang)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>{l.label}</option>
                      ))}
                    </select>
                    <span className="hidden text-[11px] text-slate-400 sm:inline">
                      {SUPPORTED_LANGUAGES.find((l) => l.id === lang)?.runtimeNote}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={resetStarter}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>

                <textarea
                  rows={14}
                  spellCheck={false}
                  value={code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  className="w-full resize-y bg-slate-950 p-4 font-mono text-sm leading-relaxed text-teal-50 focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-900 px-4 py-3">
                  <p className="text-[11px] text-slate-400">
                    Draft auto-saved locally · Competitive cash-prize judging requires isolated server Judge0/Piston.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => executePractice(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-4 py-2 text-xs font-bold text-teal-200 hover:bg-teal-500/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Run Sample Tests
                    </button>
                    <button
                      type="button"
                      onClick={() => executePractice(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f766e]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Submit Practice
                    </button>
                  </div>
                </div>
              </div>

              {langNotice && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p>{langNotice}</p>
                    <Link href="/compiler" className="mt-1 inline-block font-bold underline">Open Online Compiler →</Link>
                  </div>
                </div>
              )}

              {runOutcome && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className={`text-sm font-bold ${!runOutcome.error && runOutcome.passed === runOutcome.total ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {runOutcome.error
                        ? `Runtime / Syntax Error: ${runOutcome.error}`
                        : `Sample Tests: ${runOutcome.passed} / ${runOutcome.total} Passed`}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">{runOutcome.runtimeMs} ms (browser practice)</span>
                  </div>
                  <div className="space-y-2">
                    {runOutcome.cases.map((tc, i) => (
                      <div
                        key={tc.id}
                        className={`rounded-xl border p-3 font-mono text-xs ${
                          tc.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          {tc.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          Case {i + 1}: {tc.ok ? 'Passed' : 'Failed'}
                        </div>
                        <p className="mt-1">Input: {tc.input}</p>
                        <p>Expected: {tc.expected} · Actual: {tc.actual}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 2. 365-DAY CALENDAR */}
        {tab === 'calendar' && (
          <section className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#101828]">365-Day Coding Journey</h2>
                <p className="text-xs text-slate-600">
                  Solved: <strong>{progress.solvedProblemIds.length}/365</strong> · Current Streak: <strong>{progress.streak}d</strong> · Longest: <strong>{progress.longestStreak}d</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-500" /> Today</span>
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-teal-500" /> Has Native Sample</span>
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-200" /> Scheduled Slot</span>
              </div>
            </div>

            <div className="grid grid-cols-13 gap-1.5 sm:grid-cols-25 lg:grid-cols-37">
              {Array.from({ length: 365 }, (_, i) => i + 1).map((day) => {
                const isToday = day === todayDayNum;
                const native = NATIVE_CHALLENGES.find((c) => c.daySlot === day);
                const solved = native && progress.solvedProblemIds.includes(native.id);
                let cls = 'bg-slate-100 hover:bg-slate-300';
                if (solved) { cls = 'bg-teal-600'; }
                else if (isToday) { cls = 'bg-emerald-500 ring-2 ring-emerald-200'; }
                else if (native) { cls = 'bg-teal-300 hover:bg-teal-400'; }
                return (
                  <button
                    key={day}
                    type="button"
                    aria-label={`Day ${day}`}
                    onMouseEnter={() => setHoveredDay(day)}
                    onClick={() => { if (native) { switchProblem(native); } }}
                    className={`h-4 w-4 rounded-sm transition ${cls}`}
                  />
                );
              })}
            </div>

            {hoveredDay && (
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
                <strong>Day {String(hoveredDay).padStart(3, '0')}:</strong> {getCurriculumForDay(hoveredDay).topic} ({getCurriculumForDay(hoveredDay).primaryDifficulty})
                {NATIVE_CHALLENGES.find((c) => c.daySlot === hoveredDay) ? ' — Click square to open native problem.' : ' — Planned curriculum slot.'}
              </div>
            )}
          </section>
        )}

        {/* 3. ARCHIVE */}
        {tab === 'archive' && (
          <section className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {NATIVE_CHALLENGES.map((p) => {
              const solved = progress.solvedProblemIds.includes(p.id);
              return (
                <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-500">Day {String(p.daySlot).padStart(3, '0')}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${diffBadge(p.difficulty)}`}>{p.difficulty}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#101828]">{p.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{p.topic} · {p.sampleTests.length} public / {p.totalConfiguredTests} planned tests</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`text-xs font-semibold ${solved ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {solved ? 'Solved ✓' : 'Unsolved'}
                    </span>
                    <button
                      type="button"
                      onClick={() => switchProblem(p)}
                      className="rounded-lg bg-[#075E63] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#064e52]"
                    >
                      Open Arena
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* 4. LEADERBOARD & REWARDS */}
        {tab === 'leaderboard' && (
          <section className="mt-6 space-y-5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h3 className="font-bold">Cash-Prize Integrity &amp; Server Judge Requirement</h3>
                  <p className="mt-1 text-xs leading-relaxed">
                    Configured reward structure: <strong>3 winners × ₹{PRIZE_STRUCTURE.perWinnerInr} = ₹{PRIZE_STRUCTURE.dailyTotalInr}/day (₹{PRIZE_STRUCTURE.annualBudgetInr.toLocaleString('en-IN')}/year)</strong>.
                    Winners must be ranked strictly by <strong>server-recorded receipt time of the first Accepted submission</strong> on an isolated server-side Judge0/Piston cluster — never browser execution. No fake winners or simulated payouts are shown below.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#101828]">Your Accepted Practice Submissions</h3>
              {localAcceptedSubmissions.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">No accepted practice submissions yet. Solve today&apos;s challenge in JavaScript to record your first entry.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {localAcceptedSubmissions.map((s, idx) => (
                    <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <div>
                        <span className="font-bold text-[#075E63]">#{idx + 1}</span> {s.problemTitle}
                        <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs">{s.language}</span>
                      </div>
                      <span className="text-xs text-slate-500">{s.passed}/{s.total} passed · {s.runtimeMs}ms · {new Date(s.submittedAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 5. ACHIEVEMENTS */}
        {tab === 'achievements' && (
          <section className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CODING_ACHIEVEMENTS.map((ach) => {
              const value = ach.metric === 'streak' ? progress.longestStreak : progress.solvedProblemIds.length;
              const unlocked = value >= ach.target;
              const pct = Math.min(100, Math.round((value / ach.target) * 100));
              return (
                <div key={ach.id} className={`rounded-2xl border p-5 ${unlocked ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[#101828]">{ach.title}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {unlocked ? 'Unlocked' : `${value}/${ach.target}`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ach.requirement}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-full rounded-full ${unlocked ? 'bg-emerald-500' : 'bg-[#0D9488]'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* 6. ANNUAL CURRICULUM */}
        {tab === 'curriculum' && (
          <section className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DIFFICULTY_DISTRIBUTION.map((d) => (
                <div key={d.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase text-[#0D9488]">{d.label}</p>
                  <p className="mt-1 text-2xl font-bold text-[#101828]">{d.count} challenges</p>
                  <p className="text-xs text-slate-500">{d.purpose}</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Days</th>
                    <th className="px-4 py-3">Curriculum Topic</th>
                    <th className="px-4 py-3">Count</th>
                    <th className="px-4 py-3">Primary Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CURRICULUM_365.map((b) => (
                    <tr key={b.startDay} className={todayDayNum >= b.startDay && todayDayNum <= b.endDay ? 'bg-teal-50/70' : ''}>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold">Days {b.startDay}–{b.endDay}</td>
                      <td className="px-4 py-2.5 font-medium">{b.topic}</td>
                      <td className="px-4 py-2.5 text-slate-600">{b.count}</td>
                      <td className="px-4 py-2.5">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${diffBadge(b.primaryDifficulty)}`}>
                          {b.primaryDifficulty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
