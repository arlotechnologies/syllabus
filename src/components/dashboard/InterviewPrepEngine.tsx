'use client';
import { Bookmark, BookmarkCheck, CalendarClock, Check, RotateCcw, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSynced } from '@/lib/sync';
import { useQuestionBank } from './questionBank';
import { Btn, Card, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/** Interview preparation engine: browse by subject, spaced-repetition practice, saved questions and a daily plan. */
type Srs = Record<string, { box: number; due: string; seen: number; first?: string }>;
type Plan = { perDay: number; target: string };
const DAY = 86_400_000;
const INTERVALS = [0, 1, 3, 7, 14, 30]; // days until the next review, by box
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (n: number) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);
type Item = { id: string; subject: string; q: string; a: string; tag?: string };
type View = 'practice' | 'browse' | 'saved' | 'plan';

export function InterviewPrep() {
  const { bank } = useQuestionBank();
  const [srs, setSrs] = useSynced<Srs>('syllabus-prep-srs', {});
  const [saved, setSaved] = useSynced<string[]>('syllabus-bank-saved', []);
  const [, setSolved] = useSynced<string[]>('syllabus-bank-solved', []);
  const [plan, setPlan] = useSynced<Plan>('syllabus-prep-plan', { perDay: 5, target: '' });
  const [view, setView] = useState<View>('practice');
  const [subject, setSubject] = useState('All');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  const all: Item[] = useMemo(() => Object.entries(bank).flatMap(([s, list]) => list.map((x) => ({ id: s + x.q, subject: s, q: x.q, a: x.a, tag: x.tag }))), [bank]);
  const subjects = ['All', ...Object.keys(bank)];
  const inSubject = (x: Item) => subject === 'All' || x.subject === subject;
  const t = today();
  const due = all.filter((x) => inSubject(x) && srs[x.id] && srs[x.id].due <= t);
  const fresh = all.filter((x) => inSubject(x) && !srs[x.id]);
  const introducedToday = Object.values(srs).filter((e) => e.first === t).length;
  const queue = [...due, ...fresh.slice(0, Math.max(0, plan.perDay - introducedToday))];
  const current = queue[0];
  const mastered = all.filter((x) => (srs[x.id]?.box ?? 0) >= 3).length;
  const learned = Object.keys(srs).length;
  const unseen = all.filter((x) => !srs[x.id]).length;
  const daysLeft = plan.target ? Math.max(1, Math.ceil((new Date(plan.target).getTime() - Date.now()) / DAY)) : 0;
  const needed = daysLeft ? Math.ceil(unseen / daysLeft) : 0;

  const rate = (id: string, gotIt: boolean) => {
    setSrs((s) => {
      const box = gotIt ? Math.min(5, (s[id]?.box ?? 0) + 1) : 0;
      return { ...s, [id]: { box, due: addDays(INTERVALS[box]), seen: (s[id]?.seen ?? 0) + 1, first: s[id]?.first ?? today() } };
    });
    if (gotIt) { setSolved((p) => (p.includes(id) ? p : [...p, id])); }
    setShown(false);
  };
  const toggleSaved = (id: string) => setSaved((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const list = (view === 'saved' ? all.filter((x) => saved.includes(x.id)) : all.filter(inSubject)).filter((x) => x.q.toLowerCase().includes(query.toLowerCase()));

  const Row = ({ x }: { x: Item }) => (
    <Card pad={false} className="p-4">
      <div className="flex items-start gap-3">
        <button onClick={() => setOpen(open === x.id ? null : x.id)} className="flex-1 cursor-pointer text-left">
          <p className="text-tagline-2 text-secondary font-medium">{x.q}{x.tag && <Pill tone="cyan" className="ml-2">{x.tag}</Pill>}</p>
          <p className="text-tagline-3 mt-0.5">{x.subject}{srs[x.id] ? ` · level ${srs[x.id].box}/5` : ''}</p>
        </button>
        <button aria-label={saved.includes(x.id) ? 'Unsave question' : 'Save question'} onClick={() => toggleSaved(x.id)} className="text-primary-500 cursor-pointer">{saved.includes(x.id) ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}</button>
      </div>
      {open === x.id && <p className="text-tagline-2 bg-background-2 mt-3 rounded-2xl p-3.5 !text-secondary">{x.a}</p>}
    </Card>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Interview prep" sub="Practise with spaced repetition so answers stick: questions you miss come back sooner." actions={<Pill tone="violet" className="!px-4 !py-2">{mastered}/{all.length} mastered</Pill>} />
      <Progress value={all.length ? (mastered / all.length) * 100 : 0} />
      <div className="flex flex-wrap items-center gap-3">
        <Tabs<View> value={view} onChange={(v) => { setView(v); setShown(false); }} tabs={[{ id: 'practice', label: `Practice${due.length ? ` (${due.length} due)` : ''}` }, { id: 'browse', label: 'Browse' }, { id: 'saved', label: `Saved (${saved.length})` }, { id: 'plan', label: 'Plan' }]} />
        {view !== 'plan' && view !== 'saved' && (
          <select aria-label="Subject" value={subject} onChange={(e) => { setSubject(e.target.value); setShown(false); }} className="text-tagline-2 rounded-full border border-stroke-3 bg-white px-4 py-2">{subjects.map((s) => <option key={s}>{s}</option>)}</select>
        )}
      </div>

      {view === 'practice' && (
        current ? (
          <Card>
            <div className="flex items-center justify-between"><Pill tone={srs[current.id] ? 'amber' : 'green'}>{srs[current.id] ? 'Review' : 'New'}</Pill><span className="text-tagline-3">{queue.length} left today · {current.subject}</span></div>
            <h3 className="!text-tagline-1 mt-4 !font-medium">{current.q}</h3>
            <p className="text-tagline-3 mt-1">Answer it out loud first, then check.</p>
            {!shown ? <Btn className="mt-5" onClick={() => setShown(true)}>Show answer</Btn> : (
              <div className="mt-4 space-y-4">
                <p className="text-tagline-2 bg-background-2 rounded-2xl p-4 !text-secondary">{current.a}</p>
                <div className="flex flex-wrap gap-2">
                  <Btn onClick={() => rate(current.id, true)}><Check className="size-4" /> I knew it</Btn>
                  <Btn variant="ghost" onClick={() => rate(current.id, false)}><X className="size-4" /> Missed it</Btn>
                </div>
              </div>
            )}
          </Card>
        ) : (
          <Card><div className="space-y-2 py-8 text-center"><p className="text-tagline-1 text-secondary font-medium">{all.length ? "You're done for today." : 'No questions yet.'}</p><p className="text-tagline-2">{learned ? 'Come back tomorrow for reviews, or raise your daily target in Plan.' : 'Questions your admin adds appear here.'}</p></div></Card>
        )
      )}

      {(view === 'browse' || view === 'saved') && (
        <div className="space-y-3">
          <label className="relative block"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions" className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
          {list.length === 0 && <p className="text-tagline-2 py-8 text-center">{view === 'saved' ? 'Save a question with the bookmark to find it here.' : 'No questions match.'}</p>}
          {list.map((x) => <Row key={x.id} x={x} />)}
        </div>
      )}

      {view === 'plan' && (
        <Card>
          <div className="flex items-center gap-2"><CalendarClock className="text-primary-500 size-5" /><h3 className="!text-tagline-1 !font-medium">Your daily plan</h3></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-tagline-3 block">New questions per day
              <input type="number" min={1} max={50} value={plan.perDay} onChange={(e) => setPlan((p) => ({ ...p, perDay: Math.min(50, Math.max(1, Number(e.target.value) || 1)) }))} className="text-tagline-2 mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3 py-2" /></label>
            <label className="text-tagline-3 block">Interview or placement date (optional)
              <input type="date" min={today()} value={plan.target} onChange={(e) => setPlan((p) => ({ ...p, target: e.target.value }))} className="text-tagline-2 mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3 py-2" /></label>
          </div>
          <ul className="text-tagline-2 mt-5 space-y-2">
            <li>{learned} questions started, {mastered} mastered, {unseen} not seen yet.</li>
            <li>{due.length} reviews due today.</li>
            {daysLeft > 0 && <li className={cx(needed > plan.perDay && 'text-red-600')}>{daysLeft} days left: you need about {needed} new questions a day{needed > plan.perDay ? `, more than your ${plan.perDay} target` : ', and your target covers it'}.</li>}
          </ul>
          <Btn variant="ghost" className="mt-5" onClick={() => { if (window.confirm('Reset your spaced-repetition progress?')) { setSrs({}); } }}><RotateCcw className="size-4" /> Reset progress</Btn>
        </Card>
      )}
    </div>
  );
}
