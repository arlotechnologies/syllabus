'use client';
import { ArrowRight, Brain, Check, ClipboardCheck, Code2, FileUp, Flame, Mic, Play, RotateCcw, Search, Target, Timer, Trophy, X, Zap } from 'lucide-react';
import Link from 'next/link';
import { useSynced } from '@/lib/sync';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DAILY, type Challenge, type InterviewQ, type MCQ, type PracticeRole } from './practiceData';
import { Ring } from './charts';
import { useQuestionBank } from './questionBank';
import { InterviewPrep } from './InterviewPrepEngine';
import { COMPANY_SETS } from './companyTests';
import { type Coach, type Scored, createRecognizer, scoreAnswer, speak, speechSupported, stopSpeaking, weakest } from './interviewEngine';
import RoleWheel from './RoleWheel';
import { Avatar, Btn, Card, CardHeader, IconChip, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/* ───────────── helpers ───────────── */
/** Practice progress, saved to the database and synced live (see lib/sync). */
const useLocal = useSynced;

/* ───────────── quiz runner ───────────── */
function QuizRunner({ questions, onDone }: { questions: MCQ[]; onDone: (correct: number) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const q = questions[i];
  const answered = picked !== null;
  const next = () => {
    if (i + 1 >= questions.length) {return onDone(correct);}
    setI(i + 1);
    setPicked(null);
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><Progress value={(i / questions.length) * 100} /><span className="text-tagline-3 w-14 text-right">{i + 1}/{questions.length}</span></div>
      <h3 className="text-tagline-1 !text-secondary font-medium">{q.q}</h3>
      <ul className="space-y-2.5">
        {q.options.map((o, k) => {
          const isAns = k === q.answer;
          const state = !answered ? 'idle' : isAns ? 'right' : k === picked ? 'wrong' : 'dim';
          return (
            <li key={o}>
              <button disabled={answered} onClick={() => { setPicked(k); if (isAns) {setCorrect((c) => c + 1);} }}
                className={cx('text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all',
                  state === 'idle' && 'border-stroke-3 hover:border-primary-400 hover:bg-primary-50', state === 'right' && 'border-transparent bg-ns-green-light', state === 'wrong' && 'border-transparent bg-[#ffe4dc]', state === 'dim' && 'border-stroke-4 opacity-50')}>
                <span className="bg-background-4 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px]">{state === 'right' ? <Check className="size-3.5" /> : state === 'wrong' ? <X className="size-3.5" /> : String.fromCharCode(65 + k)}</span>
                <span className="text-secondary">{o}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className="bg-primary-50 rounded-2xl p-3.5"><p className="text-tagline-2 !text-secondary">{q.why}</p></div>
      )}
      <Btn onClick={next} className={answered ? '' : 'pointer-events-none opacity-40'}>{i + 1 >= questions.length ? 'Finish' : 'Next question'} <ArrowRight className="size-4" /></Btn>
    </div>
  );
}

/* ───────────── interview runner ───────────── */
type Graded = { q: string; answer: string; score: number; hit: string[]; miss: string[]; words: number; dims: Scored['dims']; coach?: Coach };
const ANSWER_SECONDS = 120;

function InterviewRunner({ questions, onDone, roleName = 'software' }: { questions: InterviewQ[]; onDone: (r: Graded[]) => void; roleName?: string }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [results, setResults] = useState<Graded[]>([]);
  const [left, setLeft] = useState(ANSWER_SECONDS);
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [ai, setAi] = useState<{ available: boolean; model: string; reason?: string } | null>(null);
  const [finishing, setFinishing] = useState(false);
  const recog = useRef<ReturnType<typeof createRecognizer>>(null);
  const base = useRef('');
  const coaching = useRef<Promise<Coach | null>[]>([]);
  const q = questions[i];
  const canTalk = typeof window !== 'undefined' && speechSupported();

  useEffect(() => { void fetch('/api/interview/feedback', { cache: 'no-store' }).then((r) => r.json()).then(setAi).catch(() => setAi({ available: false, model: '' })); }, []);
  useEffect(() => { setLeft(ANSWER_SECONDS); const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, [i]);
  useEffect(() => { if (voice) { speak(q.q); } else { stopSpeaking(); } return stopSpeaking; }, [i, voice, q.q]);
  useEffect(() => () => { recog.current?.stop(); stopSpeaking(); }, []);

  const toggleMic = () => {
    if (listening) { recog.current?.stop(); return; }
    const r = createRecognizer();
    if (!r) { return; }
    base.current = text ? `${text.trim()} ` : '';
    r.onresult = (e) => { let s = ''; for (let k = 0; k < e.results.length; k += 1) { s += e.results[k][0].transcript; } setText(base.current + s); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recog.current = r; r.start(); setListening(true); stopSpeaking();
  };

  const submit = async () => {
    recog.current?.stop(); stopSpeaking();
    const scored = scoreAnswer(text, q);
    const entry: Graded = { q: q.q, answer: text, ...scored };
    if (ai?.available) {
      coaching.current[i] = fetch('/api/interview/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q.q, answer: text, role: roleName, keywords: q.keywords }) })
        .then((r) => (r.ok ? (r.json() as Promise<Coach>) : null)).catch(() => null);
    }
    const all = [...results, entry];
    if (i + 1 < questions.length) { setResults(all); setI(i + 1); setText(''); return; }
    setFinishing(true);
    const coaches = await Promise.all(all.map((_, k) => coaching.current[k] ?? Promise.resolve(null)));
    onDone(all.map((r, k) => ({ ...r, coach: coaches[k] ?? undefined })));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Progress value={(i / questions.length) * 100} tone="cyan" /><span className="text-tagline-3 w-14 text-right">{i + 1}/{questions.length}</span>
        <span className={cx('text-tagline-3 rounded-full px-2.5 py-0.5 font-medium tabular-nums', left < 20 ? 'bg-[#ffe4dc] text-[#b3361a]' : 'bg-background-3')} aria-label="Time left">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
        <Pill tone={ai?.available ? 'green' : 'gray'}>{ai === null ? 'Checking AI coach' : ai.available ? `AI coach: ${ai.model}` : 'Built-in scoring'}</Pill>
      </div>
      <div className="flex gap-3">
        <span className="bg-primary-500 flex size-10 shrink-0 items-center justify-center rounded-2xl text-white"><Mic className="size-5" /></span>
        <p className="text-tagline-1 !text-secondary rounded-2xl rounded-tl-sm bg-background-3 p-3.5 font-medium">{q.q}</p>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="Type your answer, or press Speak and say it out loud. Aim for 60 to 150 words." aria-label="Your answer"
        className="text-tagline-2 w-full rounded-2xl border border-stroke-3 bg-white p-4 outline-none focus:border-primary-400" />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-tagline-3">{text.trim().split(/\s+/).filter(Boolean).length} words</span>
        {canTalk && <Btn size="sm" variant={listening ? 'primary' : 'ghost'} onClick={toggleMic}><Mic className="size-4" /> {listening ? 'Stop listening' : 'Speak your answer'}</Btn>}
        {'speechSynthesis' in (typeof window === 'undefined' ? {} : window) && <Btn size="sm" variant={voice ? 'primary' : 'ghost'} onClick={() => setVoice((v) => !v)}>{voice ? 'Voice on' : 'Read questions aloud'}</Btn>}
        <Btn onClick={() => void submit()} className={cx('ml-auto', (text.trim().length < 5 || finishing) && 'pointer-events-none opacity-40')}>{finishing ? 'Getting feedback...' : i + 1 >= questions.length ? 'Finish interview' : 'Submit answer'} <ArrowRight className="size-4" /></Btn>
      </div>
      {ai && !ai.available && <p className="text-tagline-3">For AI feedback from an open-source model, install Ollama and run <code>ollama pull llama3.2</code>. {ai.reason}</p>}
    </div>
  );
}

function InterviewReport({ results, onAgain }: { results: Graded[]; onAgain: () => void }) {
  const avg = Math.round(results.reduce((a, r) => a + r.score, 0) / Math.max(1, results.length));
  const focus = weakest(results);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-5"><Ring value={avg} size={96} stroke={10} label={`${avg}`} sub="score" />
        <div className="min-w-[220px] flex-1"><p className="text-tagline-1 text-secondary font-medium">{avg >= 70 ? 'Strong interview' : avg >= 45 ? 'Good start, add depth' : 'Needs more structure'}</p>
          <p className="text-tagline-3 mt-1">Scored on relevance, depth, structure, specifics and clarity{results.some((r) => r.coach) ? ', with an AI coach reading each answer' : ''}. Use it as a practice guide.</p></div></div>
      <div className="bg-background-2 rounded-2xl p-4">
        <p className="text-tagline-2 text-secondary mb-2 font-medium">Where you stand across all answers</p>
        <ul className="space-y-2">{[...focus].sort((a, b) => ['relevance', 'depth', 'structure', 'specifics', 'clarity'].indexOf(a.id) - ['relevance', 'depth', 'structure', 'specifics', 'clarity'].indexOf(b.id)).map((f) => (
          <li key={f.id} className="flex items-center gap-3"><span className="text-tagline-3 w-20">{f.label}</span><div className="flex-1"><Progress value={f.avg} tone={f.avg >= 70 ? 'green' : f.avg >= 45 ? 'amber' : 'rose'} /></div><span className="text-tagline-3 w-8 text-right">{f.avg}</span></li>))}</ul>
        <p className="text-tagline-2 mt-3 !text-secondary"><b>Work on next:</b> {focus[0].label}. {focus[0].tip}</p>
      </div>
      <ul className="space-y-3">{results.map((r) => (
        <li key={r.q} className="border-stroke-4 rounded-2xl border p-4">
          <div className="flex items-start justify-between gap-3"><p className="text-tagline-2 text-secondary font-medium">{r.q}</p><Pill tone={r.score >= 60 ? 'green' : r.score >= 35 ? 'yellow' : 'red'}>{r.score}</Pill></div>
          <div className="text-tagline-3 mt-2 flex flex-wrap gap-1.5">{r.hit.map((k) => <Pill key={k} tone="green">{k}</Pill>)}{r.miss.map((k) => <Pill key={k} tone="gray">missed: {k}</Pill>)}</div>
          <ul className="text-tagline-3 mt-2 list-disc space-y-0.5 pl-5">{r.dims.filter((d) => d.score < 60).map((d) => <li key={d.id}><b>{d.label}:</b> {d.tip}</li>)}</ul>
          {r.coach && (
            <div className="bg-primary-50 mt-3 space-y-1.5 rounded-xl p-3"><p className="text-tagline-3 text-primary-800 font-semibold">AI coach ({r.coach.model}){typeof r.coach.score === 'number' ? ` · ${r.coach.score}/100` : ''}</p>
              {r.coach.strengths.map((s) => <p key={s} className="text-tagline-3 !text-secondary">+ {s}</p>)}
              {r.coach.improvements.map((s) => <p key={s} className="text-tagline-3 !text-secondary">- {s}</p>)}
              {r.coach.followUp && <p className="text-tagline-3 !text-secondary"><b>Likely follow-up:</b> {r.coach.followUp}</p>}</div>)}
          <details className="text-tagline-3 mt-2"><summary className="cursor-pointer">Your answer ({r.words} words)</summary><p className="mt-1 whitespace-pre-wrap">{r.answer || '(no answer)'}</p></details>
        </li>))}</ul>
      <Btn variant="ghost" onClick={onAgain}><RotateCcw className="size-4" /> Try again</Btn>
    </div>
  );
}

/* ───────────── Hiring simulator (Unstop) ───────────── */
const ROLE_IMG: Record<string, string> = { backend: '/images/courses/spring.svg', frontend: '/images/courses/react.svg', ai: '/images/courses/ml.svg', sde: '/images/courses/dsa.svg' };

export function HiringSimulator() {
  const { roles: PRACTICE_ROLES } = useQuestionBank();
  const [credits, setCredits, ready] = useLocal('syllabus-credits', 3);
  const [wheel, setWheel] = useState(0);
  const [role, setRole] = useState<PracticeRole | null>(null);
  const [phase, setPhase] = useState<'pick' | 'test' | 'interview' | 'report'>('pick');
  const [testScore, setTestScore] = useState(0);
  const [interview, setInterview] = useState<Graded[]>([]);

  const start = (r: PracticeRole) => { if (credits < 1) {return;} setCredits((c) => c - 1); setRole(r); setPhase('test'); };
  const reset = () => { setRole(null); setPhase('pick'); setTestScore(0); setInterview([]); };
  const testPct = role ? Math.round((testScore / role.test.length) * 100) : 0;
  const intPct = interview.length ? Math.round(interview.reduce((a, r) => a + r.score, 0) / interview.length) : 0;
  const total = Math.round(testPct * 0.5 + intPct * 0.5);

  return (
    <div className="space-y-6">
      <PageHeader badge="AI-powered, role-based" title="Hiring practice simulator" sub="Pick a target role and go through the real hiring flow: a mock test round, then an interview round, then a readiness report."
        actions={<Pill tone="violet" className="!px-4 !py-2"><Zap className="size-3.5" /> {ready ? credits : '-'} credits</Pill>} />

      {phase === 'pick' && (
        <Card className="overflow-hidden">
          <CardHeader title="Spin to choose your target role" sub="Drag or scroll the wheel, then start the simulation. Or pick a role card below." />
          <RoleWheel items={PRACTICE_ROLES.map((r) => ({ label: r.title, image: ROLE_IMG[r.id] ?? '/images/courses/dsa.svg', imageAlt: r.title }))} activeIndex={wheel} onActiveChange={setWheel} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-tagline-2 !text-secondary"><b>{PRACTICE_ROLES[wheel].title}</b>: {PRACTICE_ROLES[wheel].blurb}</p>
            <Btn className={credits < 1 ? 'pointer-events-none opacity-40' : ''} onClick={() => start(PRACTICE_ROLES[wheel])}><Play className="size-4" /> Start (1 credit)</Btn>
          </div>
        </Card>
      )}

      {phase === 'pick' && (
        <div className="grid gap-4 md:grid-cols-2">
          {PRACTICE_ROLES.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex items-start justify-between"><IconChip icon={Target} /><Pill tone="gray">2 rounds</Pill></div>
              <h4 className="!text-tagline-1 !font-medium mt-4">{r.title}</h4>
              <p className="text-tagline-3 mt-1">{r.blurb}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{r.skills.map((s) => <Pill key={s} tone="violet">{s}</Pill>)}</div>
              <p className="text-tagline-3 mt-3">Hires at: {r.companies.join(', ')}</p>
              <Btn className={cx('mt-5 w-full', credits < 1 && 'pointer-events-none opacity-40')} onClick={() => start(r)}><Play className="size-4" /> Start (1 credit)</Btn>
            </Card>
          ))}
          {credits < 1 && <Card className="md:col-span-2"><p className="text-tagline-2 !text-secondary">You are out of credits. Earn more from <Link href="/dashboard/student/rewards" className="text-primary-600 underline">Rewards</Link>.</p></Card>}
        </div>
      )}

      {role && phase !== 'pick' && (
        <Card>
          <CardHeader title={`${role.title}: ${phase === 'test' ? 'Round 1, mock test' : phase === 'interview' ? 'Round 2, interview' : 'Report'}`} action={<Btn variant="ghost" onClick={reset}>Exit</Btn>} />
          {phase === 'test' && <QuizRunner questions={role.test} onDone={(c) => { setTestScore(c); setPhase('interview'); }} />}
          {phase === 'interview' && <InterviewRunner roleName={role.title} questions={role.interview} onDone={(r) => { setInterview(r); setPhase('report'); }} />}
          {phase === 'report' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                {[['Test round', testPct, 'violet'], ['Interview round', intPct, 'cyan'], ['Overall readiness', total, 'green']].map(([l, v, t]) => (
                  <div key={l as string} className="bg-background-2 flex items-center gap-4 rounded-2xl p-4"><Ring value={v as number} size={64} stroke={7} label={`${v}`} color={t === 'cyan' ? '#2cc4d0' : t === 'green' ? '#7bc31a' : '#864ffe'} /><p className="text-tagline-2 text-secondary font-medium">{l}</p></div>
                ))}
              </div>
              <InterviewReport results={interview} onAgain={reset} />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

/* ───────────── Mock tests ───────────── */
type TestSet = { id: string; title: string; sub: string; color?: string; test: { q: string; options: string[]; answer: number; why: string }[]; fresh?: boolean };
const RECENT_DAYS = 30;
export function MockTests() {
  const { roles: PRACTICE_ROLES, items } = useQuestionBank();
  const [tab, setTab] = useState<'role' | 'company' | 'recent'>('role');
  const [active, setActive] = useState<TestSet | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [best, setBest] = useLocal<Record<string, number>>('syllabus-mock-best', {});

  const mcq = items.filter((x) => x.kind === 'mcq');
  const toQ = (x: (typeof mcq)[number]) => ({ q: x.q, options: (x.options ?? []).filter((o) => o.trim()), answer: x.answer ?? 0, why: x.why ?? '' });
  const roleSets: TestSet[] = PRACTICE_ROLES.map((r) => ({ id: r.id, title: r.title, sub: `${r.test.length} questions`, test: r.test }));
  const companySets: TestSet[] = useMemo(() => {
    const out: TestSet[] = COMPANY_SETS.map((c) => ({ id: c.id, title: c.company, sub: c.blurb, color: c.color, test: [...c.test] }));
    const tagged = new Map<string, typeof mcq>();
    for (const x of mcq) { const t = x.tag?.trim(); if (t) { tagged.set(t, [...(tagged.get(t) ?? []), x]); } }
    for (const [tag, list] of tagged) {
      const own = out.find((o) => o.title.toLowerCase().startsWith(tag.toLowerCase().split(' ')[0]));
      if (own) { own.test.push(...list.map(toQ)); } else { out.push({ id: `tag-${tag}`, title: tag, sub: 'Added by your admin', test: list.map(toQ) }); }
    }
    return out;
  }, [items]);
  const cutoff = Date.now() - RECENT_DAYS * 86_400_000;
  const recent = mcq.filter((x) => new Date(x.updatedAt).getTime() >= cutoff).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const recentSets: TestSet[] = recent.length ? [{ id: 'recent', title: `Added in the last ${RECENT_DAYS} days`, sub: `${recent.length} new question${recent.length === 1 ? '' : 's'} from your admin`, test: recent.map(toQ), fresh: true }] : [];

  const sets = tab === 'role' ? roleSets : tab === 'company' ? companySets : recentSets;
  return (
    <div className="space-y-6">
      <PageHeader title="Mock tests" sub="Role tests, company-style sets and the newest questions, with an explanation for every answer." />
      {!active && <Tabs<'role' | 'company' | 'recent'> value={tab} onChange={setTab} tabs={[{ id: 'role', label: 'By role' }, { id: 'company', label: 'Company style' }, { id: 'recent', label: `Recently added${recent.length ? ` (${recent.length})` : ''}` }]} />}
      {!active ? (
        <>
          {tab === 'company' && <p className="text-tagline-3">These are original practice questions in the style of each company, not real interview questions. Your admin can add more.</p>}
          {sets.length === 0 && <Card><p className="text-tagline-2 py-6 text-center">{tab === 'recent' ? `Nothing new in the last ${RECENT_DAYS} days. New questions your admin adds show up here.` : 'No tests yet.'}</p></Card>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {sets.map((r) => (
              <Card key={r.id}>
                <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: r.color ?? '#16a34a' }}><ClipboardCheck className="size-5" /></span>
                <h4 className="!text-tagline-1 !font-medium mt-4">{r.title}</h4>
                <p className="text-tagline-3 mt-1">{r.test.length} questions · about {Math.max(2, Math.round(r.test.length * 0.8))} minutes</p>
                <p className="text-tagline-3 mt-1 opacity-70">{r.sub}</p>
                {r.fresh && <Pill tone="cyan" className="mt-3">New</Pill>}
                {best[r.id] !== undefined && <Pill tone="green" className="mt-3 ml-1">Best: {best[r.id]}%</Pill>}
                <Btn className="mt-4 w-full" onClick={() => { setActive(r); setScore(null); }}>Start test</Btn>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Card>
          <CardHeader title={active.title} action={<Btn variant="ghost" onClick={() => setActive(null)}>Back</Btn>} />
          {score === null ? <QuizRunner questions={active.test} onDone={(c) => { const pct = Math.round((c / active.test.length) * 100); setScore(pct); setBest((b) => ({ ...b, [active.id]: Math.max(b[active.id] ?? 0, pct) })); }} /> : (
            <div className="flex flex-col items-center gap-4 py-6 text-center"><Ring value={score} size={120} stroke={12} label={`${score}%`} sub="score" />
              <p className="text-tagline-1 text-secondary font-medium">{score >= 80 ? 'Excellent work' : score >= 50 ? 'Solid, review the misses' : 'Keep practising'}</p>
              <div className="flex gap-2"><Btn onClick={() => setScore(null)}><RotateCcw className="size-4" /> Retake</Btn><Btn variant="ghost" onClick={() => setActive(null)}>All tests</Btn></div></div>
          )}
        </Card>
      )}
    </div>
  );
}

/* ───────────── Interview prep bank (Techsnap) ───────────── */
/* ───────────── Mock interview ───────────── */
type Mode = 'role' | 'resume' | 'hr';
const HR_Q: InterviewQ[] = [
  { q: 'Tell me about yourself and why you want this role.', keywords: ['experience', 'project', 'skill', 'interest', 'goal'] },
  { q: 'Describe a time you worked in a team and faced a conflict.', keywords: ['situation', 'action', 'result', 'communicat', 'learn'] },
  { q: 'Where do you see yourself in three years?', keywords: ['learn', 'grow', 'contribute', 'team', 'skill'] },
];
const RESUME_Q: InterviewQ[] = [
  { q: 'Walk me through the project you are proudest of on your resume.', keywords: ['problem', 'built', 'technology', 'impact', 'challenge'] },
  { q: 'What was the hardest technical decision in that project and why?', keywords: ['trade-off', 'option', 'decid', 'because', 'result'] },
  { q: 'Which skill on your resume would you like to deepen next, and how?', keywords: ['learn', 'practice', 'project', 'course', 'goal'] },
];

export function MockInterview() {
  const { roles: PRACTICE_ROLES } = useQuestionBank();
  const [mode, setMode] = useState<Mode>('role');
  const [role, setRole] = useState(PRACTICE_ROLES[0]);
  const [file, setFile] = useState<string>('');
  const [qs, setQs] = useState<InterviewQ[] | null>(null);
  const [report, setReport] = useState<Graded[] | null>(null);
  const [history, setHistory] = useLocal<{ title: string; score: number; at: string }[]>('syllabus-interview-history', []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('syllabus-interview-resume');
      if (!raw) { return; }
      localStorage.removeItem('syllabus-interview-resume');
      const ctx = JSON.parse(raw) as { name?: string; role?: string; skills?: string[]; projects?: string[] };
      setMode('resume');
      setFile(`${ctx.name || 'Your'}'s Resume (${ctx.role || 'Candidate'})`);
      const proj = ctx.projects?.[0];
      const sk = ctx.skills?.slice(0, 4) ?? [];
      setQs([
        { q: proj ? `Walk me through your project "${proj}" on your resume—what problem did it solve and what was your measurable impact?` : RESUME_Q[0].q, keywords: ['problem', 'built', 'impact', ...sk.map((s) => s.toLowerCase())] },
        { q: RESUME_Q[1].q, keywords: RESUME_Q[1].keywords },
        { q: sk.length ? `You list ${sk.join(', ')} on your resume. Which one did you apply most deeply and what trade-offs did you handle?` : RESUME_Q[2].q, keywords: ['learn', 'project', 'trade-off', ...sk.map((s) => s.toLowerCase())] },
      ]);
    } catch { /* ignore */ }
  }, []);

  const begin = () => { setReport(null); setQs(mode === 'role' ? role.interview : mode === 'hr' ? HR_Q : RESUME_Q); };
  const finish = (r: Graded[]) => {
    setReport(r); setQs(null);
    const score = Math.round(r.reduce((a, x) => a + x.score, 0) / r.length);
    const title = mode === 'role' ? `${role.title} interview` : mode === 'hr' ? 'HR round' : 'Resume-based interview';
    setHistory((h) => [{ title, score, at: new Date().toLocaleDateString() }, ...h].slice(0, 8));
  };
  const canStart = mode !== 'resume' || file;

  return (
    <div className="space-y-6">
      <PageHeader title="AI mock interview" sub="Practise answering out loud, then get scored feedback on every question." />
      <Tabs<Mode> value={mode} onChange={(m) => { setMode(m); setQs(null); setReport(null); }} tabs={[{ id: 'role', label: 'Role based' }, { id: 'resume', label: 'Resume based' }, { id: 'hr', label: 'HR round' }]} />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card>
          {!qs && !report && (
            <div className="space-y-5">
              {mode === 'role' && <div className="flex flex-wrap gap-2">{PRACTICE_ROLES.map((r) => <button key={r.id} onClick={() => setRole(r)} className={cx('text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium transition-colors', role.id === r.id ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 text-secondary/70 hover:border-primary-400')}>{r.title}</button>)}</div>}
              {mode === 'resume' && (
                <label className="border-stroke-3 hover:border-primary-400 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors">
                  <FileUp className="text-primary-500 size-7" /><span className="text-tagline-2 text-secondary font-medium">{file || 'Choose your resume (PDF, JPG or PNG)'}</span>
                  <span className="text-tagline-3">The file stays in your browser. Questions are based on typical resume topics.</span>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')} />
                </label>
              )}
              {mode === 'hr' && <p className="text-tagline-2 !text-secondary">A three-question behavioural round covering your story, teamwork and goals.</p>}
              <Btn onClick={begin} className={canStart ? '' : 'pointer-events-none opacity-40'}><Play className="size-4" /> Start interview</Btn>
            </div>
          )}
          {qs && <InterviewRunner questions={qs} onDone={finish} />}
          {report && <InterviewReport results={report} onAgain={() => { setReport(null); }} />}
        </Card>
        <Card>
          <CardHeader title="Interview history" sub={`${history.length} sessions`} />
          {history.length === 0 ? <p className="text-tagline-2 py-6 text-center">No interviews yet. Finish one to see it here.</p> : (
            <ul className="space-y-2.5">{history.map((h, i) => <li key={i} className="bg-background-2 flex items-center gap-3 rounded-2xl p-3"><Avatar name={h.title} size="sm" /><div className="flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{h.title}</p><p className="text-[11px]">{h.at}</p></div><Pill tone={h.score >= 60 ? 'green' : 'yellow'}>{h.score}</Pill></li>)}</ul>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ───────────── Daily challenge (Techsnap) ───────────── */
function runInWorker(code: string, ch: Challenge): Promise<{ pass: number; total: number; error?: string }> {
  return new Promise((resolve) => {
    const body = () => {
      self.onmessage = (e: MessageEvent) => {
        try {
          const { code: c, fn, tests } = e.data as { code: string; fn: string; tests: { args: unknown[]; expect: unknown }[] };
          const f = new Function(c + '\nreturn ' + fn + ';')() as (...a: unknown[]) => unknown;
          let pass = 0;
          for (const t of tests) { try { if (JSON.stringify(f(...t.args)) === JSON.stringify(t.expect)) {pass++;} } catch { /* a failing case */ } }
          (self as unknown as Worker).postMessage({ pass, total: tests.length });
        } catch (err) {
          (self as unknown as Worker).postMessage({ error: String((err as Error)?.message ?? err) });
        }
      };
    };
    const url = URL.createObjectURL(new Blob([`(${body.toString()})()`], { type: 'text/javascript' }));
    const w = new Worker(url);
    const done = (r: { pass: number; total: number; error?: string }) => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(r); };
    const timer = setTimeout(() => done({ pass: 0, total: ch.tests.length, error: 'Timed out after 2 seconds. Check for an infinite loop.' }), 2000);
    w.onmessage = (e) => done({ total: ch.tests.length, pass: 0, ...(e.data as object) });
    w.onerror = (e) => done({ pass: 0, total: ch.tests.length, error: e.message || 'Your code could not run.' });
    w.postMessage({ code, fn: ch.fn, tests: ch.tests });
  });
}

const WINNERS = [['Srikanth C.', '01:12'], ['Vidvan', '01:48'], ['Deepak R.', '02:05']];

export function DailyChallenge() {
  const [code, setCode, ready] = useLocal('syllabus-daily-code', DAILY.starter);
  const [result, setResult] = useState<{ pass: number; total: number; error?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useLocal('syllabus-daily-solved', false);
  const run = async () => {
    setBusy(true);
    const r = await runInWorker(code, DAILY);
    setBusy(false);
    setResult(r);
    if (!r.error && r.pass === r.total) {setSolved(true);}
  };
  return (
    <div className="space-y-6">
      <PageHeader badge="Live · cash prizes" title="Daily challenge" sub="Solve today's problem. The three fastest correct solutions win ₹100 each." actions={<Pill tone="red" className="!px-4 !py-2"><Timer className="size-3.5" /> Resets daily</Pill>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3"><IconChip icon={Code2} /><div><h3 className="text-tagline-1 text-secondary font-medium">{DAILY.title}</h3><p className="text-tagline-3">Medium · JavaScript · 5 hidden-style tests</p></div>{solved && <Pill tone="green" className="ml-auto"><Check className="size-3" /> Solved</Pill>}</div>
            <p className="text-tagline-2 mt-4 !text-secondary">{DAILY.prompt}</p>
          </Card>
          <Card>
            <CardHeader title="Your solution" action={<Btn variant="ghost" onClick={() => { setCode(DAILY.starter); setResult(null); }}><RotateCcw className="size-4" /> Reset</Btn>} />
            <textarea aria-label="Code editor" spellCheck={false} value={ready ? code : DAILY.starter} onChange={(e) => setCode(e.target.value)} rows={12}
              className="bg-secondary w-full rounded-2xl p-4 font-mono text-[13px] leading-relaxed text-white outline-none" />
            <div className="mt-4 flex items-center gap-3"><Btn onClick={run} className={busy ? 'pointer-events-none opacity-60' : ''}><Play className="size-4" /> {busy ? 'Running...' : 'Run tests'}</Btn>
              {result && <span className={cx('text-tagline-2 font-medium', result.error ? 'text-[#b3361a]' : result.pass === result.total ? 'text-[#3f8a00]' : 'text-[#a18c00]')}>{result.error ? result.error : `${result.pass}/${result.total} tests passed${result.pass === result.total ? ': all clear!' : ''}`}</span>}</div>
            <p className="text-tagline-3 mt-3">Your code runs in an isolated worker in your own browser and stops after 2 seconds.</p>
          </Card>
        </div>
        <div className="space-y-6">
          <Card><CardHeader title="Today's winners" action={<Trophy className="text-primary-500 size-5" />} />
            <ul className="space-y-2">{WINNERS.map(([n, t], i) => <li key={n} className="flex items-center gap-3"><span className="text-tagline-3 w-4">{i + 1}</span><Avatar name={n} size="sm" /><span className="text-tagline-2 text-secondary flex-1 font-medium">{n}</span><span className="text-tagline-3">{t}</span></li>)}</ul></Card>
          <Card><div className="flex items-center gap-3"><Flame className="size-6 text-[#e8590c]" /><div><p className="text-tagline-1 text-secondary font-medium">12-day streak</p><p className="text-tagline-3">Solve today to keep it alive.</p></div></div></Card>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Practice hub (Unstop prep zone) ───────────── */
export function PracticeHub() {
  const tiles = [
    { label: 'Hiring simulator', sub: 'Test plus interview for a target role', href: 'hiring-simulator', icon: Target, tone: 'bg-primary-100 text-primary-700' },
    { label: 'Mock tests', sub: 'Role-based, instant feedback', href: 'mock-test', icon: ClipboardCheck, tone: 'bg-ns-green-light text-[#3f6b00]' },
    { label: 'Mock interview', sub: 'Role, resume and HR rounds', href: 'mock-interview', icon: Brain, tone: 'bg-ns-cyan-light text-[#0b6a72]' },
    { label: 'Interview prep', sub: 'Most-asked questions by subject', href: 'interview-prep', icon: Search, tone: 'bg-ns-yellow-light text-[#a18c00]' },
    { label: 'Daily challenge', sub: 'Code fast, win cash prizes', href: 'daily-challenge', icon: Code2, tone: 'bg-[#ffe4dc] text-[#b3361a]' },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Practice arena" sub="Everything you need to prepare in one place: tests, interviews, a question bank and a daily challenge." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.href} href={`/dashboard/student/${t.href}`} className="group shadow-1 hover:shadow-2 flex items-center gap-4 rounded-3xl border border-stroke-4 bg-white p-5 transition-all hover:-translate-y-1">
            <span className={cx('flex size-14 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:scale-110', t.tone)}><t.icon className="size-7" /></span>
            <div className="flex-1 leading-tight"><p className="text-tagline-1 text-secondary font-medium">{t.label}</p><p className="text-tagline-3 mt-1">{t.sub}</p></div>
            <ArrowRight className="text-secondary/40 size-5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function StudentPractice({ slug }: { slug: string }) {
  switch (slug) {
    case 'practice': return <PracticeHub />;
    case 'hiring-simulator': return <HiringSimulator />;
    case 'mock-test': return <MockTests />;
    case 'interview-prep': return <InterviewPrep />;
    case 'mock-interview': return <MockInterview />;
    case 'daily-challenge': return <DailyChallenge />;
    default: return null;
  }
}
