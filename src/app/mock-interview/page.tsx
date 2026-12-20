'use client';

import {
  createRecognizer,
  scoreAnswer,
  speak,
  speechSupported,
  stopSpeaking,
  type Scored,
} from '@/components/dashboard/interviewEngine';
import {
  AI_INTERVIEWERS,
  INTERVIEW_MODES,
  QUESTION_BANK,
  type InterviewModeId,
} from '@/lib/interviewStudio';
import {
  ArrowRight,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function PublicMockInterviewPage() {
  const [mode, setMode] = useState<InterviewModeId>('technical');
  const [personaId, setPersonaId] = useState(AI_INTERVIEWERS[0].id);
  const [qIdx, setQIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [result, setResult] = useState<Scored | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [history, setHistory] = useState<{ q: string; score: number; words: number }[]>([]);
  const recogRef = useRef<ReturnType<typeof createRecognizer>>(null);

  useEffect(() => {
    setVoiceReady(speechSupported());
    return () => {
      recogRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const pool = useMemo(() => {
    const filtered = QUESTION_BANK.filter((q) => q.mode === mode);
    return filtered.length ? filtered : QUESTION_BANK;
  }, [mode]);

  const current = pool[qIdx % pool.length];
  const persona = AI_INTERVIEWERS.find((p) => p.id === personaId) ?? AI_INTERVIEWERS[0];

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
      let finalChunk = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) { finalChunk += ev.results[i][0].transcript + ' '; }
      }
      if (finalChunk) {
        setAnswer((prev) => `${prev}${prev ? ' ' : ''}${finalChunk.trim()}`);
      }
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    setListening(true);
    r.start();
  };

  const evaluate = () => {
    if (answer.trim().split(/\s+/).filter(Boolean).length < 5) { return; }
    recogRef.current?.stop();
    setListening(false);
    const scored = scoreAnswer(answer, {
      q: current.question,
      keywords: current.keywords,
    });
    setResult(scored);
    setHistory((prev) => [{ q: current.question, score: scored.score, words: scored.words }, ...prev.slice(0, 9)]);
  };

  const nextQuestion = () => {
    setQIdx((i) => (i + 1) % pool.length);
    setAnswer('');
    setResult(null);
    setShowHint(false);
  };

  const avgScore = history.length
    ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length)
    : null;

  return (
    <main className="main-container space-y-10 py-28 md:py-32">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#075E63] via-[#0D9488] to-[#0f172a] p-8 text-white shadow-xl md:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold text-[#CCFBF1]">
              <Sparkles className="size-3.5" /> Syllabus Interview Studio · Free Practice
            </span>
            <h1 className="text-heading-2 font-bold text-white">Practice with confidence. Perform with purpose.</h1>
            <p className="text-sm leading-relaxed text-white/85 md:text-base">
              Voice-enabled mock interviews with AI interviewers, contextual follow-ups, and transparent rubric scoring across relevance, depth, structure, specifics, and clarity.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/dashboard/student/mock-interview" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#075E63] hover:bg-[#CCFBF1]">
                Open Full Studio <ArrowRight className="size-3.5" />
              </Link>
              <Link href="/mentors" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20">
                Book Human Mock Interview
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center sm:min-w-[260px]">
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
              <p className="text-2xl font-bold tabular-nums">{history.length}</p>
              <p className="text-[11px] text-[#CCFBF1]">Answers practiced</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
              <p className="text-2xl font-bold tabular-nums">{avgScore === null ? '—' : `${avgScore}`}</p>
              <p className="text-[11px] text-[#CCFBF1]">Avg practice score</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interview Mode & Persona Picker */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-stroke-3 bg-white p-5 shadow-1 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">Choose Interview Mode</h2>
            <div className="space-y-2">
              {INTERVIEW_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMode(m.id); setQIdx(0); setResult(null); setAnswer(''); setShowHint(false); }}
                  className={`w-full cursor-pointer rounded-2xl border p-3 text-left transition ${
                    mode === m.id ? 'border-[#0D9488] bg-[#F0FDFA]' : 'border-stroke-4 bg-white hover:border-teal-200'
                  }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#101828]">{m.label}</span>
                    <span className="text-[10px] font-medium text-[#667085]">{m.mins}m</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#667085]">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-stroke-3 bg-white p-5 shadow-1 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">AI Interviewer Personality</h2>
            <div className="grid grid-cols-2 gap-2">
              {AI_INTERVIEWERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPersonaId(p.id)}
                  className={`cursor-pointer rounded-xl border p-2.5 text-left transition ${
                    personaId === p.id ? 'border-[#0D9488] bg-[#F0FDFA]' : 'border-stroke-4 bg-white hover:border-teal-200'
                  }`}>
                  <p className="text-xs font-semibold text-[#101828]">{p.name}</p>
                  <p className="text-[10px] text-[#667085] line-clamp-1">{p.specialty}</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[#667085]">All personas are clearly labeled AI practice interviewers — not employer representatives.</p>
          </div>
        </div>

        {/* Live Interview Room */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stroke-4 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#075E63]">
                  {persona.name} · {persona.badge}
                </span>
                <p className="mt-1 text-xs text-[#667085]">
                  {current.role} · {current.difficulty} · Question {(qIdx % pool.length) + 1} of {pool.length}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => speak(current.question)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stroke-3 bg-white px-3 py-1.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                  <Volume2 className="size-3.5 text-[#0D9488]" /> Read aloud
                </button>
                <button
                  type="button"
                  aria-label="Stop speech"
                  onClick={stopSpeaking}
                  className="cursor-pointer rounded-full border border-stroke-3 bg-white p-1.5 text-[#667085] hover:text-[#101828]">
                  <VolumeX className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#F0FDFA] to-white p-5 border border-teal-100">
              <p className="text-lg font-semibold leading-snug text-[#101828]">&ldquo;{current.question}&rdquo;</p>
              {showHint && (
                <p className="mt-3 rounded-xl bg-white px-3.5 py-2 text-xs text-[#075E63] border border-teal-200">
                  <strong>Hint:</strong> {current.sampleHint}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <textarea
                rows={6}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={voiceReady ? 'Speak with the microphone or type your response here…' : 'Type your response here (your browser does not support built-in speech recognition)…'}
                className="w-full rounded-2xl border border-stroke-3 bg-[#F8FAFC] p-4 text-sm text-[#101828] outline-none focus:border-[#0D9488] focus:bg-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
                <span>{answer.trim() ? answer.trim().split(/\s+/).length : 0} words · Target: 60–160 words</span>
                <button type="button" onClick={() => setShowHint((v) => !v)} className="cursor-pointer font-semibold text-[#0D9488] hover:underline">
                  {showHint ? 'Hide hint' : 'Show answer hint'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!voiceReady}
                  onClick={toggleMic}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-45 ${
                    listening ? 'bg-red-600 text-white' : 'border border-stroke-3 bg-white text-[#101828] hover:border-[#0D9488]'
                  }`}>
                  {listening ? <><MicOff className="size-3.5" /> Stop Listening</> : <><Mic className="size-3.5 text-[#0D9488]" /> Speak Answer</>}
                </button>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                  <RotateCcw className="size-3.5" /> Next Question
                </button>
              </div>

              <button
                type="button"
                disabled={answer.trim().split(/\s+/).filter(Boolean).length < 5}
                onClick={evaluate}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#075E63] disabled:opacity-45">
                <Send className="size-3.5" /> Evaluate Answer
              </button>
            </div>
          </div>

          {/* Rubric-Based Evaluation Report */}
          {result && (
            <section className="space-y-4 rounded-3xl border border-teal-200 bg-white p-6 shadow-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075E63]">
                    <CheckCircle2 className="size-4 text-[#0D9488]" /> Structured Practice Evaluation
                  </span>
                  <h3 className="text-heading-4 font-bold text-[#101828]">Practice Score: {result.score} / 100</h3>
                </div>
                <span className="rounded-full bg-[#F0FDFA] px-3 py-1 text-[11px] font-medium text-[#075E63]">
                  Educational estimate · not a hiring score
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {result.dims.map((d) => (
                  <div key={d.id} className="rounded-2xl border border-stroke-4 bg-[#F8FAFC] p-3">
                    <p className="text-[11px] font-medium text-[#667085]">{d.label}</p>
                    <p className="mt-1 text-xl font-bold text-[#075E63] tabular-nums">{d.score}</p>
                    <p className="mt-1 text-[10px] leading-snug text-[#667085]">{d.tip}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-[#101828]">
                <p className="font-semibold text-blue-900">Contextual Follow-up Question from {persona.name}:</p>
                <p className="mt-1">&ldquo;{current.followUp}&rdquo;</p>
              </div>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
