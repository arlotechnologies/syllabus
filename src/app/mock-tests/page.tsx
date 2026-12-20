'use client';

import {
  ARENA_DOMAINS,
  ARENA_QUESTIONS,
  ARENA_SERIES,
  ARENA_TESTS,
  buildCustomTest,
  getDailyChallengeTest,
  getTodayKey,
  gradeAttempt,
  isCorrectResponse,
  MARKING_POLICIES,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS,
  type ArenaAttempt,
  type ArenaDifficulty,
  type ArenaDomain,
  type ArenaQuestion,
  type ArenaTest,
  type AttemptMode,
  type DailyChallengeState,
  type MarkingPolicyId,
  type RevisionItem,
} from '@/lib/testArena';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  History,
  Layers,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type ArenaTab = 'explore' | 'role' | 'company' | 'series' | 'daily' | 'custom' | 'revision' | 'history';

const QUESTION_MAP = new Map<string, ArenaQuestion>(ARENA_QUESTIONS.map((q) => [q.id, q]));

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function TestArenaPage() {
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<ArenaTab>('explore');

  // Persisted student state
  const [attempts, setAttempts] = useState<ArenaAttempt[]>([]);
  const [savedTestIds, setSavedTestIds] = useState<string[]>([]);
  const [daily, setDaily] = useState<DailyChallengeState>({ completedDates: [], streak: 0 });
  const [revision, setRevision] = useState<Record<string, RevisionItem>>({});

  // Filters
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | ArenaDomain>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | ArenaDifficulty>('all');

  // Custom Test Builder state
  const [customDomain, setCustomDomain] = useState<'all' | ArenaDomain>('all');
  const [customDiff, setCustomDiff] = useState<'all' | ArenaDifficulty>('all');
  const [customCount, setCustomCount] = useState(6);
  const [customDuration, setCustomDuration] = useState(12);
  const [customPolicy, setCustomPolicy] = useState<MarkingPolicyId>('standard');
  const [customMode, setCustomMode] = useState<AttemptMode>('exam');
  const [customNotice, setCustomNotice] = useState<string | null>(null);

  // Active Exam / Result state
  const [activeAttempt, setActiveAttempt] = useState<ArenaAttempt | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [viewingResult, setViewingResult] = useState<ArenaAttempt | null>(null);

  const dailyTest = useMemo(() => getDailyChallengeTest(), []);
  const todayKey = useMemo(() => getTodayKey(), []);
  const dailyDoneToday = daily.completedDates.includes(todayKey);

  useEffect(() => {
    setAttempts(safeReadJSON<ArenaAttempt[]>(STORAGE_KEYS.attempts, []));
    setSavedTestIds(safeReadJSON<string[]>(STORAGE_KEYS.savedTests, []));
    setDaily(safeReadJSON<DailyChallengeState>(STORAGE_KEYS.daily, { completedDates: [], streak: 0 }));
    setRevision(safeReadJSON<Record<string, RevisionItem>>(STORAGE_KEYS.revision, {}));
    setHydrated(true);
  }, []);

  // Live countdown timer for active exam
  useEffect(() => {
    if (!activeAttempt || activeAttempt.status !== 'in_progress') { return; }
    const update = () => {
      const remain = Math.max(0, Math.floor((new Date(activeAttempt.deadlineAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(remain);
      if (remain === 0) {
        handleSubmitAttempt(activeAttempt);
      }
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [activeAttempt?.id, activeAttempt?.status]);

  const persistAttempts = (next: ArenaAttempt[]) => {
    setAttempts(next);
    safeWriteJSON(STORAGE_KEYS.attempts, next.slice(0, 40));
  };

  const toggleSaveTest = (testId: string) => {
    const next = savedTestIds.includes(testId)
      ? savedTestIds.filter((id) => id !== testId)
      : [...savedTestIds, testId];
    setSavedTestIds(next);
    safeWriteJSON(STORAGE_KEYS.savedTests, next);
  };

  const toggleBookmarkQuestion = (questionId: string) => {
    const existing = revision[questionId];
    const next = { ...revision };
    if (!existing) {
      next[questionId] = { questionId, reason: 'bookmarked', note: '', updatedAt: new Date().toISOString() };
    } else if (existing.reason === 'bookmarked') {
      delete next[questionId];
    } else if (existing.reason === 'incorrect') {
      next[questionId] = { ...existing, reason: 'both', updatedAt: new Date().toISOString() };
    } else {
      next[questionId] = { ...existing, reason: 'incorrect', updatedAt: new Date().toISOString() };
    }
    setRevision(next);
    safeWriteJSON(STORAGE_KEYS.revision, next);
  };

  const updateRevisionNote = (questionId: string, note: string) => {
    const existing = revision[questionId] ?? { questionId, reason: 'bookmarked' as const, note: '', updatedAt: new Date().toISOString() };
    const next = { ...revision, [questionId]: { ...existing, note, updatedAt: new Date().toISOString() } };
    setRevision(next);
    safeWriteJSON(STORAGE_KEYS.revision, next);
  };

  const startTest = (test: ArenaTest, mode: AttemptMode) => {
    const now = new Date();
    const deadline = new Date(now.getTime() + test.durationMinutes * 60 * 1000);
    const attempt: ArenaAttempt = {
      id: `att-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      domain: test.domain,
      format: test.format,
      mode,
      markingPolicy: mode === 'practice' ? 'standard' : test.markingPolicy,
      questionIds: test.questionIds,
      responses: {},
      markedForReview: [],
      startedAt: now.toISOString(),
      deadlineAt: deadline.toISOString(),
      status: 'in_progress',
    };
    setViewingResult(null);
    setConfirmSubmit(false);
    setCurrentIdx(0);
    setSecondsLeft(test.durationMinutes * 60);
    setActiveAttempt(attempt);
  };

  const handleSubmitAttempt = (target: ArenaAttempt) => {
    const graded = gradeAttempt(target);
    const nextAttempts = [graded, ...attempts.filter((a) => a.id !== graded.id)];
    persistAttempts(nextAttempts);

    // Auto-add incorrect questions into Revision Notebook
    const nextRev = { ...revision };
    for (const qid of graded.questionIds) {
      const q = QUESTION_MAP.get(qid);
      if (!q) { continue; }
      const resp = graded.responses[qid];
      if (resp !== undefined && resp.trim() !== '' && !isCorrectResponse(q, resp)) {
        const existing = nextRev[qid];
        if (!existing) {
          nextRev[qid] = { questionId: qid, reason: 'incorrect', note: '', updatedAt: new Date().toISOString() };
        } else if (existing.reason === 'bookmarked') {
          nextRev[qid] = { ...existing, reason: 'both', updatedAt: new Date().toISOString() };
        }
      }
    }
    setRevision(nextRev);
    safeWriteJSON(STORAGE_KEYS.revision, nextRev);

    // Daily challenge completion tracking (no duplicate streak increment same day)
    if (graded.format === 'daily' && !daily.completedDates.includes(todayKey)) {
      const updatedDaily: DailyChallengeState = {
        completedDates: [todayKey, ...daily.completedDates].slice(0, 60),
        streak: daily.streak + 1,
        lastCompletedDate: todayKey,
      };
      setDaily(updatedDaily);
      safeWriteJSON(STORAGE_KEYS.daily, updatedDaily);
    }

    setConfirmSubmit(false);
    setActiveAttempt(null);
    setViewingResult(graded);
  };

  const filteredTests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARENA_TESTS.filter((t) => {
      if (tab === 'role' && t.format !== 'role') { return false; }
      if (tab === 'company' && t.format !== 'company-style') { return false; }
      if (domainFilter !== 'all' && t.domain !== domainFilter) { return false; }
      if (difficultyFilter !== 'all' && t.difficulty !== difficultyFilter) { return false; }
      if (q && !`${t.title} ${t.subtitle} ${t.topics.join(' ')} ${t.roleTag ?? ''} ${t.companyTag ?? ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tab, search, domainFilter, difficultyFilter]);

  const kpis = useMemo(() => {
    const completed = attempts.filter((a) => a.status === 'completed');
    const solved = completed.reduce((s, a) => s + (a.correctCount ?? 0) + (a.incorrectCount ?? 0), 0);
    const avgAccuracy = completed.length
      ? Math.round(completed.reduce((s, a) => s + (a.accuracyPct ?? 0), 0) / completed.length)
      : null;
    const totalMinutes = Math.round(completed.reduce((s, a) => s + (a.timeTakenSec ?? 0), 0) / 60);
    return {
      completed: completed.length,
      avgAccuracy,
      solved,
      totalMinutes,
    };
  }, [attempts]);

  const bestScoreForTest = (testId: string): string | null => {
    const matching = attempts.filter((a) => a.testId === testId && a.status === 'completed' && typeof a.awardedMarks === 'number');
    if (!matching.length) { return null; }
    const best = matching.reduce((b, cur) => ((cur.awardedMarks ?? 0) > (b.awardedMarks ?? 0) ? cur : b), matching[0]);
    return `${best.awardedMarks}/${best.maxMarks}`;
  };

  const downloadResultReport = (att: ArenaAttempt) => {
    const lines = [
      'SYLLABUS TEST ARENA — RESULT REPORT',
      '===================================',
      `Assessment: ${att.testTitle}`,
      `Mode: ${att.mode.toUpperCase()} · Marking: ${MARKING_POLICIES[att.markingPolicy].label}`,
      `Completed: ${att.submittedAt ? new Date(att.submittedAt).toLocaleString() : ''}`,
      `Score: ${att.awardedMarks}/${att.maxMarks}`,
      `Accuracy: ${att.accuracyPct}% · Completion: ${att.completionPct}%`,
      `Correct: ${att.correctCount} | Incorrect: ${att.incorrectCount} | Unanswered: ${att.unansweredCount}`,
      '',
      'TOPIC PERFORMANCE',
      '-----------------',
      ...(att.topicStats ?? []).map((t) => `- ${t.topic}: ${t.correct}/${t.total} (${t.pct}%)`),
      '',
      'QUESTION REVIEW',
      '---------------',
      ...att.questionIds.map((qid, i) => {
        const q = QUESTION_MAP.get(qid);
        if (!q) { return ''; }
        const ok = isCorrectResponse(q, att.responses[qid]);
        return `Q${i + 1} [${ok ? 'CORRECT' : att.responses[qid] ? 'INCORRECT' : 'UNANSWERED'}]: ${q.statement}\n   Explanation: ${q.explanation}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syllabus-test-report-${att.testId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const launchCustomTest = () => {
    const { test, availableCount } = buildCustomTest({
      domain: customDomain,
      difficulty: customDiff,
      count: customCount,
      durationMinutes: customDuration,
      markingPolicy: customPolicy,
    });
    if (!test) {
      setCustomNotice('No reviewed questions match that filter combination yet. Try broadening Domain or Difficulty.');
      return;
    }
    if (availableCount < customCount) {
      setCustomNotice(`Loaded all ${availableCount} approved questions currently available for this filter.`);
    } else {
      setCustomNotice(null);
    }
    startTest(test, customMode);
  };

  const retryIncorrectFromRevision = () => {
    const ids = Object.values(revision)
      .filter((r) => r.reason === 'incorrect' || r.reason === 'both')
      .map((r) => r.questionId);
    const { test } = buildCustomTest({
      domain: 'all',
      difficulty: 'all',
      count: ids.length,
      durationMinutes: Math.max(5, ids.length * 2),
      markingPolicy: 'standard',
      onlyQuestionIds: ids,
      title: 'Revision — Incorrect Questions Retry',
    });
    if (test) { startTest(test, 'practice'); }
  };

  const revisionList = useMemo(() => Object.values(revision), [revision]);

  /* ───────── ACTIVE EXAM WORKSPACE ───────── */
  if (activeAttempt) {
    const qId = activeAttempt.questionIds[currentIdx];
    const q = QUESTION_MAP.get(qId);
    const resp = activeAttempt.responses[qId] ?? '';
    const isMarked = activeAttempt.markedForReview.includes(qId);
    const isBookmarked = Boolean(revision[qId] && (revision[qId].reason === 'bookmarked' || revision[qId].reason === 'both'));
    const answeredCount = activeAttempt.questionIds.filter((id) => (activeAttempt.responses[id] ?? '').trim() !== '').length;
    const unansweredCount = activeAttempt.questionIds.length - answeredCount;
    const isPracticeGraded = activeAttempt.mode === 'practice' && resp.trim() !== '';

    const setResponse = (val: string) => {
      setActiveAttempt({
        ...activeAttempt,
        responses: { ...activeAttempt.responses, [qId]: val },
      });
    };

    const toggleReview = () => {
      const next = isMarked
        ? activeAttempt.markedForReview.filter((id) => id !== qId)
        : [...activeAttempt.markedForReview, qId];
      setActiveAttempt({ ...activeAttempt, markedForReview: next });
    };

    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                {activeAttempt.mode === 'practice' ? 'Practice Mode' : 'Examination Mode'} · {MARKING_POLICIES[activeAttempt.markingPolicy].label}
              </p>
              <h1 className="text-lg font-bold text-[#101828]">{activeAttempt.testTitle}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-sm font-bold ${
                secondsLeft < 60 ? 'bg-rose-100 text-rose-700' : 'bg-teal-50 text-[#075E63]'
              }`}>
                <Clock className="h-4 w-4" />
                {formatClock(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="rounded-lg bg-[#075E63] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#064e52]"
              >
                Submit Test
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-12 sm:px-6">
          {/* Question Card */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
            {q && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-[#075E63]">
                      Question {currentIdx + 1} of {activeAttempt.questionIds.length}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">{q.topic}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">{q.difficulty}</span>
                    <span className="font-medium text-slate-500">+{q.marks} {activeAttempt.markingPolicy === 'negative' && q.negativeMarks > 0 ? `/ −${q.negativeMarks}` : '/ 0'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmarkQuestion(q.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {isBookmarked ? <BookmarkCheck className="h-3.5 w-3.5 text-[#0D9488]" /> : <Bookmark className="h-3.5 w-3.5" />}
                    {isBookmarked ? 'Saved' : 'Bookmark'}
                  </button>
                </div>

                <h2 className="text-lg font-semibold leading-relaxed text-[#101828]">{q.statement}</h2>

                {q.codeSnippet && (
                  <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-sm text-teal-50">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                {q.options ? (
                  <div className="space-y-2.5">
                    {q.options.map((opt, idx) => {
                      const val = String(idx);
                      const selected = resp === val;
                      const isCorrect = val === q.correctAnswer;
                      let cls = 'border-slate-200 bg-white text-slate-800 hover:border-teal-300';
                      if (isPracticeGraded) {
                        if (isCorrect) { cls = 'border-emerald-500 bg-emerald-50 text-emerald-900'; }
                        else if (selected && !isCorrect) { cls = 'border-rose-400 bg-rose-50 text-rose-900'; }
                      } else if (selected) {
                        cls = 'border-[#0D9488] bg-teal-50 text-[#075E63] ring-1 ring-[#0D9488]';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setResponse(val)}
                          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${cls}`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {q.type === 'numerical' ? 'Enter Numerical Answer' : 'Enter Output'}
                    </label>
                    <input
                      type="text"
                      value={resp}
                      onChange={(e) => setResponse(e.target.value)}
                      placeholder={q.type === 'numerical' ? 'e.g. 4' : 'Type exact console output'}
                      className="w-full max-w-sm rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                )}

                {/* Instant explanation in Practice Mode */}
                {isPracticeGraded && (
                  <div className={`rounded-xl border p-4 text-sm ${
                    isCorrectResponse(q, resp) ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
                  }`}>
                    <p className="font-bold">
                      {isCorrectResponse(q, resp) ? 'Correct answer!' : 'Not quite right.'}
                    </p>
                    <p className="mt-1">{q.explanation}</p>
                    <p className="mt-1 text-xs opacity-90"><strong>Common mistake:</strong> {q.commonMistake}</p>
                  </div>
                )}

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => setResponse('')}
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={toggleReview}
                      className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                        isMarked ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isMarked ? 'Marked for Review' : 'Mark for Review'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentIdx + 1 < activeAttempt.questionIds.length) {
                        setCurrentIdx((i) => i + 1);
                      } else {
                        setConfirmSubmit(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]"
                  >
                    {currentIdx + 1 < activeAttempt.questionIds.length ? 'Save & Next' : 'Finish & Review'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Question Palette */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Question Palette</h3>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {activeAttempt.questionIds.map((id, idx) => {
                  const answered = (activeAttempt.responses[id] ?? '').trim() !== '';
                  const flagged = activeAttempt.markedForReview.includes(id);
                  const active = idx === currentIdx;
                  let cls = 'bg-slate-100 text-slate-600';
                  if (flagged) { cls = 'bg-amber-100 text-amber-900 ring-1 ring-amber-400'; }
                  else if (answered) { cls = 'bg-emerald-100 text-emerald-800'; }
                  if (active) { cls += ' ring-2 ring-[#075E63]'; }
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 rounded-lg text-sm font-bold transition ${cls}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-emerald-50 p-2">
                  <p className="font-bold text-emerald-800">{answeredCount}</p>
                  <p className="text-emerald-700">Answered</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2">
                  <p className="font-bold text-amber-800">{activeAttempt.markedForReview.length}</p>
                  <p className="text-amber-700">Review</p>
                </div>
                <div className="rounded-lg bg-slate-100 p-2">
                  <p className="font-bold text-slate-800">{unansweredCount}</p>
                  <p className="text-slate-600">Left</p>
                </div>
              </div>
            </div>

            {confirmSubmit && (
              <div className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-5 shadow-sm">
                <h4 className="font-bold text-[#075E63]">Submit this assessment?</h4>
                <p className="mt-1 text-xs text-slate-700">
                  You have answered <strong>{answeredCount}</strong> of <strong>{activeAttempt.questionIds.length}</strong> questions ({unansweredCount} unanswered).
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSubmitAttempt(activeAttempt)}
                    className="flex-1 rounded-lg bg-[#075E63] px-3 py-2 text-sm font-semibold text-white hover:bg-[#064e52]"
                  >
                    Confirm Submit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveAttempt(null)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Exit without saving
            </button>
          </aside>
        </main>
      </div>
    );
  }

  /* ───────── RESULT VIEWER ───────── */
  if (viewingResult) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
        <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Assessment Report</p>
              <h1 className="text-2xl font-bold text-[#101828]">{viewingResult.testTitle}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadResultReport(viewingResult)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#075E63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e52]"
              >
                <Download className="h-4 w-4" />
                Download Report
              </button>
              <button
                type="button"
                onClick={() => setViewingResult(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to Test Arena
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          {/* Score Summary */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl bg-gradient-to-br from-[#075E63] to-[#0D9488] p-5 text-white lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">Total Marks Awarded</p>
              <p className="mt-2 text-4xl font-bold">
                {viewingResult.awardedMarks} <span className="text-xl text-teal-100">/ {viewingResult.maxMarks}</span>
              </p>
              <p className="mt-2 text-xs text-teal-50">
                Accuracy {viewingResult.accuracyPct}% · Completion {viewingResult.completionPct}%
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Correct</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">{viewingResult.correctCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Incorrect</p>
              <p className="mt-1 text-2xl font-bold text-rose-600">{viewingResult.incorrectCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Time Taken</p>
              <p className="mt-1 text-2xl font-bold text-[#101828]">{formatClock(viewingResult.timeTakenSec ?? 0)}</p>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#101828]">Topic Performance</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {(viewingResult.topicStats ?? []).map((t) => (
                <div key={t.topic}>
                  <div className="flex justify-between text-sm font-medium">
                    <span>{t.topic}</span>
                    <span className="text-[#075E63]">{t.correct}/{t.total} ({t.pct}%)</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${t.pct >= 75 ? 'bg-emerald-500' : t.pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                      style={{ width: `${t.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">Question-by-Question Explanations</h2>
            {viewingResult.questionIds.map((qid, i) => {
              const q = QUESTION_MAP.get(qid);
              if (!q) { return null; }
              const userResp = viewingResult.responses[qid] ?? '';
              const answered = userResp.trim() !== '';
              const correct = answered && isCorrectResponse(q, userResp);
              const isBookmarked = Boolean(revision[qid] && (revision[qid].reason === 'bookmarked' || revision[qid].reason === 'both'));
              const displayUser = q.options && answered ? q.options[Number(userResp)] ?? userResp : answered ? userResp : 'Unanswered';
              const displayCorrect = q.options ? q.options[Number(q.correctAnswer)] ?? q.correctAnswer : q.correctAnswer;

              return (
                <div key={qid} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      {correct ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : answered ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-rose-700">
                          <XCircle className="h-3.5 w-3.5" /> Incorrect
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">Unanswered</span>
                      )}
                      <span className="text-slate-500">Q{i + 1} · {q.topic} · {q.difficulty}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkQuestion(q.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {isBookmarked ? <BookmarkCheck className="h-3.5 w-3.5 text-[#0D9488]" /> : <Bookmark className="h-3.5 w-3.5" />}
                      {isBookmarked ? 'In Revision' : 'Save for Revision'}
                    </button>
                  </div>
                  <p className="mt-2 font-semibold text-[#101828]">{q.statement}</p>
                  {q.codeSnippet && (
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-teal-50">
                      <code>{q.codeSnippet}</code>
                    </pre>
                  )}
                  <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                    <p className="rounded-lg bg-slate-50 px-3 py-2"><strong>Your answer:</strong> {displayUser}</p>
                    <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900"><strong>Correct answer:</strong> {displayCorrect}</p>
                  </div>
                  <div className="mt-3 rounded-xl bg-teal-50/60 p-3 text-xs text-[#075E63]">
                    <p><strong>Explanation:</strong> {q.explanation}</p>
                    <p className="mt-1"><strong>Common mistake:</strong> {q.commonMistake}</p>
                    <Link href={q.lessonHref} className="mt-2 inline-flex items-center gap-1 font-bold underline">
                      <BookOpen className="h-3.5 w-3.5" /> Open related lesson in Syllabus Learn
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  /* ───────── MAIN TEST ARENA HUB ───────── */
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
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
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Syllabus Test Arena</p>
              <p className="text-xs text-slate-500">Test your knowledge. Master your skills.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('daily')}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800"
            >
              <Flame className="h-3.5 w-3.5" />
              Streak: {hydrated ? daily.streak : 0}d
            </button>
            <button
              type="button"
              onClick={() => setTab('custom')}
              className="rounded-lg bg-[#075E63] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#064e52]"
            >
              Custom Test
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-[#075E63] via-[#0D9488] to-[#0f766e] p-6 text-white shadow-lg sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50">
                <Sparkles className="h-3.5 w-3.5" />
                Syllabus Original Question Bank · Deterministic Grading
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Every challenge brings you closer to mastery.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-teal-50/90 sm:text-base">
                Practice timed role assessments, company-style mocks, daily challenges, and custom weak-topic drills with detailed explanations.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startTest(dailyTest, 'practice')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#075E63] shadow hover:bg-teal-50"
                >
                  <Flame className="h-4 w-4" />
                  {dailyDoneToday ? 'Replay Daily Challenge' : 'Start Daily Challenge'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('series')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <Layers className="h-4 w-4" />
                  Browse Test Series
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Tests Completed</p>
                <p className="mt-1 text-2xl font-bold">{hydrated ? kpis.completed : 0}</p>
              </div>
              <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Avg Accuracy</p>
                <p className="mt-1 text-2xl font-bold">{hydrated && kpis.avgAccuracy !== null ? `${kpis.avgAccuracy}%` : '—'}</p>
              </div>
              <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Questions Solved</p>
                <p className="mt-1 text-2xl font-bold">{hydrated ? kpis.solved : 0}</p>
              </div>
              <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-teal-100">Practice Time</p>
                <p className="mt-1 text-2xl font-bold">{hydrated ? `${kpis.totalMinutes}m` : '0m'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'explore', label: 'Explore', icon: Target },
            { id: 'role', label: 'By Role', icon: Award },
            { id: 'company', label: 'Company Style', icon: Building2 },
            { id: 'series', label: 'Test Series', icon: Layers },
            { id: 'daily', label: 'Daily Challenge', icon: Flame },
            { id: 'custom', label: 'Custom Builder', icon: SlidersHorizontal },
            { id: 'revision', label: `Revision (${hydrated ? revisionList.length : 0})`, icon: Bookmark },
            { id: 'history', label: `History (${hydrated ? attempts.length : 0})`, icon: History },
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

        {/* Catalog Views */}
        {(tab === 'explore' || tab === 'role' || tab === 'company') && (
          <section className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tests, topics, roles..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value as 'all' | ArenaDomain)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {ARENA_DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as 'all' | ArenaDifficulty)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {filteredTests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                No tests match your current filters. Clear search or choose another domain.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredTests.map((test) => {
                  const saved = savedTestIds.includes(test.id);
                  const best = bestScoreForTest(test.id);
                  const maxMarks = test.questionIds.reduce((s, id) => s + (QUESTION_MAP.get(id)?.marks ?? 0), 0);
                  return (
                    <article key={test.id} className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#075E63]">
                            {test.domainLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {test.featured && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Featured</span>}
                            <button
                              type="button"
                              aria-label="Save test"
                              onClick={() => toggleSaveTest(test.id)}
                              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0D9488]"
                            >
                              {saved ? <BookmarkCheck className="h-4 w-4 text-[#0D9488]" /> : <Bookmark className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        <h3 className="mt-3 text-lg font-bold text-[#101828]">{test.title}</h3>
                        <p className="mt-1 text-xs text-slate-600">{test.subtitle}</p>

                        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                          <span><strong>{test.questionIds.length}</strong> Questions</span>
                          <span><strong>{test.durationMinutes}</strong> mins</span>
                          <span><strong>{maxMarks}</strong> Marks</span>
                          <span><strong>{test.difficulty}</strong></span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {test.topics.slice(0, 4).map((t) => (
                            <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{t}</span>
                          ))}
                        </div>

                        {test.disclaimer && (
                          <p className="mt-3 text-[11px] text-amber-700">{test.disclaimer}</p>
                        )}
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-3">
                        <p className="mb-2 text-xs text-slate-500">
                          Your best score: <strong className="text-[#075E63]">{best ?? '—'}</strong> · {MARKING_POLICIES[test.markingPolicy].label}
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startTest(test, 'practice')}
                            className="flex-1 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-[#075E63] hover:bg-teal-100"
                          >
                            Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => startTest(test, 'exam')}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#075E63] px-3 py-2 text-xs font-bold text-white hover:bg-[#064e52]"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Exam Mode
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'series' && (
          <section className="mt-6 grid gap-5 md:grid-cols-3">
            {ARENA_SERIES.map((series) => {
              const tests = series.testIds.map((id) => ARENA_TESTS.find((t) => t.id === id)).filter((t): t is ArenaTest => Boolean(t));
              const completedCount = tests.filter((t) => attempts.some((a) => a.testId === t.id && a.status === 'completed')).length;
              const pct = tests.length ? Math.round((completedCount / tests.length) * 100) : 0;
              return (
                <div key={series.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#075E63]">{series.level}</span>
                    <h3 className="mt-3 text-xl font-bold text-[#101828]">{series.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{series.description}</p>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-medium text-slate-600">
                        <span>Progress</span>
                        <span>{completedCount}/{tests.length} tests ({pct}%)</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#0D9488]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {tests.map((t) => (
                        <li key={t.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-slate-700">{t.title}</span>
                          <button
                            type="button"
                            onClick={() => startTest(t, 'exam')}
                            className="shrink-0 font-bold text-[#0D9488] hover:underline"
                          >
                            Start →
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {tab === 'daily' && (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  <Flame className="h-3.5 w-3.5" /> Current Streak: {daily.streak} day{daily.streak === 1 ? '' : 's'}
                </span>
                <h2 className="mt-3 text-2xl font-bold text-[#101828]">{dailyTest.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{dailyTest.subtitle}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {dailyTest.topics.map((t) => (
                    <span key={t} className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{t}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => startTest(dailyTest, 'practice')}
                  className="rounded-xl border border-teal-200 bg-teal-50 px-5 py-2.5 text-sm font-bold text-[#075E63] hover:bg-teal-100"
                >
                  Practice Mode
                </button>
                <button
                  type="button"
                  onClick={() => startTest(dailyTest, 'exam')}
                  className="rounded-xl bg-[#075E63] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064e52]"
                >
                  {dailyDoneToday ? 'Retake Timed' : 'Start Timed Challenge'}
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'custom' && (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#101828]">Custom Test Builder</h2>
            <p className="mt-1 text-sm text-slate-600">
              Generate an assessment strictly from the approved Syllabus question bank ({ARENA_QUESTIONS.length} questions currently available).
            </p>
            {customNotice && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                {customNotice}
              </div>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium text-slate-700">
                Domain
                <select value={customDomain} onChange={(e) => setCustomDomain(e.target.value as 'all' | ArenaDomain)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {ARENA_DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Difficulty
                <select value={customDiff} onChange={(e) => setCustomDiff(e.target.value as 'all' | ArenaDifficulty)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option value="all">Mixed</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Max Questions
                <input type="number" min={2} max={ARENA_QUESTIONS.length} value={customCount} onChange={(e) => setCustomCount(Number(e.target.value) || 5)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Duration (minutes)
                <input type="number" min={3} max={120} value={customDuration} onChange={(e) => setCustomDuration(Number(e.target.value) || 10)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Marking Policy
                <select value={customPolicy} onChange={(e) => setCustomPolicy(e.target.value as MarkingPolicyId)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option value="standard">Standard (+1 / 0)</option>
                  <option value="negative">Negative (+4 / −1)</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Mode
                <select value={customMode} onChange={(e) => setCustomMode(e.target.value as AttemptMode)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option value="exam">Examination Mode</option>
                  <option value="practice">Practice Mode (Instant Feedback)</option>
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={launchCustomTest}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#075E63] px-6 py-3 text-sm font-bold text-white hover:bg-[#064e52]"
            >
              <Play className="h-4 w-4" />
              Generate & Start Test
            </button>
          </section>
        )}

        {tab === 'revision' && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#101828]">Smart Revision Notebook</h2>
                <p className="text-sm text-slate-600">Auto-collected incorrect answers and questions you bookmarked.</p>
              </div>
              {revisionList.some((r) => r.reason === 'incorrect' || r.reason === 'both') && (
                <button
                  type="button"
                  onClick={retryIncorrectFromRevision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#075E63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e52]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Retry Incorrect Questions
                </button>
              )}
            </div>

            {revisionList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                Your revision notebook is empty. Bookmark questions during tests or submit an attempt to collect weak items automatically.
              </div>
            ) : (
              revisionList.map((item) => {
                const q = QUESTION_MAP.get(item.questionId);
                if (!q) { return null; }
                return (
                  <div key={item.questionId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#075E63]">{q.topic} · {q.difficulty}</span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold capitalize text-amber-800">{item.reason}</span>
                    </div>
                    <p className="mt-2 font-semibold text-[#101828]">{q.statement}</p>
                    <p className="mt-2 rounded-lg bg-teal-50/70 p-3 text-xs text-[#075E63]"><strong>Solution:</strong> {q.explanation}</p>
                    <input
                      type="text"
                      value={item.note}
                      onChange={(e) => updateRevisionNote(item.questionId, e.target.value)}
                      placeholder="Add a personal revision note..."
                      className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                );
              })
            )}
          </section>
        )}

        {tab === 'history' && (
          <section className="mt-6 space-y-4">
            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                No completed attempts yet. Start any test in Explore to track accuracy and improvement over time.
              </div>
            ) : (
              attempts.map((att) => (
                <div key={att.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-[#101828]">{att.testTitle}</h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">{att.mode}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {att.submittedAt ? new Date(att.submittedAt).toLocaleString() : ''} · Accuracy {att.accuracyPct}% · Time {formatClock(att.timeTakenSec ?? 0)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold text-[#075E63]">{att.awardedMarks}/{att.maxMarks}</span>
                    <button
                      type="button"
                      onClick={() => setViewingResult(att)}
                      className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-[#075E63] hover:bg-teal-100"
                    >
                      View Report
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* Connected Ecosystem Footer Strip */}
        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <Link href="/hiring-simulator" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300">
            <h3 className="font-bold text-[#101828]">Hiring Simulator</h3>
            <p className="mt-1 text-xs text-slate-600">Experience complete multi-stage recruitment drives end to end.</p>
          </Link>
          <Link href="/skill-gap-analyzer" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300">
            <h3 className="font-bold text-[#101828]">Skill Intelligence</h3>
            <p className="mt-1 text-xs text-slate-600">Map your assessment performance to target role skill gaps.</p>
          </Link>
          <Link href="/mock-interview" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300">
            <h3 className="font-bold text-[#101828]">Interview Studio</h3>
            <p className="mt-1 text-xs text-slate-600">Practice voice-based technical and behavioral interview answers.</p>
          </Link>
        </section>
      </main>
    </div>
  );
}
