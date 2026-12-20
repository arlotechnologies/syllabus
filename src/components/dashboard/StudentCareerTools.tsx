'use client';

import {
  ArrowRight, Award, Camera, Check, CheckCircle2, Clock, Code2, Download, FileText, IndianRupee, Layers, Mic, RotateCcw,
  ShieldAlert, ShieldCheck, Sparkles, Terminal, Trash2, Video, Wifi, XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSynced } from '@/lib/sync';
import { Ring } from './charts';
import { EMPTY_RESUME, RESUME_KEY, type Resume } from './atsEngine';
import { ROLE_BENCHMARKS, buildGaps, inferRole, roleById, type GapRow } from './skillBenchmarks';
import { fairnessScore, scanOfferText, type Clause, type ScannedOffer, type Severity } from './offerScanner';
import { Field, Modal, downloadCsv, downloadText, inputCls, uid, useStored } from './pageKit';
import ProctoredInterviewRoom from './ProctoredInterviewRoom';
import VideoCallRoom from './VideoCallRoom';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Progress, cx, type Tone } from './ui';

/* ───────────────────────── Skill Gap ───────────────────────── */

type Gap = GapRow;
const HOURS_PER_TOPIC = 2.25;
const HOURS_PER_WEEK = 1.5 * 7;
const topicKey = (g: { id: string }, i: number) => `${g.id}:${i}`;

type PlanItem = { key: string; skill: string; topic: string; week: number };
type GapState = { done: string[]; plan: { createdAt: string; items: PlanItem[] } | null; sprintStart: string | null; role?: string };

/** Biggest remaining gap first; topics already done are skipped. Weeks are paced at 1.5 hours a day. */
function buildPlan(gaps: Gap[], done: string[]): PlanItem[] {
  const remaining = (g: Gap) => g.target - currentLevel(g, done);
  const items: Omit<PlanItem, 'week'>[] = [...gaps].filter((g) => g.current < g.target).sort((a, b) => remaining(b) - remaining(a))
    .flatMap((g) => g.topics.map((t, i) => ({ key: topicKey(g, i), skill: g.skill, topic: t })))
    .filter((it) => !done.includes(it.key));
  return items.map((it, i) => ({ ...it, week: Math.floor((i * HOURS_PER_TOPIC) / HOURS_PER_WEEK) + 1 }));
}

function currentLevel(g: Gap, done: string[]) {
  if (g.current >= g.target) { return g.target; }
  const n = g.topics.filter((_, i) => done.includes(topicKey(g, i))).length;
  return Math.round(g.current + ((g.target - g.current) * n) / g.topics.length);
}

const BRIDGES = [
  { title: 'Distributed Systems & Event Streams', time: '4.5 hrs', rating: 4.9, icon: Layers },
  { title: 'Redis Masterclass: Locks & Caches', time: '3.0 hrs', rating: 4.8, icon: Terminal },
  { title: 'Kubernetes for Backend Engineers', time: '5.2 hrs', rating: 4.9, icon: Code2 },
  { title: 'High-Scale System Design Interview', time: '6.0 hrs', rating: 5.0, icon: Sparkles },
];

export function SkillGap() {
  const [state, setState] = useStored<GapState>('syllabus-skill-gap', { done: [], plan: null, sprintStart: null });
  const [open, setOpen] = useState<string | null>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const [resume] = useSynced<Resume>(RESUME_KEY, EMPTY_RESUME);
  // Older saved data may predate some fields, so every field gets a safe default.
  const done = Array.isArray(state?.done) ? state.done : [];
  const plan = state?.plan ?? null;
  const sprintStart = state?.sprintStart ?? null;
  const roleId = state?.role ?? inferRole(resume);
  const role = roleById(roleId);
  const GAPS = useMemo(() => buildGaps(roleId, resume), [roleId, resume]);
  const open_gaps = GAPS.filter((g) => g.current < g.target);
  const totalTopics = open_gaps.reduce((n, g) => n + g.topics.length, 0);
  const doneTopics = open_gaps.reduce((n, g) => n + g.topics.filter((_, i) => done.includes(topicKey(g, i))).length, 0);
  const match = Math.round((GAPS.reduce((sum, g) => sum + currentLevel(g, done) / g.target, 0) / GAPS.length) * 100);
  const profileEmpty = !resume.skills.trim() && !resume.experience.some((e) => e.bullets.trim()) && !resume.projects.some((p) => p.bullets.trim());
  const hoursLeft = (totalTopics - doneTopics) * HOURS_PER_TOPIC;

  const toggleTopic = (key: string) => setState((s) => ({ ...s, done: (s.done ?? []).includes(key) ? (s.done ?? []).filter((k) => k !== key) : [...(s.done ?? []), key] }));
  const generate = () => {
    setState((s) => ({ ...s, plan: { createdAt: new Date().toISOString(), items: buildPlan(GAPS, s.done) } }));
    requestAnimationFrame(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const beginSprint = () => {
    const items = plan?.items ?? buildPlan(GAPS, done);
    setState((s) => ({ ...s, plan: s.plan ?? { createdAt: new Date().toISOString(), items }, sprintStart: new Date().toISOString() }));
    const first = items.find((it) => !done.includes(it.key));
    if (first) {setOpen(first.key.split(':')[0]);}
  };

  // Timeline: the saved plan, or what the plan would be right now.
  const items = plan?.items ?? buildPlan(GAPS, []);
  const weeks = [...new Set(items.map((i) => i.week))];
  const firstOpenWeek = weeks.find((w) => items.some((i) => i.week === w && !done.includes(i.key)));
  const sprintDay = sprintStart ? Math.floor((Date.now() - new Date(sprintStart).getTime()) / 86_400_000) + 1 : null;
  const sprintWeek = sprintDay ? Math.ceil(sprintDay / 7) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Competency Analysis"
        title="Skill Gap Analyzer"
        sub="Your resume is read against the skills this role is hired for. Edit your resume and the gaps update."
        actions={<Btn variant="primary" onClick={generate}>{plan ? 'Regenerate Learning Path' : 'Generate Customized Learning Path'}</Btn>}
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <CardHeader title="Target Role Comparison" sub="Starting levels come from your resume. Finish a module's topics to close a gap. Progress is saved to your account." />
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-background-2 p-3">
              <label className="text-tagline-3 text-secondary font-medium" htmlFor="gap-role">Target role</label>
              <select id="gap-role" value={roleId} onChange={(e) => setState((s) => ({ ...s, role: e.target.value, plan: null, sprintStart: null }))} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-1.5 outline-none focus:border-primary-400">
                {ROLE_BENCHMARKS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
              {!state.role && <Pill tone="violet">Picked from your resume</Pill>}
              <a href="/dashboard/student/resume-builder" className="text-tagline-3 ml-auto font-semibold text-primary-600 hover:underline">Edit resume</a>
            </div>
            {profileEmpty && <p className="text-tagline-3 mb-4 rounded-xl bg-[#fff6d6] p-3 text-[#6b5a00]">Your resume has no skills or project bullets yet, so every skill starts near zero. Add them in the resume builder for an accurate gap.</p>}
            <div className="space-y-5">
              {GAPS.map((g) => {
                const level = currentLevel(g, done);
                const left = g.current >= g.target ? [] : g.topics.filter((_, i) => !done.includes(topicKey(g, i)));
                const isOpen = open === g.id;
                return (
                  <div key={g.id} className={cx('rounded-2xl border p-4 transition-colors', isOpen ? 'border-primary-300' : 'border-stroke-4')}>
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                      <p className="font-semibold text-secondary">{g.skill}</p>
                      <span className="text-tagline-3 font-semibold text-secondary/70">Current: {level}% / Target: {g.target}%</span>
                    </div>
                    <p className="text-tagline-3 mt-0.5">{g.evidence}</p>
                    <div className="mt-2.5"><Progress value={level} tone={left.length ? g.tone : 'green'} /></div>
                    <div className="mt-2 flex items-center justify-between gap-3 text-tagline-3">
                      {left.length
                        ? <span className="font-medium text-rose-600">Missing: {left.join(', ')}</span>
                        : <span className="font-medium text-[#3f8a00]">Gap closed</span>}
                      <button onClick={() => setOpen(isOpen ? null : g.id)} className="shrink-0 cursor-pointer font-semibold text-primary-600 hover:underline">
                        {isOpen ? 'Hide module' : left.length ? (left.length < g.topics.length ? 'Continue module' : 'Start Quick Module') : 'Review module'}
                      </button>
                    </div>
                    {isOpen && (
                      <div className="mt-4 space-y-2 border-t border-stroke-4 pt-4">
                        <p className="text-tagline-3">About {HOURS_PER_TOPIC} hours per topic. Tick a topic once you can explain it and solve a question on it.</p>
                        {g.topics.map((t, i) => {
                          const key = topicKey(g, i);
                          const on = done.includes(key);
                          return (
                            <button key={key} onClick={() => toggleTopic(key)} aria-pressed={on}
                              className={cx('text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors', on ? 'border-transparent bg-ns-green-light' : 'border-stroke-3 hover:border-primary-300')}>
                              <span className={cx('flex size-5 shrink-0 items-center justify-center rounded-full', on ? 'bg-[#7bc31a] text-white' : 'bg-background-4')}>{on && <Check className="size-3" />}</span>
                              <span className="text-secondary flex-1">{t}</span>
                              <span className="text-tagline-3">{on ? 'Done' : 'Mark done'}</span>
                            </button>
                          );
                        })}
                        <a href="/dashboard/student/interview-prep" className="text-tagline-3 inline-flex items-center gap-1 pt-1 font-semibold text-primary-600 hover:underline">Practise questions in Interview Prep <ArrowRight className="size-3.5" /></a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <div ref={planRef} className="scroll-mt-24">
            {plan && (
              <Card>
                <CardHeader title="Your learning path"
                  sub={`Generated ${new Date(plan.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · biggest gaps first · ${plan.items.length} topics`}
                  action={<Btn variant="ghost" size="sm" onClick={() => downloadCsv('learning-path.csv', plan.items.map((i) => ({ Week: i.week, Skill: i.skill, Topic: i.topic, Hours: HOURS_PER_TOPIC, Status: done.includes(i.key) ? 'Done' : 'To do' })))}><Download className="size-4" /> CSV</Btn>} />
                {plan.items.length === 0 ? <p className="py-4 text-center">Every gap is closed. Regenerate after your next ATS scan.</p> : (
                  <ol className="space-y-2">
                    {plan.items.map((it) => {
                      const on = done.includes(it.key);
                      return (
                        <li key={it.key} className="bg-background-2 flex items-center gap-3 rounded-2xl p-3">
                          <Pill tone="violet">Week {it.week}</Pill>
                          <div className="min-w-0 flex-1 leading-tight"><p className={cx('text-tagline-2 text-secondary font-medium', on && 'line-through opacity-60')}>{it.topic}</p><p className="text-[11px]">{it.skill}</p></div>
                          <button onClick={() => toggleTopic(it.key)} className="text-tagline-3 cursor-pointer font-semibold text-primary-600 hover:underline">{on ? 'Undo' : 'Mark done'}</button>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </Card>
            )}
          </div>

          <Card>
            <CardHeader title="Fast-Track Skill Bridges" sub="High-yield mini-courses to close your gaps within 14 days" />
            <div className="grid gap-4 sm:grid-cols-2">
              {BRIDGES.map((m) => {
                const Icon = m.icon;
                return (
                  <a key={m.title} href="/dashboard/student/courses" className="flex items-center gap-3.5 rounded-2xl border border-stroke-4 p-4 transition-colors hover:border-primary-300">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-100 text-primary-700"><Icon className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-secondary">{m.title}</p>
                      <p className="text-tagline-3 text-secondary/60">{m.time} • ⭐ {m.rating}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card className="p-6 text-center">
            <div className="flex justify-center"><Ring value={match} size={140} stroke={12} color="#e8590c" label={`${match}%`} /></div>
            <p className="mt-4 text-lg font-semibold text-secondary">{match}% match to {role.label}</p>
            <p className="mt-1 text-tagline-3 text-secondary/60">
              {hoursLeft > 0 ? `About ${Math.round(hoursLeft)} hours of guided prep left (${totalTopics - doneTopics} of ${totalTopics} topics).` : 'All tracked gaps are closed.'}
            </p>
            <div className="mt-5 border-t border-stroke-4 pt-4">
              {sprintDay ? (
                <div className="space-y-2">
                  <p className="text-tagline-2 text-secondary font-medium">Sprint day {sprintDay} · {doneTopics}/{totalTopics} topics done</p>
                  <Btn variant="ghost" className="w-full" onClick={() => setState((s) => ({ ...s, sprintStart: null }))}><RotateCcw className="size-4" /> End sprint</Btn>
                </div>
              ) : (
                <Btn variant="primary" className="w-full" onClick={beginSprint} disabled={hoursLeft === 0}>Begin Sprint Roadmap</Btn>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Estimated Prep Timeline" sub={plan ? 'From your learning path, paced at 1.5 hrs/day' : 'Paced at 1.5 hrs/day. Generate a path to save it.'} />
            <div className="space-y-3">
              {weeks.map((w) => {
                const wk = items.filter((i) => i.week === w);
                const allDone = wk.every((i) => done.includes(i.key));
                const behind = !allDone && sprintWeek !== null && sprintWeek > w;
                const status = allDone ? ['Done', 'text-[#3f8a00]'] : behind ? ['Behind', 'text-rose-600'] : w === firstOpenWeek ? ['In progress', 'text-primary-700'] : ['Upcoming', 'text-secondary/60'];
                return (
                  <div key={w} className="flex items-center justify-between gap-3 text-tagline-3">
                    <span className="font-medium text-secondary">Week {w}: {[...new Set(wk.map((i) => i.topic))].join(', ')}</span>
                    <span className={cx('shrink-0 font-semibold', status[1])}>{status[0]}</span>
                  </div>
                );
              })}
              {weeks.length === 0 && <p className="text-tagline-3">Nothing left to plan.</p>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Offer Shield ───────────────────────── */

type Offer = ScannedOffer & { id: string; company: string; role: string; acceptedAt?: string; sample?: boolean };

const ADVICE_NOTICE = 'Long notice periods make switching jobs slower. Ask whether the notice can be bought out.';
const SAMPLE_OFFERS: Offer[] = [
  {
    id: 'sample-atlassian', sample: true, company: 'Atlassian India', role: 'Associate Software Engineer',
    base: '₹22,00,000', stocks: '₹8,00,000 / 4 yrs', bonus: '₹2,50,000', totalCtc: '₹32.5 LPA', ctcLpa: 32.5,
    bond: 'No bond found', respondBy: '7 days to respond',
    clauses: [{ kind: 'Notice period', severity: 'low', excerpt: 'After confirmation, either party may end employment with a notice period of 30 days.', advice: ADVICE_NOTICE }],
  },
  {
    id: 'sample-tcs', sample: true, company: 'TCS Digital', role: 'Systems Engineer',
    base: '₹7,50,000', stocks: 'Nil', bonus: '₹50,000', totalCtc: '₹8 LPA', ctcLpa: 8,
    bond: '1 year (₹50,000 penalty)', respondBy: '14 days to respond',
    clauses: [
      { kind: 'Service bond', severity: 'high', excerpt: 'You will sign a service agreement for a minimum service period of 1 year, failing which a bond amount of ₹50,000 is payable.', advice: 'Ask HR for the exact bond amount, whether it reduces month by month, and what happens if the company lets you go first.' },
      { kind: 'Notice period', severity: 'low', excerpt: 'During probation the notice period of 30 days applies.', advice: ADVICE_NOTICE },
    ],
  },
];

const SEV_TONE: Record<Severity, Tone> = { high: 'red', medium: 'yellow', low: 'gray' };

function offerStatus(o: Offer): { label: string; tone: Tone } {
  if (o.clauses.some((c) => c.severity === 'high')) {return { label: 'Flagged clause', tone: 'red' };}
  if (o.clauses.some((c) => c.severity === 'medium')) {return { label: 'Review clauses', tone: 'yellow' };}
  return { label: 'Looks fair', tone: 'green' };
}

function reportText(o: Offer) {
  const lines = [
    `Offer Shield clause report: ${o.company}${o.role ? `, ${o.role}` : ''}`,
    `Generated ${new Date().toLocaleString('en-IN')}`,
    '',
    `Total CTC: ${o.totalCtc}   Base: ${o.base}   Joining bonus: ${o.bonus}   Stock: ${o.stocks}`,
    `Bond: ${o.bond}   Deadline: ${o.respondBy}`,
    `Fairness score: ${fairnessScore(o.clauses)}/100`,
    '',
    o.clauses.length ? 'Clauses found:' : 'No risky clauses found.',
    ...o.clauses.flatMap((c, i) => ['', `${i + 1}. ${c.kind} (${c.severity} risk)`, `   "${c.excerpt}"`, `   What to do: ${c.advice}`]),
    '',
    'This is an automated checklist, not legal advice. Read the full letter before you sign.',
  ];
  return lines.join('\n');
}

export function OfferShield() {
  const [offers, setOffers] = useStored<Offer[]>('syllabus-offer-shield', SAMPLE_OFFERS);
  const [scanning, setScanning] = useState(false);
  const [reportFor, setReportFor] = useState<string | null>(null);
  const [confirmFor, setConfirmFor] = useState<string | null>(null);

  const top = offers.reduce<Offer | null>((best, o) => (o.ctcLpa !== null && (!best || (best.ctcLpa ?? 0) < o.ctcLpa) ? o : best), null);
  const risky = offers.reduce((n, o) => n + o.clauses.filter((c) => c.severity !== 'low').length, 0);
  const accepted = offers.find((o) => o.acceptedAt);

  const accept = (id: string) => {
    const at = new Date().toISOString();
    setOffers((all) => all.map((o) => ({ ...o, acceptedAt: o.id === id ? at : undefined })));
    setConfirmFor(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Offer Protection"
        title="Offer Shield"
        sub="Check an offer letter for bonds, clawbacks and other risky clauses before you sign. The scan runs in your browser; the letter is never uploaded."
        actions={<Btn variant="primary" onClick={() => setScanning(true)}><FileText className="size-4" /> Scan New Offer Letter</Btn>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><ShieldCheck className="size-7" /></span>
          <div><p className="text-heading-5 font-semibold text-secondary">{offers.length} Offer{offers.length === 1 ? '' : 's'}</p><p className="text-tagline-3 text-secondary/60">{accepted ? `Accepted: ${accepted.company}` : 'Scanned so far'}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-700"><IndianRupee className="size-7" /></span>
          <div><p className="text-heading-5 font-semibold text-secondary">{top ? top.totalCtc : '-'}</p><p className="text-tagline-3 text-secondary/60">{top ? `Top CTC · ${top.company}` : 'Top CTC'}</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700"><ShieldAlert className="size-7" /></span>
          <div><p className="text-heading-5 font-semibold text-secondary">{risky} Clause{risky === 1 ? '' : 's'}</p><p className="text-tagline-3 text-secondary/60">Need a closer look</p></div>
        </Card>
      </div>

      {offers.length === 0 && <Card className="py-12 text-center"><p className="text-tagline-1 text-secondary font-medium">No offers yet</p><p className="mt-1">Scan your first offer letter to see its clauses and fairness score.</p></Card>}

      <div className="space-y-4">
        {offers.map((o) => {
          const st = offerStatus(o);
          const score = fairnessScore(o.clauses);
          const highs = o.clauses.filter((c) => c.severity === 'high');
          return (
            <Card key={o.id}>
              <div className="flex flex-col justify-between gap-4 border-b border-stroke-4 pb-4 md:flex-row md:items-center">
                <div className="flex items-center gap-3.5">
                  <Avatar name={o.company} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-semibold text-secondary">{o.company}</p>
                      <Pill tone={st.tone}>{st.label}</Pill>
                      {o.sample && <Pill tone="gray">Sample</Pill>}
                      {o.acceptedAt && <Pill tone="green"><Check className="size-3" /> Accepted {new Date(o.acceptedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Pill>}
                    </div>
                    <p className="text-tagline-3 text-secondary/70">{o.role || 'Role not given'} • <span className="font-semibold text-primary-700">{o.respondBy}</span></p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-left md:text-right">
                  <div><p className="text-heading-5 font-bold text-emerald-600">{o.totalCtc}</p><p className="text-tagline-3 text-secondary/60">Total Cost to Company</p></div>
                  {!o.sample && <button aria-label={`Remove ${o.company} offer`} onClick={() => setOffers((all) => all.filter((x) => x.id !== o.id))} className="text-secondary/40 mt-1 cursor-pointer hover:text-[#b3361a]"><Trash2 className="size-4" /></button>}
                </div>
              </div>

              <div className="grid gap-4 py-4 sm:grid-cols-4">
                <div><p className="text-tagline-3 text-secondary/60">Base Salary</p><p className="font-semibold text-secondary">{o.base}</p></div>
                <div><p className="text-tagline-3 text-secondary/60">Stock Grant (ESOP/RSU)</p><p className="font-semibold text-secondary">{o.stocks}</p></div>
                <div><p className="text-tagline-3 text-secondary/60">Joining Bonus</p><p className="font-semibold text-secondary">{o.bonus}</p></div>
                <div><p className="text-tagline-3 text-secondary/60">Bond & Restrictions</p><p className={cx('font-semibold', highs.length ? 'text-blue-700' : 'text-emerald-700')}>{o.bond}</p></div>
              </div>

              {reportFor === o.id && (
                <div className="mb-4 space-y-3 rounded-2xl bg-background-2 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-tagline-1 text-secondary font-medium">Legal clause report</p>
                    <Btn variant="ghost" size="sm" onClick={() => downloadText(`${o.company.toLowerCase().replace(/\W+/g, '-')}-clause-report.txt`, reportText(o))}><Download className="size-4" /> Download</Btn>
                  </div>
                  {o.clauses.length === 0 ? <p className="text-tagline-2">No risky clauses found. Still read the full letter before you sign.</p> : (
                    <ul className="space-y-3">{o.clauses.map((c: Clause) => (
                      <li key={c.kind} className="rounded-xl bg-white p-3.5">
                        <div className="flex items-center gap-2"><Pill tone={SEV_TONE[c.severity]}>{c.severity} risk</Pill><span className="text-tagline-2 text-secondary font-medium">{c.kind}</span></div>
                        <p className="text-tagline-3 mt-2 border-l-2 border-stroke-3 pl-3 italic">“{c.excerpt}”</p>
                        <p className="text-tagline-3 mt-2"><span className="text-secondary font-medium">What to do: </span>{c.advice}</p>
                      </li>
                    ))}</ul>
                  )}
                  <p className="text-[11px]">An automated checklist, not legal advice.</p>
                </div>
              )}

              {confirmFor === o.id && (
                <div role="alert" className="mb-4 space-y-3 rounded-2xl border border-primary-200 bg-primary-50 p-4">
                  <p className="text-tagline-2 text-secondary">Mark the {o.company} offer as accepted? This records it in Syllabus; you still need to sign and return the company&apos;s acceptance form.</p>
                  {accepted && accepted.id !== o.id && <p className="text-tagline-3">This replaces your acceptance of {accepted.company}.</p>}
                  {highs.length > 0 && <p className="text-tagline-3 font-medium !text-[#b3361a]">This letter has {highs.length} high-risk clause{highs.length === 1 ? '' : 's'} ({highs.map((c) => c.kind.toLowerCase()).join(', ')}). Read the clause report first.</p>}
                  <div className="flex gap-2"><Btn size="sm" onClick={() => accept(o.id)}><Check className="size-4" /> Yes, mark accepted</Btn><Btn variant="ghost" size="sm" onClick={() => setConfirmFor(null)}>Cancel</Btn></div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stroke-4 pt-3">
                <div className="flex items-center gap-2"><span className="text-tagline-3 font-semibold text-secondary">Fairness Score:</span><span className="font-bold text-primary-700">{score}/100</span></div>
                <div className="flex gap-2">
                  <Btn variant="outline" size="sm" onClick={() => setReportFor(reportFor === o.id ? null : o.id)}>{reportFor === o.id ? 'Hide Clause Report' : 'Legal Clause Report'}</Btn>
                  {o.acceptedAt
                    ? <Btn variant="ghost" size="sm" onClick={() => setOffers((all) => all.map((x) => (x.id === o.id ? { ...x, acceptedAt: undefined } : x)))}>Undo acceptance</Btn>
                    : <Btn variant="primary" size="sm" onClick={() => setConfirmFor(o.id)}>Accept Offer</Btn>}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {scanning && <ScanOfferModal onClose={() => setScanning(false)} onScanned={(o) => { setOffers((all) => [o, ...all]); setScanning(false); setReportFor(o.id); }} />}
    </div>
  );
}

function ScanOfferModal({ onClose, onScanned }: { onClose: () => void; onScanned: (o: Offer) => void }) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [text, setText] = useState('');
  const [err, setErr] = useState('');

  const readFile = async (file: File | undefined) => {
    if (!file) {return;}
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
      setErr('PDFs cannot be read here yet. Open the PDF, select all the text (Ctrl+A), copy it and paste it below.');
      return;
    }
    if (file.size > 500_000) {return setErr('That file is too large for an offer letter. Paste the text instead.');}
    setErr('');
    setText(await file.text());
  };

  const scan = () => {
    if (!company.trim()) {return setErr('Add the company name.');}
    if (text.trim().length < 80) {return setErr('Paste the full offer letter text (at least a few sentences).');}
    const result = scanOfferText(text);
    if (result.ctcLpa === null && result.clauses.length === 0) {
      return setErr('No pay figures or contract clauses were found. Check that you pasted the offer letter itself.');
    }
    onScanned({ ...result, id: uid(), company: company.trim(), role: role.trim() });
  };

  return (
    <Modal title="Scan an offer letter" onClose={onClose} wide>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company"><input value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} placeholder="Infosys" autoFocus /></Field>
          <Field label="Role (optional)"><input value={role} onChange={(e) => setRole(e.target.value)} className={inputCls} placeholder="Systems Engineer" /></Field>
        </div>
        <Field label="Offer letter text" hint="Paste the whole letter, or load a .txt file. Nothing leaves your browser.">
          <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} className={inputCls} placeholder="Dear candidate, we are pleased to offer you..." />
        </Field>
        <label className="text-tagline-3 inline-flex cursor-pointer items-center gap-2 font-medium text-primary-600 hover:underline">
          <FileText className="size-4" /> Load from a file
          <input type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" className="sr-only" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {err && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{err}</p>}
        <div className="flex justify-end gap-2">
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn onClick={scan}><ShieldCheck className="size-4" /> Scan letter</Btn>
        </div>
      </div>
    </Modal>
  );
}

/* ───────────────────────── Interview Schedule ───────────────────────── */

type Iv = { id: string; company: string; role: string; type: string; start: number; minutes: number; interviewer: string; link?: string };
type DeviceResult = { passed: boolean; at: string };

const MIN = 60_000;
const OPENS_BEFORE = 15 * MIN;

/** Sample rounds placed relative to today so the page always shows upcoming interviews. */
function sampleInterviews(dayStart: number): Iv[] {
  const day = new Date(dayStart);
  const ahead = ((5 - day.getDay() + 7) % 7) || 7; // next Friday
  return [
    { id: 'i1', company: 'Google India', role: 'Associate Software Engineer', type: 'Technical Problem Solving (Proctored)', start: dayStart + 86_400_000 + 10 * 60 * MIN, minutes: 60, interviewer: 'Sundar R. (Staff Software Engineer)' },
    { id: 'i2', company: 'Atlassian', role: 'Frontend Engineer', type: 'System Design & React Architecture', start: dayStart + Math.max(ahead, 2) * 86_400_000 + (15 * 60 + 30) * MIN, minutes: 60, interviewer: 'Priya Verma (Principal Architect)' },
  ];
}

const fmtWhen = (t: number) => new Date(t).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
function fmtIn(ms: number) {
  const m = Math.round(ms / MIN);
  if (m < 60) {return `${m} min`;}
  const h = Math.floor(m / 60);
  if (h < 48) {return `${h}h ${m % 60}m`;}
  return `${Math.round(h / 24)} days`;
}
function fmtAgo(iso: string, now: number) {
  const m = Math.round((now - new Date(iso).getTime()) / MIN);
  if (m < 1) {return 'just now';}
  if (m < 60) {return `${m} min ago`;}
  if (m < 1440) {return `${Math.round(m / 60)}h ago`;}
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function Interviews() {
  const [now, setNow] = useState<number | null>(null);
  const [dayStart, setDayStart] = useState<number | null>(null);
  const [device, setDevice] = useStored<DeviceResult | null>('syllabus-device-check', null);
  const [mockAvg, setMockAvg] = useState<{ avg: number; n: number } | null>(null);
  const [checking, setChecking] = useState(false);
  const [proctoredOpen, setProctoredOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [lobby, setLobby] = useState<Iv | null>(null);

  useEffect(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    setDayStart(d.getTime());
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    try {
      const hist = JSON.parse(localStorage.getItem('syllabus-interview-history') ?? '[]') as { score: number }[];
      if (hist.length) {setMockAvg({ avg: hist.reduce((s, h) => s + h.score, 0) / hist.length, n: hist.length });}
    } catch { /* storage unavailable */ }
    return () => clearInterval(t);
  }, []);

  const upcoming = useMemo(() => (dayStart === null ? [] : sampleInterviews(dayStart)), [dayStart]);
  const live = now === null ? upcoming : upcoming.filter((u) => u.start + u.minutes * MIN > now);
  const saveResult = useCallback((passed: boolean) => setDevice({ passed, at: new Date().toISOString() }), [setDevice]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Proctored Simulation"
        title="Interviews"
        sub="Check your camera and microphone, practise with the mock simulator, and join live campus rounds from here."
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn variant="outline" onClick={() => setChecking(true)}><Camera className="size-4" /> Test Audio &amp; Camera</Btn>
            <Btn variant="outline" onClick={() => setProctoredOpen(true)}><ShieldCheck className="size-4" /> Start Proctored Session</Btn>
            <Btn variant="primary" onClick={() => setVideoOpen(true)}><Video className="size-4" /> Start Video Call</Btn>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-700"><Video className="size-7" /></span>
          <div><p className="text-heading-5 font-semibold text-secondary">{live.length} Scheduled</p><p className="text-tagline-3 text-secondary/60">Live Company Rounds</p></div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><Award className="size-7" /></span>
          <div>
            <p className="text-heading-5 font-semibold text-secondary">{mockAvg ? `${Math.round(mockAvg.avg)} Avg` : 'No mocks yet'}</p>
            <p className="text-tagline-3 text-secondary/60">{mockAvg ? `Mock score over ${mockAvg.n} interview${mockAvg.n === 1 ? '' : 's'}` : <a href="/dashboard/student/mock-interview" className="text-primary-600 hover:underline">Take your first mock</a>}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className={cx('flex size-14 items-center justify-center rounded-2xl', device?.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700')}><ShieldCheck className="size-7" /></span>
          <div>
            <p className="text-heading-5 font-semibold text-secondary">{device ? (device.passed ? 'Ready' : 'Needs fixing') : 'Not checked'}</p>
            <p className="text-tagline-3 text-secondary/60">{device && now ? `Device check ${fmtAgo(device.at, now)}` : 'Run the device check'}</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Scheduled Proctored Interviews" sub="The room opens 15 minutes before the start time. Run the system check before you join." />
        <div className="space-y-4">
          {now !== null && live.length === 0 && <p className="py-6 text-center">No upcoming interviews.</p>}
          {live.map((u) => {
            const isOpen = now !== null && now >= u.start - OPENS_BEFORE;
            return (
              <div key={u.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-stroke-4 p-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <Avatar name={u.company} />
                  <div>
                    <div className="flex items-center gap-2"><p className="text-lg font-semibold text-secondary">{u.company}</p><Pill tone={isOpen ? 'green' : 'violet'}>{isOpen ? 'Room open' : 'Live round'}</Pill></div>
                    <p className="font-medium text-secondary">{u.role} · <span className="text-secondary/60">{u.type}</span></p>
                    <p className="mt-1 flex items-center gap-1.5 text-tagline-3 font-semibold text-primary-700"><Clock className="size-4" /> {fmtWhen(u.start)}{now !== null && !isOpen && <span className="font-normal text-secondary/60"> · in {fmtIn(u.start - now)}</span>}</p>
                    <p className="mt-0.5 text-tagline-3 text-secondary/60">Interviewer: {u.interviewer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end lg:self-center">
                  <Btn variant="outline" size="sm" onClick={() => setChecking(true)}>System Check</Btn>
                  <Btn variant="primary" size="sm" onClick={() => setLobby(u)}><Video className="size-4" /> Join Interview Room</Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {checking && (
        <Modal title="Audio, camera and connection check" onClose={() => setChecking(false)} wide>
          <DeviceCheck onResult={saveResult} />
          <div className="mt-5 flex justify-end"><Btn onClick={() => setChecking(false)}>Done</Btn></div>
        </Modal>
      )}

      {proctoredOpen && (
        <Modal title="Secured Proctored Interview Room" onClose={() => setProctoredOpen(false)} wide>
          <ProctoredInterviewRoom onClose={() => setProctoredOpen(false)} />
        </Modal>
      )}

      {videoOpen && (
        <Modal title="Live Video Interview Call (WebRTC)" onClose={() => setVideoOpen(false)} wide>
          <VideoCallRoom defaultName="Student Candidate" role="student" onClose={() => setVideoOpen(false)} />
        </Modal>
      )}

      {lobby && now !== null && (
        <Modal title={`${lobby.company} · ${lobby.type}`} onClose={() => setLobby(null)} wide>
          <DeviceCheck onResult={saveResult} />
          <div className="mt-5 rounded-2xl bg-background-2 p-4">
            {now < lobby.start - OPENS_BEFORE ? (
              <p className="text-tagline-2 text-secondary">The room opens at {new Date(lobby.start - OPENS_BEFORE).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} on {new Date(lobby.start).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}, in {fmtIn(lobby.start - OPENS_BEFORE - now)}. Come back then; your checks above are saved.</p>
            ) : lobby.link ? (
              <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-tagline-2 text-secondary">The room is open.</p><Btn href={lobby.link}><Video className="size-4" /> Enter room</Btn></div>
            ) : (
              <p className="text-tagline-2 text-secondary">The room is open, but the recruiter has not shared the meeting link yet. It will appear here as soon as they do.</p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

type CheckState = 'pending' | 'ok' | 'fail';

/** Real browser check: asks for camera and microphone, shows a preview and a live mic level, then stops the devices on close. */
function DeviceCheck({ onResult }: { onResult: (passed: boolean) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [cam, setCam] = useState<CheckState>('pending');
  const [mic, setMic] = useState<CheckState>('pending');
  const [level, setLevel] = useState(0);
  const [heard, setHeard] = useState(false);
  const [env, setEnv] = useState({ secure: true, webrtc: true, online: true });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let cancelled = false;
    const e = { secure: window.isSecureContext, webrtc: typeof RTCPeerConnection !== 'undefined', online: navigator.onLine };
    setEnv(e);
    setError(''); setCam('pending'); setMic('pending'); setHeard(false);

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('This browser cannot use a camera here. Use a recent Chrome, Edge or Firefox over https.');
        setCam('fail'); setMic('fail'); onResult(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        const camOk = stream.getVideoTracks().some((t) => t.readyState === 'live');
        const micOk = stream.getAudioTracks().some((t) => t.readyState === 'live');
        setCam(camOk ? 'ok' : 'fail'); setMic(micOk ? 'ok' : 'fail');
        if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play().catch(() => undefined); }
        onResult(camOk && micOk && e.webrtc && e.online);

        ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const buf = new Uint8Array(analyser.fftSize);
        const tick = () => {
          analyser.getByteTimeDomainData(buf);
          let peak = 0;
          for (const v of buf) {peak = Math.max(peak, Math.abs(v - 128));}
          const pct = Math.min(100, Math.round((peak / 128) * 200));
          setLevel(pct);
          if (pct > 12) {setHeard(true);}
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (err) {
        if (cancelled) {return;}
        const name = err instanceof DOMException ? err.name : '';
        setError(name === 'NotAllowedError' ? 'Camera or microphone access was blocked. Allow it from the icon in the address bar, then try again.'
          : name === 'NotFoundError' ? 'No camera or microphone was found. Plug one in, then try again.'
            : name === 'NotReadableError' ? 'Your camera or microphone is in use by another app. Close it, then try again.'
              : 'Could not start your camera and microphone.');
        setCam('fail'); setMic('fail'); onResult(false);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close().catch(() => undefined);
    };
  }, [attempt, onResult]);

  const rows: { icon: typeof Camera; label: string; state: CheckState; note?: string }[] = [
    { icon: Camera, label: 'Camera', state: cam },
    { icon: Mic, label: 'Microphone', state: mic, note: mic === 'ok' ? (heard ? 'We can hear you' : 'Say something to test the level') : undefined },
    { icon: Video, label: 'Video calls (WebRTC)', state: env.webrtc ? 'ok' : 'fail' },
    { icon: Wifi, label: 'Internet connection', state: env.online ? 'ok' : 'fail' },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_260px]">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#14101f]">
        <video ref={videoRef} muted playsInline className={cx('size-full -scale-x-100 object-cover', cam !== 'ok' && 'hidden')} />
        {cam !== 'ok' && <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-tagline-2 !text-white/80">{cam === 'pending' ? 'Waiting for camera permission...' : 'No camera preview'}</div>}
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-2.5">
            {r.state === 'ok' ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#3f8a00]" /> : r.state === 'fail' ? <XCircle className="mt-0.5 size-4 shrink-0 text-[#b3361a]" /> : <Clock className="text-secondary/40 mt-0.5 size-4 shrink-0" />}
            <div className="leading-tight"><p className="text-tagline-2 text-secondary font-medium">{r.label}</p>{r.note && <p className="text-[11px]">{r.note}</p>}</div>
          </div>
        ))}
        {mic === 'ok' && <div aria-label="Microphone level" className="bg-background-4 h-2 overflow-hidden rounded-full"><div className="h-full rounded-full bg-[#7bc31a] transition-[width] duration-75" style={{ width: `${level}%` }} /></div>}
        {!env.secure && <p className="text-[11px] !text-[#b3361a]">This page is not on a secure (https) connection, so the browser may block the camera.</p>}
        {error && <p role="alert" className="text-tagline-3 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{error}</p>}
        {error && <Btn variant="ghost" size="sm" onClick={() => setAttempt((a) => a + 1)}><RotateCcw className="size-4" /> Try again</Btn>}
      </div>
    </div>
  );
}
