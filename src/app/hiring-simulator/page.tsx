'use client';

import {
  createRecognizer,
  scoreAnswer,
  speak,
  speechSupported,
  stopSpeaking,
} from '@/components/dashboard/interviewEngine';
import {
  APTITUDE_BANK,
  CODING_PROMPTS,
  COMPANY_GUIDES,
  computeReadiness,
  evaluateCodingResponse,
  INTERVIEW_PROMPTS,
  loadHistory,
  loadWallet,
  ROUND_META,
  saveHistory,
  saveWallet,
  SIM_ROLES,
  SIM_TEMPLATES,
  TECHNICAL_BANK,
  type RoundResult,
  type SimCategory,
  type SimMCQ,
  type SimRole,
  type SimRoundType,
  type SimTemplate,
  type SimulationRecord,
  type WalletState,
} from '@/lib/hiringSimulator';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Coins,
  Download,
  History,
  Layers,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Volume2,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

type ViewTab = 'explore' | 'companies' | 'history' | 'wallet';

const CATEGORY_FILTERS: { id: 'all' | SimCategory; label: string }[] = [
  { id: 'all', label: 'All Tracks' },
  { id: 'software', label: 'Software Engineering' },
  { id: 'data', label: 'AI & Data' },
  { id: 'core', label: 'Core Electronics' },
  { id: 'cloud', label: 'Cloud & Platform' },
];

export default function HiringSimulatorPage() {
  const [tab, setTab] = useState<ViewTab>('explore');
  const [category, setCategory] = useState<'all' | SimCategory>('all');
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [selectedTemplateId, setSelectedTemplateId] = useState<SimTemplate['id']>('full');

  const [wallet, setWallet] = useState<WalletState>({ balance: 3, initialized: false, transactions: [] });
  const [history, setHistory] = useState<SimulationRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Active simulation state
  const [activeSim, setActiveSim] = useState<{
    role: SimRole;
    template: SimTemplate;
    roundIndex: number;
    results: RoundResult[];
    finished: boolean;
    record?: SimulationRecord;
  } | null>(null);

  // Round input states
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqGraded, setMcqGraded] = useState<RoundResult | null>(null);
  const [codingText, setCodingText] = useState('');
  const [interviewText, setInterviewText] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const recogRef = useRef<ReturnType<typeof createRecognizer>>(null);

  useEffect(() => {
    setWallet(loadWallet());
    setHistory(loadHistory());
    setVoiceReady(speechSupported());
    setHydrated(true);
    return () => {
      recogRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const filteredRoles = useMemo(() => {
    if (category === 'all') { return SIM_ROLES; }
    return SIM_ROLES.filter((r) => r.category === category);
  }, [category]);

  const safeIdx = filteredRoles.length ? selectedRoleIdx % filteredRoles.length : 0;
  const activeRole = filteredRoles[safeIdx] ?? SIM_ROLES[0];
  const activeTemplate = SIM_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? SIM_TEMPLATES[1];

  const kpis = useMemo(() => {
    const totalRounds = history.reduce((s, h) => s + h.rounds.length, 0);
    const bestScore = history.length ? Math.max(...history.map((h) => h.overallScore)) : null;
    const avgScore = history.length
      ? Math.round(history.reduce((s, h) => s + h.overallScore, 0) / history.length)
      : null;
    return {
      simulations: history.length,
      roundsCleared: totalRounds,
      bestScore,
      avgScore,
    };
  }, [history]);

  const addLocalDemoCredit = () => {
    const nextBalance = wallet.balance + 1;
    const updated: WalletState = {
      balance: nextBalance,
      initialized: true,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          timestamp: new Date().toISOString(),
          delta: 1,
          reason: 'Local practice top-up (demo mode)',
          balanceAfter: nextBalance,
        },
        ...wallet.transactions,
      ].slice(0, 30),
    };
    setWallet(updated);
    saveWallet(updated);
    setNotice('Added 1 local practice credit for testing.');
  };

  const resetRoundInputs = (role: SimRole, round: SimRoundType) => {
    setMcqAnswers({});
    setMcqGraded(null);
    setListening(false);
    recogRef.current?.stop();
    stopSpeaking();
    if (round === 'coding') {
      const prompt = CODING_PROMPTS[role.codingId];
      setCodingText(prompt?.starterCode ?? '');
    } else {
      setCodingText('');
    }
    setInterviewText('');
  };

  const startSimulation = (role: SimRole, template: SimTemplate) => {
    setNotice(null);
    if (wallet.balance < template.credits) {
      setNotice(`Not enough credits for ${template.name} (${template.credits} needed, ${wallet.balance} available). Open Credit Wallet to add a local practice credit.`);
      setTab('wallet');
      return;
    }
    const nextBalance = wallet.balance - template.credits;
    const updatedWallet: WalletState = {
      balance: nextBalance,
      initialized: true,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          timestamp: new Date().toISOString(),
          delta: -template.credits,
          reason: `${template.name} · ${role.title}`,
          balanceAfter: nextBalance,
        },
        ...wallet.transactions,
      ].slice(0, 30),
    };
    setWallet(updatedWallet);
    saveWallet(updatedWallet);
    resetRoundInputs(role, template.rounds[0]);
    setActiveSim({
      role,
      template,
      roundIndex: 0,
      results: [],
      finished: false,
    });
  };

  const currentRound: SimRoundType | null = activeSim && !activeSim.finished
    ? activeSim.template.rounds[activeSim.roundIndex]
    : null;

  const currentMcqPool: SimMCQ[] = useMemo(() => {
    if (!activeSim || !currentRound) { return []; }
    if (currentRound === 'aptitude') {
      return APTITUDE_BANK.filter((q) => activeSim.role.aptitudeIds.includes(q.id));
    }
    if (currentRound === 'technical') {
      return TECHNICAL_BANK.filter((q) => activeSim.role.technicalIds.includes(q.id));
    }
    return [];
  }, [activeSim, currentRound]);

  const currentCoding = activeSim && currentRound === 'coding'
    ? CODING_PROMPTS[activeSim.role.codingId]
    : null;

  const currentInterviewPrompt = activeSim && (currentRound === 'interview' || currentRound === 'hr')
    ? INTERVIEW_PROMPTS[
        currentRound === 'interview'
          ? activeSim.role.interviewIds[0]
          : activeSim.role.hrIds[0]
      ]
    : null;

  const advanceWithResult = (result: RoundResult) => {
    if (!activeSim) { return; }
    const nextResults = [...activeSim.results, result];
    const nextIdx = activeSim.roundIndex + 1;
    if (nextIdx >= activeSim.template.rounds.length) {
      const readiness = computeReadiness(nextResults);
      const record: SimulationRecord = {
        id: `sim-${Date.now()}`,
        roleId: activeSim.role.id,
        roleTitle: activeSim.role.title,
        templateId: activeSim.template.id,
        templateName: activeSim.template.name,
        completedAt: new Date().toISOString(),
        creditsUsed: activeSim.template.credits,
        rounds: nextResults,
        overallScore: readiness.overallScore,
        readinessBand: readiness.readinessBand,
        coveragePct: readiness.coveragePct,
      };
      const nextHistory = [record, ...history].slice(0, 30);
      setHistory(nextHistory);
      saveHistory(nextHistory);
      setActiveSim({
        ...activeSim,
        results: nextResults,
        finished: true,
        record,
      });
      setMcqGraded(null);
      return;
    }
    const nextRound = activeSim.template.rounds[nextIdx];
    resetRoundInputs(activeSim.role, nextRound);
    setActiveSim({
      ...activeSim,
      roundIndex: nextIdx,
      results: nextResults,
    });
  };

  const gradeCurrentMcq = () => {
    if (!currentRound || !currentMcqPool.length) { return; }
    let correct = 0;
    let attempted = 0;
    const weakTopics = new Set<string>();
    for (const q of currentMcqPool) {
      const picked = mcqAnswers[q.id];
      if (typeof picked === 'number') {
        attempted += 1;
        if (picked === q.correctIndex) { correct += 1; }
        else { weakTopics.add(q.topic); }
      } else {
        weakTopics.add(q.topic);
      }
    }
    const score = Math.round((correct / currentMcqPool.length) * 100);
    setMcqGraded({
      round: currentRound,
      label: ROUND_META[currentRound].label,
      score,
      maxScore: 100,
      attempted,
      total: currentMcqPool.length,
      summary: `${correct} of ${currentMcqPool.length} correct (${attempted} answered).`,
      weakTopics: Array.from(weakTopics),
      completedAt: new Date().toISOString(),
    });
  };

  const submitCodingRound = () => {
    if (!currentCoding) { return; }
    const evaluated = evaluateCodingResponse(codingText, currentCoding);
    advanceWithResult({
      round: 'coding',
      label: ROUND_META.coding.label,
      score: evaluated.score,
      maxScore: 100,
      attempted: evaluated.wordCount >= 6 ? 1 : 0,
      total: 1,
      summary: evaluated.feedback,
      weakTopics: evaluated.missing.slice(0, 4),
      completedAt: new Date().toISOString(),
    });
  };

  const submitInterviewRound = () => {
    if (!currentRound || !currentInterviewPrompt) { return; }
    recogRef.current?.stop();
    setListening(false);
    const scored = scoreAnswer(interviewText, {
      q: currentInterviewPrompt.q,
      keywords: currentInterviewPrompt.keywords,
    });
    advanceWithResult({
      round: currentRound,
      label: ROUND_META[currentRound].label,
      score: scored.score,
      maxScore: 100,
      attempted: scored.words >= 5 ? 1 : 0,
      total: 1,
      summary: `${scored.words} words · ${scored.hit.length}/${currentInterviewPrompt.keywords.length} key concepts addressed.`,
      weakTopics: scored.miss.slice(0, 4),
      completedAt: new Date().toISOString(),
    });
  };

  const toggleMic = () => {
    if (listening) {
      recogRef.current?.stop();
      setListening(false);
      return;
    }
    const r = createRecognizer();
    if (!r) { return; }
    recogRef.current = r;
    r.onresult = (ev) => {
      let chunk = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) { chunk += `${ev.results[i][0].transcript} `; }
      }
      if (chunk) {
        setInterviewText((prev) => `${prev}${prev ? ' ' : ''}${chunk.trim()}`);
      }
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    setListening(true);
    r.start();
  };

  const downloadReport = (rec: SimulationRecord) => {
    const lines = [
      'SYLLABUS HIRING SIMULATOR — PRACTICE REPORT',
      '===========================================',
      `Role: ${rec.roleTitle}`,
      `Template: ${rec.templateName}`,
      `Completed: ${new Date(rec.completedAt).toLocaleString()}`,
      `Overall Practice Score: ${rec.overallScore}/100 (${rec.readinessBand})`,
      `Assessment Coverage: ${rec.coveragePct}%`,
      '',
      'ROUND BREAKDOWN',
      '---------------',
      ...rec.rounds.flatMap((r) => [
        `- ${r.label}: ${r.score}/100`,
        `  Summary: ${r.summary}`,
        r.weakTopics.length ? `  Focus Next: ${r.weakTopics.join(', ')}` : '  Focus Next: Strong coverage in this round.',
      ]),
      '',
      'DISCLAIMER',
      '----------',
      'This report is an educational practice signal generated inside Syllabus and does not predict employer hiring decisions or offer probabilities.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syllabus-hiring-report-${rec.roleId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/student"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Syllabus Hiring Simulator</p>
              <p className="text-xs text-slate-500">Multi-stage recruitment practice platform</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTab('wallet')}
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-sm font-semibold text-[#075E63] transition hover:bg-teal-100"
            >
              <Coins className="h-4 w-4 text-[#0D9488]" />
              <span>{hydrated ? wallet.balance : 3} Credits</span>
            </button>
            <Link
              href="/mock-interview"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
            >
              Interview Studio
            </Link>
            <Link
              href="/skill-gap-analyzer"
              className="hidden rounded-lg bg-[#075E63] px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-[#064e52] md:inline-flex"
            >
              Skill Intelligence
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {notice && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="font-semibold underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Active Simulation Runner */}
        {activeSim ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                  {activeSim.template.name} · {activeSim.role.categoryLabel}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[#101828]">{activeSim.role.title}</h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  recogRef.current?.stop();
                  stopSpeaking();
                  setActiveSim(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Exit Simulation
              </button>
            </div>

            {/* Journey Stepper */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
              {activeSim.template.rounds.map((r, idx) => {
                const done = idx < activeSim.results.length;
                const current = !activeSim.finished && idx === activeSim.roundIndex;
                return (
                  <div
                    key={r}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      done
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : current
                          ? 'bg-[#075E63] text-white'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{idx + 1}</span>}
                    <span>{ROUND_META[r].short}</span>
                    {done && <span>({activeSim.results[idx].score})</span>}
                  </div>
                );
              })}
              <div
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  activeSim.finished ? 'bg-[#0D9488] text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                Readiness Report
              </div>
            </div>

            {/* Final Report View */}
            {activeSim.finished && activeSim.record ? (
              <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#075E63]">
                      <Sparkles className="h-3.5 w-3.5" />
                      {activeSim.record.readinessBand}
                    </span>
                    <h2 className="mt-3 text-3xl font-bold text-[#101828]">
                      Practice Readiness Score: {activeSim.record.overallScore}/100
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Assessment coverage: {activeSim.record.coveragePct}% across {activeSim.record.rounds.length} completed rounds.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadReport(activeSim.record!)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#075E63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e52]"
                    >
                      <Download className="h-4 w-4" />
                      Download Report (.txt)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSim(null)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Back to Simulator
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {activeSim.record.rounds.map((r) => (
                    <div key={r.round} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-[#101828]">{r.label}</h3>
                        <span className="text-lg font-bold text-[#075E63]">{r.score}/100</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all ${
                            r.score >= 75 ? 'bg-emerald-500' : r.score >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${r.score}%` }}
                        />
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{r.summary}</p>
                      {r.weakTopics.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {r.weakTopics.map((t) => (
                            <span key={t} className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
                              Review: {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-5">
                  <h3 className="text-sm font-bold text-[#075E63]">Recommended Next Steps</h3>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    <Link href="/skill-gap-analyzer" className="rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-[#075E63] shadow-sm ring-1 ring-teal-200 hover:bg-teal-50">
                      Analyze Skill Gaps
                    </Link>
                    <Link href="/courses" className="rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-[#075E63] shadow-sm ring-1 ring-teal-200 hover:bg-teal-50">
                      Open Syllabus Learn
                    </Link>
                    <Link href="/mock-interview" className="rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-[#075E63] shadow-sm ring-1 ring-teal-200 hover:bg-teal-50">
                      Practice Voice Interviews
                    </Link>
                    <Link href="/mentors" className="rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-[#075E63] shadow-sm ring-1 ring-teal-200 hover:bg-teal-50">
                      Book Verified Mentor
                    </Link>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  Disclosure: This score is a transparent educational practice signal calculated from your submitted responses inside this session. It does not guarantee hiring outcomes or represent an actual employer assessment.
                </p>
              </div>
            ) : currentRound === 'aptitude' || currentRound === 'technical' ? (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold text-[#101828]">{ROUND_META[currentRound].label}</h2>
                  <p className="mt-1 text-sm text-slate-600">{ROUND_META[currentRound].description}</p>
                </div>

                <div className="space-y-4">
                  {currentMcqPool.map((q, i) => {
                    const chosen = mcqAnswers[q.id];
                    return (
                      <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0D9488]">
                            Question {i + 1} · {q.topic}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                            {q.difficulty}
                          </span>
                        </div>
                        <p className="mt-2 font-medium text-[#101828]">{q.question}</p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, idx) => {
                            const isSelected = chosen === idx;
                            const isCorrect = idx === q.correctIndex;
                            let style = 'border-slate-200 bg-white text-slate-700 hover:border-teal-300';
                            if (mcqGraded) {
                              if (isCorrect) { style = 'border-emerald-500 bg-emerald-50 text-emerald-900'; }
                              else if (isSelected && !isCorrect) { style = 'border-rose-400 bg-rose-50 text-rose-900'; }
                            } else if (isSelected) {
                              style = 'border-[#0D9488] bg-teal-50 text-[#075E63]';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={Boolean(mcqGraded)}
                                onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                                className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition ${style}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {mcqGraded && (
                          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                            <strong>Explanation:</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  {mcqGraded ? (
                    <>
                      <p className="text-sm font-semibold text-[#075E63]">
                        Round Score: {mcqGraded.score}/100 — {mcqGraded.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => advanceWithResult(mcqGraded)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#075E63] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064e52]"
                      >
                        {activeSim.roundIndex + 1 >= activeSim.template.rounds.length ? 'Finish & View Report' : 'Next Round'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-slate-500">
                        Answered {Object.keys(mcqAnswers).length} of {currentMcqPool.length} questions
                      </p>
                      <button
                        type="button"
                        onClick={gradeCurrentMcq}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f766e]"
                      >
                        Submit & Grade Round
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : currentRound === 'coding' && currentCoding ? (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Coding / Case Challenge</p>
                    <h2 className="mt-1 text-xl font-bold text-[#101828]">{currentCoding.title}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5" />
                    Suggested: {currentCoding.timeMinutes} mins
                  </span>
                </div>

                <p className="text-sm text-slate-700">{currentCoding.prompt}</p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                    <p className="font-semibold text-[#101828]">Constraints</p>
                    <ul className="mt-2 list-disc space-y-1 pl-4">
                      {currentCoding.constraints.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                    <p className="font-semibold text-[#101828]">Example</p>
                    <p className="mt-2 font-mono">Input: {currentCoding.exampleInput}</p>
                    <p className="mt-1 font-mono">Output: {currentCoding.exampleOutput}</p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#101828]">
                    Your Solution (Code + Approach + Complexity)
                  </label>
                  <textarea
                    rows={10}
                    value={codingText}
                    onChange={(e) => setCodingText(e.target.value)}
                    placeholder="Write your code, edge cases, and time/space complexity..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-sm text-teal-50 focus:border-[#0D9488] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link href="/compiler" className="text-xs font-medium text-[#0D9488] underline">
                    Need to run code? Open Online Compiler
                  </Link>
                  <button
                    type="button"
                    onClick={submitCodingRound}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#075E63] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064e52]"
                  >
                    Evaluate & Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : currentInterviewPrompt && currentRound ? (
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                      {ROUND_META[currentRound].label}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#101828]">{currentInterviewPrompt.q}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(currentInterviewPrompt.q)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Volume2 className="h-4 w-4 text-[#0D9488]" />
                    Read Aloud
                  </button>
                </div>

                <p className="rounded-xl bg-teal-50/70 px-4 py-3 text-xs text-[#075E63]">
                  <strong>Tip:</strong> {currentInterviewPrompt.tip}
                </p>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-sm font-medium text-[#101828]">Your Response</label>
                    {voiceReady && (
                      <button
                        type="button"
                        onClick={toggleMic}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          listening ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                        {listening ? 'Stop Mic' : 'Voice Dictate'}
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={7}
                    value={interviewText}
                    onChange={(e) => setInterviewText(e.target.value)}
                    placeholder="Aim for 60–150 words using clear structure (STAR for HR, trade-offs and specifics for Technical)..."
                    className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-800 focus:border-[#0D9488] focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Word count: {interviewText.trim().split(/\s+/).filter(Boolean).length} · Evaluated locally using rule-based rubric scoring.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={submitInterviewRound}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#075E63] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064e52]"
                  >
                    {activeSim.roundIndex + 1 >= activeSim.template.rounds.length ? 'Submit & View Report' : 'Score & Next Round'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        ) : (
          <>
            {/* Hero Section */}
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#075E63] via-[#0D9488] to-[#0f766e] p-6 text-white shadow-lg sm:p-10">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50 backdrop-blur">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Syllabus Hiring Simulator · Practice Platform
                  </span>
                  <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                    Experience the hiring process before it happens.
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm text-teal-50/90 sm:text-base">
                    Walk through timed aptitude tests, technical assessments, coding challenges, and voice-enabled interviews in one connected recruitment simulation.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => startSimulation(activeRole, activeTemplate)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#075E63] shadow transition hover:bg-teal-50"
                    >
                      <Play className="h-4 w-4" />
                      Start {activeRole.title} ({activeTemplate.credits} Cr)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('companies')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      <Building2 className="h-4 w-4" />
                      Explore Archetypes
                    </button>
                  </div>
                </div>

                {/* Live KPI Grid */}
                <div className="grid grid-cols-2 gap-3 lg:col-span-4">
                  <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-xs text-teal-100">Simulations</p>
                    <p className="mt-1 text-2xl font-bold">{hydrated ? kpis.simulations : 0}</p>
                  </div>
                  <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-xs text-teal-100">Rounds Completed</p>
                    <p className="mt-1 text-2xl font-bold">{hydrated ? kpis.roundsCleared : 0}</p>
                  </div>
                  <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-xs text-teal-100">Best Score</p>
                    <p className="mt-1 text-2xl font-bold">{hydrated && kpis.bestScore !== null ? `${kpis.bestScore}` : '—'}</p>
                  </div>
                  <div className="rounded-2xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-xs text-teal-100">Credits Left</p>
                    <p className="mt-1 text-2xl font-bold">{hydrated ? wallet.balance : 3}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Primary Tabs */}
            <nav className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              {[
                { id: 'explore', label: 'Role Simulator', icon: Layers },
                { id: 'companies', label: 'Company Archetypes', icon: Building2 },
                { id: 'history', label: `History (${hydrated ? history.length : 0})`, icon: History },
                { id: 'wallet', label: 'Credit Wallet', icon: Coins },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id as ViewTab)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'bg-[#075E63] text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {tab === 'explore' && (
              <div className="mt-8 space-y-8">
                {/* Category Filter */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#101828]">Choose your career track</h2>
                    <p className="text-sm text-slate-600">Select a role below, then pick a simulation template.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setCategory(f.id);
                          setSelectedRoleIdx(0);
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          category === f.id
                            ? 'bg-[#0D9488] text-white'
                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Role Showcase Carousel */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-label="Previous role"
                      onClick={() => setSelectedRoleIdx((prev) => (prev - 1 + filteredRoles.length) % filteredRoles.length)}
                      className="rounded-full border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <div className="flex-1 text-center">
                      <span className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#075E63]">
                        {activeRole.categoryLabel} · {activeRole.level}
                      </span>
                      <h3 className="mt-2 text-2xl font-bold text-[#101828] sm:text-3xl">{activeRole.title}</h3>
                      <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">{activeRole.summary}</p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {activeRole.coreSkills.map((s) => (
                          <span key={s} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Next role"
                      onClick={() => setSelectedRoleIdx((prev) => (prev + 1) % filteredRoles.length)}
                      className="rounded-full border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {filteredRoles.map((role, idx) => {
                      const selected = role.id === activeRole.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setSelectedRoleIdx(idx)}
                          className={`rounded-xl border p-3 text-left transition ${
                            selected
                              ? 'border-[#0D9488] bg-teal-50/70 ring-1 ring-[#0D9488]'
                              : 'border-slate-200 bg-white hover:border-teal-300'
                          }`}
                        >
                          <p className="text-sm font-bold text-[#101828]">{role.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">~{role.recommendedMinutes} mins · {role.roundsCount} core stages</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Template Selection */}
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-[#101828]">Select simulation format</h2>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {SIM_TEMPLATES.map((tpl) => {
                      const selected = tpl.id === activeTemplate.id;
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setSelectedTemplateId(tpl.id); } }}
                          className={`flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-5 transition ${
                            selected
                              ? 'border-[#075E63] bg-white shadow-md ring-2 ring-teal-200'
                              : 'border-slate-200 bg-white hover:border-teal-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#075E63]">
                                <Coins className="h-3 w-3" />
                                {tpl.credits} {tpl.credits === 1 ? 'Credit' : 'Credits'}
                              </span>
                              {tpl.badge && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  {tpl.badge}
                                </span>
                              )}
                            </div>
                            <h3 className="mt-3 text-lg font-bold text-[#101828]">{tpl.name}</h3>
                            <p className="mt-1 text-xs text-slate-600">{tpl.tagline}</p>
                            <p className="mt-3 flex items-center gap-1 text-xs font-medium text-slate-500">
                              <Clock className="h-3.5 w-3.5" />
                              {tpl.durationLabel}
                            </p>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-1">
                            {tpl.rounds.map((r) => (
                              <span key={r} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {ROUND_META[r].short}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Journey Preview & Start CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-[#F0FDFA] p-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#075E63]">Your Recruitment Journey</p>
                      <p className="mt-1 text-sm font-medium text-[#101828]">
                        {activeTemplate.rounds.map((r) => ROUND_META[r].short).join(' → ')} → Readiness Report
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startSimulation(activeRole, activeTemplate)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#075E63] px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-[#064e52]"
                    >
                      <Play className="h-4 w-4" />
                      Launch Simulation ({activeTemplate.credits} Cr)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'companies' && (
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {COMPANY_GUIDES.map((g) => {
                  const targetRole = SIM_ROLES.find((r) => r.id === g.suggestedRoleId) ?? SIM_ROLES[0];
                  return (
                    <div key={g.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">{g.sector}</p>
                        <h3 className="mt-1 text-xl font-bold text-[#101828]">{g.name}</h3>
                        <p className="mt-3 text-xs font-semibold text-slate-500">Typical Stages</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {g.typicalRounds.map((stage) => (
                            <span key={stage} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                              {stage}
                            </span>
                          ))}
                        </div>
                        <p className="mt-4 text-xs font-semibold text-slate-500">Focus Areas</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-slate-700">
                          {g.focusAreas.map((f) => <li key={f}>{f}</li>)}
                        </ul>
                        <p className="mt-4 rounded-xl bg-teal-50/70 p-3 text-xs text-[#075E63]">
                          <strong>Prep Tip:</strong> {g.prepTip}
                        </p>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <span className="text-[11px] text-slate-500">{g.disclaimer}</span>
                        <button
                          type="button"
                          onClick={() => startSimulation(targetRole, SIM_TEMPLATES[2])}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#075E63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#064e52]"
                        >
                          Practice {targetRole.title}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'history' && (
              <div className="mt-8">
                {history.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Target className="mx-auto h-10 w-10 text-teal-500" />
                    <h3 className="mt-3 text-lg font-bold text-[#101828]">No simulations completed yet</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Complete your first recruitment simulation to see round-by-round progress and downloadable reports here.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('explore')}
                      className="mt-4 rounded-lg bg-[#075E63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e52]"
                    >
                      Explore Role Simulator
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.map((rec) => (
                      <div key={rec.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-[#101828]">{rec.roleTitle}</h3>
                            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-[#075E63]">
                              {rec.templateName}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                              {rec.readinessBand}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(rec.completedAt).toLocaleString()} · {rec.rounds.length} rounds · Coverage {rec.coveragePct}%
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-bold text-[#075E63]">{rec.overallScore}/100</span>
                          <button
                            type="button"
                            onClick={() => downloadReport(rec)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Report
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'wallet' && (
              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-[#075E63] to-[#0D9488] p-6 text-white shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">Persistent Practice Wallet</p>
                  <p className="mt-3 text-4xl font-bold">{hydrated ? wallet.balance : 3} Credits</p>
                  <p className="mt-2 text-xs text-teal-50/90">
                    Credits are stored persistently in your browser (`localStorage`) so refreshing the page does not reset your balance.
                  </p>
                  <button
                    type="button"
                    onClick={addLocalDemoCredit}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#075E63] hover:bg-teal-50"
                  >
                    <Coins className="h-4 w-4" />
                    Add +1 Practice Credit (Demo)
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                  <h3 className="text-lg font-bold text-[#101828]">Transaction History</h3>
                  <div className="mt-4 divide-y divide-slate-100">
                    {wallet.transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                        <div>
                          <p className="font-medium text-[#101828]">{tx.reason}</p>
                          <p className="text-xs text-slate-500">{new Date(tx.timestamp).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${tx.delta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} Cr
                          </p>
                          <p className="text-xs text-slate-500">Balance: {tx.balanceAfter}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Ecosystem Strip */}
            <section className="mt-12 grid gap-4 md:grid-cols-3">
              <Link href="/courses" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm">
                <BookOpen className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 font-bold text-[#101828] group-hover:text-[#075E63]">Syllabus Learn</h3>
                <p className="mt-1 text-xs text-slate-600">Close gaps uncovered during technical and aptitude rounds.</p>
              </Link>
              <Link href="/compiler" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm">
                <Code2 className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 font-bold text-[#101828] group-hover:text-[#075E63]">Online Compiler</h3>
                <p className="mt-1 text-xs text-slate-600">Practice coding problems interactively in multiple languages.</p>
              </Link>
              <Link href="/ats-checker" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm">
                <Sparkles className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 font-bold text-[#101828] group-hover:text-[#075E63]">ATS Studio</h3>
                <p className="mt-1 text-xs text-slate-600">Audit and optimize your resume before real placement drives.</p>
              </Link>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
