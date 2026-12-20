'use client';
import { ArrowLeft, Award, BookOpen, Check, Clock, ExternalLink, GraduationCap, Layers, Lightbulb, Play, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Signature } from '@/components/ui/signature';
import { useSession } from '@/lib/auth';
import { useSynced } from '@/lib/sync';
import { Ring } from './charts';
import { COURSES, COURSE_CATEGORIES, type Course, type Level } from './courseData';
import { InstitutionCourses, PlaylistFinder } from './LearningHub';
import { Btn, Card, CardHeader, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/* Progress is stored per course as the list of completed unit indexes, saved to the database and synced. */
type Store = Record<string, number[]>;
const KEY = 'syllabus-courses-v2';
const NO_PROGRESS: Store = {};
function useProgress() {
  const [p, update] = useSynced<Store>(KEY, NO_PROGRESS);
  return [p, update as (fn: (x: Store) => Store) => void] as const;
}

const levelTone = { Beginner: 'green', Intermediate: 'cyan', Advanced: 'red' } as const;
const pctOf = (c: Course, p: Store) => Math.round(((p[c.id]?.length ?? 0) / c.units.length) * 100);
const hoursOf = (c: Course) => Math.round((c.units.reduce((a, u) => a + u.mins, 0) / 60) * 10) / 10;

function Cover({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={cx('size-full object-cover', className)} />;
}

export function CoursesCatalog() {
  const [progress, update] = useProgress();
  const [cat, setCat] = useState('All');
  const [level, setLevel] = useState<'All' | Level>('All');
  const [q, setQ] = useState('');
  const [view, setView] = useState<'all' | 'progress' | 'done'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => COURSES.filter((c) => {
    const pct = pctOf(c, progress);
    if (view === 'progress' && !(pct > 0 && pct < 100)) {return false;}
    if (view === 'done' && pct < 100) {return false;}
    if (cat !== 'All' && c.category !== cat) {return false;}
    if (level !== 'All' && c.level !== level) {return false;}
    return `${c.title} ${c.summary}`.toLowerCase().includes(q.toLowerCase());
  }), [cat, level, q, view, progress]);

  const continueList = COURSES.filter((c) => { const p = pctOf(c, progress); return p > 0 && p < 100; });
  const doneCount = COURSES.filter((c) => pctOf(c, progress) === 100).length;
  const course = COURSES.find((c) => c.id === openId);
  if (course) {
    return <CourseDetail course={course} done={progress[course.id] ?? []} onBack={() => setOpenId(null)}
      onPass={(i) => update((p) => { const cur = p[course.id] ?? []; return cur.includes(i) ? p : { ...p, [course.id]: [...cur, i] }; })}
      onReset={() => update((p) => ({ ...p, [course.id]: [] }))} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader badge="Free lessons, real sources" title="Courses" sub="Each unit links to a free lesson from the original publisher, with short notes and a check question. Pass the check to complete the unit."
        actions={<><Pill tone="violet" className="!px-4 !py-2"><BookOpen className="size-3.5" /> {continueList.length} in progress</Pill><Pill tone="green" className="!px-4 !py-2"><Award className="size-3.5" /> {doneCount} completed</Pill></>} />
      <PageHeader badge="Powered by GeeksforGeeks & official docs" title="Courses" sub="Every course card links directly to GeeksforGeeks for guided learning, plus in-app unit notes, check quizzes, and completion certificates."
        actions={<>
          <a href="https://www.geeksforgeeks.org/courses" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#2f8d46] px-4 py-2 text-xs font-medium text-white shadow-1 transition-colors hover:bg-[#257338]"><ExternalLink className="size-3.5" /> Explore GfG Courses</a>
          <Pill tone="violet" className="!px-4 !py-2"><BookOpen className="size-3.5" /> {continueList.length} in progress</Pill>
          <Pill tone="green" className="!px-4 !py-2"><Award className="size-3.5" /> {doneCount} completed</Pill>
        </>} />

      <Card pad={false} className="flex flex-wrap items-center justify-between gap-3 border-[#2f8d46]/25 bg-gradient-to-r from-[#f1fbf4] via-white to-[#f6f7fe] p-4 md:px-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#2f8d46] text-xs font-bold tracking-tight text-white">GfG</span>
          <div>
            <p className="text-tagline-2 text-secondary font-medium">Direct GeeksforGeeks Learning Tracks</p>
            <p className="text-tagline-3 text-secondary/70">Jump straight to verified GeeksforGeeks tutorials or pick a course card below.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'DSA Roadmap', href: 'https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/' },
            { label: 'Python', href: 'https://www.geeksforgeeks.org/python/python-programming-language-tutorial/' },
            { label: 'Java', href: 'https://www.geeksforgeeks.org/java/java/' },
            { label: 'Web Dev', href: 'https://www.geeksforgeeks.org/web-tech/web-development/' },
            { label: 'System Design', href: 'https://www.geeksforgeeks.org/system-design/system-design-tutorial/' },
            { label: 'Machine Learning', href: 'https://www.geeksforgeeks.org/machine-learning/machine-learning/' },
          ].map((track) => (
            <a key={track.label} href={track.href} target="_blank" rel="noopener noreferrer" className="text-tagline-3 inline-flex items-center gap-1 rounded-full border border-[#2f8d46]/25 bg-white px-3 py-1.5 font-medium text-[#1f6b36] transition-colors hover:bg-[#2f8d46] hover:text-white">
              {track.label} <ExternalLink className="size-3" />
            </a>
          ))}
        </div>
      </Card>

      {continueList.length > 0 && (
        <div>
          <p className="text-tagline-1 text-secondary mb-3 font-medium">Continue learning</p>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {continueList.map((c) => (
              <button key={c.id} onClick={() => setOpenId(c.id)} className="shadow-1 hover:shadow-2 flex cursor-pointer items-center gap-4 overflow-hidden rounded-3xl border border-stroke-4 bg-white p-3 text-left transition-all hover:-translate-y-0.5">
                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-2xl"><Cover src={c.cover} alt="" /></div>
                <div className="min-w-0 flex-1 leading-tight"><p className="text-tagline-2 text-secondary truncate font-medium">{c.title}</p><p className="text-tagline-3 mt-1">{progress[c.id]?.length}/{c.units.length} units</p><div className="mt-2"><Progress value={pctOf(c, progress)} /></div></div>
                <Play className="text-primary-600 size-5" />
              </button>
            ))}
          </div>
        </div>
      )}

      <Card pad={false} className="space-y-4 p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses" className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
          <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value as 'All' | Level)} className="text-tagline-3 text-secondary cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-2 outline-none focus:border-primary-400">
            <option value="All">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">{COURSE_CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} className={cx('text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium transition-colors', cat === c ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 text-secondary/70 hover:border-primary-400')}>{c}</button>)}</div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={view} onChange={setView} tabs={[{ id: 'all', label: `All courses (${COURSES.length})` }, { id: 'progress', label: 'In progress' }, { id: 'done', label: 'Completed' }]} />
        <p className="text-tagline-3">{list.length} course{list.length === 1 ? '' : 's'}</p>
      </div>

      {list.length === 0 ? (
        <Card className="py-14 text-center"><p className="text-tagline-1 text-secondary font-medium">No courses match</p><p className="mt-1">{view === 'all' ? 'Try a different category or search.' : 'Start a course and it will show up here.'}</p></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const pct = pctOf(c, progress);
            return (
              <div key={c.id} className="group shadow-1 hover:shadow-3 flex flex-col overflow-hidden rounded-3xl border border-stroke-4 bg-white transition-all hover:-translate-y-1">
                <div className="relative aspect-video overflow-hidden"><Cover src={c.cover} alt={`${c.title} cover`} className="transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] text-white backdrop-blur">{c.category}</span>
                  {pct === 100 && <span className="text-secondary absolute top-3 right-3 flex items-center gap-1 rounded-full bg-ns-green px-2.5 py-0.5 text-[11px] font-medium"><Check className="size-3" /> Completed</span>}
                  {pct === 100 ? (
                    <span className="text-secondary absolute top-3 right-3 flex items-center gap-1 rounded-full bg-ns-green px-2.5 py-0.5 text-[11px] font-medium"><Check className="size-3" /> Completed</span>
                  ) : (
                    <a href={c.gfgUrl} target="_blank" rel="noopener noreferrer" title="Open on GeeksforGeeks" className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-[#2f8d46]/90 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur transition-colors hover:bg-[#257338]">GfG <ExternalLink className="size-2.5" /></a>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="!text-tagline-1 !font-medium">{c.title}</h4>
                  <p className="text-tagline-3 mt-1.5 line-clamp-2">{c.summary}</p>
                  <div className="text-tagline-3 mt-3 flex flex-wrap items-center gap-2"><Pill tone={levelTone[c.level]}>{c.level}</Pill><span className="flex items-center gap-1"><Layers className="size-3.5" /> {c.units.length} units</span><span className="flex items-center gap-1"><Clock className="size-3.5" /> ~{hoursOf(c)}h</span></div>
                  <div className="mt-auto pt-5">
                    {pct > 0 && <div className="mb-3 flex items-center gap-3"><Progress value={pct} /><span className="text-tagline-3 text-secondary w-10 text-right font-medium">{pct}%</span></div>}
                    <Btn variant={pct === 100 ? 'ghost' : 'primary'} className="w-full" onClick={() => setOpenId(c.id)}>{pct === 100 ? 'Review course' : pct > 0 ? 'Continue' : 'Start course'}</Btn>
                    <div className="grid grid-cols-2 gap-2">
                      <Btn variant={pct === 100 ? 'ghost' : 'primary'} className="w-full" onClick={() => setOpenId(c.id)}>{pct === 100 ? 'Review' : pct > 0 ? 'Continue' : 'Start units'}</Btn>
                      <a href={c.gfgUrl} target="_blank" rel="noopener noreferrer" className="text-tagline-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#2f8d46]/30 bg-[#e9f7ee] px-3 py-2.5 font-medium text-[#1f6b36] transition-colors hover:bg-[#2f8d46] hover:text-white">Learn on GfG <ExternalLink className="size-3.5" /></a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CourseDetail({ course, done, onBack, onPass, onReset }: { course: Course; done: number[]; onBack: () => void; onPass: (i: number) => void; onReset: () => void }) {
  const firstOpen = Math.max(0, course.units.findIndex((_, i) => !done.includes(i)));
  const [sel, setSel] = useState(firstOpen);
  const [picked, setPicked] = useState<number | null>(null);
  const unit = course.units[sel];
  const { profile } = useSession();
  const studentName = profile?.fullName || 'Student';
  const [celebrate, setCelebrate] = useState(false);
  const pct = Math.round((done.length / course.units.length) * 100);
  const certId = `SYL-${course.id.toUpperCase()}-2026`;
  const already = done.includes(sel);

  useEffect(() => { setPicked(null); }, [sel]);
  const answer = (k: number) => {
    setPicked(k);
    if (k === unit.check.answer) {
      if (!already && done.length + 1 === course.units.length) {setCelebrate(true);}
      onPass(sel);
    }
  };
  const nextUnit = () => setSel((s) => Math.min(course.units.length - 1, s + 1));

  return (
    <div className="space-y-6">
      {celebrate && <Congrats name={studentName} course={course.title} certId={certId} onClose={() => setCelebrate(false)} onBack={onBack} />}
      <button onClick={onBack} className="text-tagline-2 text-secondary/70 hover:text-secondary flex cursor-pointer items-center gap-1.5"><ArrowLeft className="size-4" /> All courses</button>

      <div className="relative overflow-hidden rounded-[28px] text-white">
        <Cover src={course.cover} alt="" className="absolute inset-0" />
        <div className="from-secondary/90 via-secondary/70 to-secondary/30 absolute inset-0 bg-gradient-to-r" />
        <div className="relative flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">
          <div className="max-w-[560px] space-y-3">
            <div className="flex flex-wrap gap-2">{[course.category, course.level, `~${hoursOf(course)} hours`].map((t) => <span key={t} className="rounded-full bg-white/20 px-3 py-1 text-tagline-3 backdrop-blur">{t}</span>)}</div>
            <h1 className="!text-heading-5 md:!text-heading-4 !font-medium !text-white">{course.title}</h1>
            <p className="!text-white/75">{course.summary}</p>
            <a href={course.gfgUrl} target="_blank" rel="noopener noreferrer" className="text-tagline-3 inline-flex items-center gap-1.5 rounded-full bg-[#2f8d46] px-4 py-2 font-medium text-white transition-colors hover:bg-[#257338]"><ExternalLink className="size-3.5" /> Open full track on GeeksforGeeks</a>
          </div>
          <div className="flex items-center gap-4 rounded-3xl bg-white/12 p-4 backdrop-blur"><Ring value={pct} size={84} stroke={10} color="#c6f56f" label={`${pct}%`} sub="done" /><p className="text-tagline-3 !text-white">{done.length} of {course.units.length} units</p></div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <Card pad={false} className="p-3 xl:self-start">
          <CardHeader title="Units" action={done.length > 0 ? <Btn variant="ghost" onClick={() => { onReset(); setSel(0); }}>Reset</Btn> : undefined} />
          <ol className="space-y-1.5">
            {course.units.map((u, i) => {
              const on = done.includes(i);
              return (
                <li key={u.title}>
                  <button onClick={() => setSel(i)} className={cx('text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition-colors', sel === i ? 'bg-primary-500/10' : 'hover:bg-background-3')}>
                    <span className={cx('flex size-7 shrink-0 items-center justify-center rounded-full text-[11px]', on ? 'bg-[#7bc31a] text-white' : sel === i ? 'bg-primary-500 text-white' : 'bg-background-4 text-secondary/60')}>{on ? <Check className="size-4" /> : i + 1}</span>
                    <span className="min-w-0 flex-1 leading-tight"><span className={cx('block truncate', sel === i ? 'text-primary-700 font-medium' : 'text-secondary')}>{u.title}</span><span className="text-[11px]">{u.mins} min · {u.source}</span></span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-tagline-3">Unit {sel + 1} of {course.units.length} · {unit.mins} min · {unit.source}</p><h2 className="!text-heading-6 !font-medium mt-1">{unit.title}</h2></div>
              {already && <Pill tone="green"><Check className="size-3" /> Completed</Pill>}
            </div>
            <div className="from-primary-50 to-ns-cyan-light mt-5 rounded-2xl bg-gradient-to-br p-5">
              <p className="text-tagline-2 text-secondary mb-3 flex items-center gap-2 font-medium"><Lightbulb className="text-primary-600 size-4" /> Key ideas</p>
              <ul className="space-y-2">{unit.notes.map((n) => <li key={n} className="text-tagline-2 text-secondary flex gap-2.5"><span className="bg-primary-500 mt-2 size-1.5 shrink-0 rounded-full" />{n}</li>)}</ul>
            </div>
            <a href={unit.url} target="_blank" rel="noopener noreferrer" className="bg-secondary hover:bg-primary-500 text-tagline-2 mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium text-white transition-colors"><ExternalLink className="size-4" /> Open the free lesson ({unit.source})</a>
            <p className="text-tagline-3 mt-2">Opens the original publisher&apos;s page in a new tab. Read it, then come back for the check.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={unit.gfgUrl ?? course.gfgUrl} target="_blank" rel="noopener noreferrer" className="text-tagline-2 inline-flex items-center gap-2 rounded-full bg-[#2f8d46] px-5 py-2.5 font-medium text-white transition-colors hover:bg-[#257338]"><ExternalLink className="size-4" /> Learn on GeeksforGeeks</a>
              {unit.url !== (unit.gfgUrl ?? course.gfgUrl) && (
                <a href={unit.url} target="_blank" rel="noopener noreferrer" className="bg-secondary hover:bg-primary-500 text-tagline-2 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium text-white transition-colors"><ExternalLink className="size-4" /> Reference ({unit.source})</a>
              )}
            </div>
            <p className="text-tagline-3 mt-2">Opens the GeeksforGeeks lesson or official reference in a new tab. Read it, then come back for the check.</p>
          </Card>

          <Card>
            <CardHeader title="Check your understanding" sub={already ? 'You already passed this check. You can try it again for practice.' : 'Answer correctly to complete this unit.'} />
            <p className="text-tagline-1 text-secondary mb-4 font-medium">{unit.check.q}</p>
            <ul className="space-y-2.5">
              {unit.check.options.map((o, k) => {
                const isAns = k === unit.check.answer;
                const state = picked === null ? 'idle' : k === picked ? (isAns ? 'right' : 'wrong') : 'idle';
                return (
                  <li key={o}>
                    <button onClick={() => answer(k)} className={cx('text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all',
                      state === 'idle' && 'border-stroke-3 hover:border-primary-400 hover:bg-primary-50', state === 'right' && 'border-transparent bg-ns-green-light', state === 'wrong' && 'border-transparent bg-[#ffe4dc]')}>
                      <span className="bg-background-4 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px]">{state === 'right' ? <Check className="size-3.5" /> : state === 'wrong' ? <X className="size-3.5" /> : String.fromCharCode(65 + k)}</span>
                      <span className="text-secondary">{o}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {picked !== null && (
              <div className={cx('mt-4 rounded-2xl p-4', picked === unit.check.answer ? 'bg-ns-green-light' : 'bg-[#ffe4dc]')}>
                <p className="text-tagline-2 !text-secondary font-medium">{picked === unit.check.answer ? 'Correct. Unit completed.' : 'Not quite. Review the lesson and try again.'}</p>
                <p className="text-tagline-2 mt-1 !text-secondary">{unit.check.why}</p>
                {picked === unit.check.answer && sel < course.units.length - 1 && <Btn className="mt-3" onClick={nextUnit}>Next unit <Play className="size-4" /></Btn>}
              </div>
            )}
          </Card>

          {pct === 100 ? (
            <Card className="from-primary-50 to-ns-cyan-light bg-gradient-to-br !border-primary-200">
              <div className="flex items-center gap-3"><span className="bg-primary-500 flex size-11 items-center justify-center rounded-2xl text-white"><GraduationCap className="size-6" /></span><div><p className="text-tagline-1 text-secondary font-medium">Course complete: certificate unlocked</p><p className="text-tagline-3">You passed every check in {course.title}.</p></div></div>
              <div className="mt-4 rounded-2xl border border-dashed border-primary-300 bg-white p-5 text-center"><p className="text-tagline-3">This certifies that</p><div className="my-1 flex justify-center"><Signature text={studentName} fontUrl="/fonts/GreatVibes-Regular.ttf" fontSize={48} color="#5a19be" duration={1.6} inView /></div><p className="text-tagline-3">completed {course.title} on Syllabus</p><p className="text-secondary/50 mt-3 text-[11px]">ID {certId}</p></div>
              <Btn variant="ghost" className="mt-4" onClick={() => { try { void navigator.clipboard.writeText(certId); } catch { /* clipboard unavailable */ } }}>Copy certificate ID</Btn>
            </Card>
          ) : (
            <Card><div className="flex items-center gap-3"><Award className="text-primary-500 size-6" /><p className="text-tagline-2 text-secondary">Pass the check in all {course.units.length} units to unlock your certificate.</p></div></Card>
          )}
        </div>
      </div>
    </div>
  );
}

/** Full-page celebration shown once, right after the last unit of a course is passed. */
function Congrats({ name, course, certId, onClose, onBack }: { name: string; course: string; certId: string; onClose: () => void; onBack: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const colors = ['#c6f56f', '#83e7ee', '#f9eb57', '#ffb9a2', '#ffffff'];
  return (
    <div role="dialog" aria-modal="true" aria-label="Course completed" className="from-primary-800 via-primary-600 fixed inset-0 z-[70] overflow-y-auto bg-gradient-to-br to-[#14101f] text-white">
      <style>{'@keyframes syl-fall{0%{transform:translateY(-10vh) rotate(0deg);opacity:1}100%{transform:translateY(110vh) rotate(720deg);opacity:.85}}'}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
        {Array.from({ length: 36 }).map((_, i) => (
          <i key={i} className="absolute -top-6 rounded-[2px]" style={{ left: `${(i * 29) % 100}%`, width: 8 + (i % 3) * 4, height: 12 + (i % 4) * 4, background: colors[i % colors.length], animation: `syl-fall ${4 + (i % 5)}s linear ${(i % 9) * 0.35}s infinite` }} />
        ))}
      </div>
      <div className="relative mx-auto flex min-h-screen max-w-[900px] flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-white/15 backdrop-blur"><GraduationCap className="size-10" /></span>
        <p className="text-tagline-1 !text-ns-green font-medium tracking-wide uppercase">Course complete</p>
        <h2 className="!text-heading-3 !font-medium !text-white">Congratulations, {name.split(' ')[0]}!</h2>
        <p className="text-tagline-1 max-w-[560px] !text-white/80">You passed every check in <b>{course}</b>. That is real progress toward your next offer.</p>
        <div className="shadow-3 w-full max-w-[640px] rounded-3xl bg-white p-8 text-center">
          <p className="text-tagline-3 !text-secondary/60 tracking-widest uppercase">Certificate of completion</p>
          <p className="text-tagline-2 mt-2 !text-secondary">This certifies that</p>
          <div className="my-2 flex justify-center"><Signature text={name} fontUrl="/fonts/GreatVibes-Regular.ttf" fontSize={64} color="#5a19be" duration={2} delay={0.4} /></div>
          <p className="text-tagline-2 !text-secondary">completed <b>{course}</b> on Syllabus</p>
          <p className="mt-3 text-[11px] !text-secondary/50">ID {certId}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Btn variant="dark" className="!bg-ns-green !text-secondary hover:!bg-white" onClick={onClose}>View my certificate</Btn>
          <Btn variant="ghost" className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20" onClick={onBack}>Back to all courses</Btn>
          <Btn variant="ghost" className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20" onClick={() => { try { void navigator.clipboard.writeText(certId); } catch { /* clipboard unavailable */ } }}>Copy certificate ID</Btn>
        </div>
      </div>
    </div>
  );
}

export default function StudentCourses() {
  const [tab, setTab] = useState<'catalog' | 'youtube' | 'institutions'>('catalog');
  return (
    <div className="space-y-6">
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'catalog', label: 'Course catalog' }, { id: 'youtube', label: 'YouTube playlists' }, { id: 'institutions', label: 'Institutional courses' }]} />
      {tab === 'catalog' && <CoursesCatalog />}
      {tab === 'youtube' && <PlaylistFinder />}
      {tab === 'institutions' && <InstitutionCourses />}
    </div>
  );
}
