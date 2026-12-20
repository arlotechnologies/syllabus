'use client';
import { Award, BookOpen, Check, Clock, Coins, ExternalLink, Flame, Gift, RefreshCw, Search, Star, Target, Trophy, Users, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@/lib/auth';
import { api } from '@/lib/api';
import { onTableChange } from '@/lib/sync';
import { jobLabel, type JobDetails } from './applicationStore';
import { Ring } from './charts';
import MentorshipMarketplace from './MentorshipMarketplace';
import RoleWheel from './RoleWheel';
import { Avatar, Btn, Card, CardHeader, IconChip, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/* ───────────────────────── My Activity (Unstop) ───────────────────────── */
type ActTab = 'applications' | 'rounds' | 'courses' | 'sessions' | 'certificates' | 'watchlist' | 'bookmarks';
type ActivityRow = { title: string; meta: string; tag: string };

const ACT_TABS: { id: ActTab; label: string }[] = [
  { id: 'applications', label: 'Applications' }, { id: 'rounds', label: 'Rounds' }, { id: 'courses', label: 'Courses' }, { id: 'sessions', label: 'Sessions' },
  { id: 'certificates', label: 'Certificates' }, { id: 'watchlist', label: 'Watchlist' }, { id: 'bookmarks', label: 'Bookmarks' },
];

export function MyActivity() {
  const { profile } = useSession();
  const [tab, setTab] = useState<ActTab>('applications');
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [counts, setCounts] = useState<Record<ActTab, number>>({
    applications: 0, rounds: 0, courses: 0, sessions: 0, certificates: 0, watchlist: 0, bookmarks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        if (profile) {
          const [appsRes, savedRes] = await Promise.all([api.applications.list(), api.savedJobs.list()]);
          const failure = appsRes.error ?? savedRes.error;
          setLoadError(failure ? `Could not load your activity. ${failure.message}` : '');

          const applications = (appsRes.data || []) as Array<{ job_id: string; job_details: JobDetails | null; stage: string; applied_at: string; source: string }>;
          const saved = (savedRes.data || []) as Array<{ job_id: string; job_details: JobDetails | null; saved_at: string }>;

          const appRows: ActivityRow[] = applications.map(a => ({
            title: jobLabel(a.job_id, a.job_details),
            meta: `Applied ${new Date(a.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${a.job_details?.source ?? 'Syllabus Portal'}`,
            tag: a.stage.charAt(0).toUpperCase() + a.stage.slice(1),
          }));

          const roundsRows: ActivityRow[] = applications
            .filter(a => a.stage && a.stage !== 'applied')
            .map(a => ({
              title: jobLabel(a.job_id, a.job_details),
              meta: `Stage: ${a.stage.charAt(0).toUpperCase() + a.stage.slice(1)}`,
              tag: 'Live',
            }));

          const watchlistRows: ActivityRow[] = saved.map(s => ({
            title: jobLabel(s.job_id, s.job_details),
            meta: `Saved ${new Date(s.saved_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
            tag: 'Saved',
          }));

          // Courses progress from localStorage (existing client-side data)
          let coursesRows: ActivityRow[] = [];
          try {
            const raw = localStorage.getItem('syllabus-courses-v2');
            if (raw) {
              const progress = JSON.parse(raw) as Record<string, number[]>;
              const { COURSES } = await import('./courseData');
              coursesRows = COURSES.map(c => {
                const done = (progress[c.id] ?? []).length;
                const total = c.units.length;
                return {
                  title: c.title,
                  meta: `${done} of ${total} units`,
                  tag: `${Math.round((done / total) * 100)}%`,
                };
              }).filter(c => c.meta !== '0 of 0 units');
            }
          } catch { /* ignore */ }

          setRows(appRows);
          setCounts({
            applications: applications.length,
            rounds: roundsRows.length,
            courses: coursesRows.length,
            sessions: 0,
            certificates: 0,
            watchlist: watchlistRows.length,
            bookmarks: 0,
          });

          // Store derived rows keyed by tab for rendering
          (window as any).__syl_activity_rows = { applications: appRows, rounds: roundsRows, courses: coursesRows, watchlist: watchlistRows };
        }
      } catch {
        /* fall back to empty */
      } finally {
        if (mounted) {setLoading(false);}
      }
    };
    void load();
    const offApps = onTableChange('applications', () => void load());
    const offSaved = onTableChange('saved_jobs', () => void load());
    return () => { mounted = false; offApps(); offSaved(); };
  }, [profile]);

  const getRows = (): ActivityRow[] => {
    const stored = (window as any).__syl_activity_rows;
    if (stored && stored[tab]) {return stored[tab];}
    return rows;
  };

  const tabLabels: Record<ActTab, { label: string; sub: string; icon: any }> = {
    applications: { label: 'Applications', sub: 'Live', icon: Target },
    rounds: { label: 'Rounds', sub: 'Live', icon: Clock },
    courses: { label: 'Courses', sub: 'Total', icon: BookOpen },
    sessions: { label: 'Sessions', sub: 'Total', icon: Users },
    certificates: { label: 'Certificates', sub: 'Total', icon: Award },
    watchlist: { label: 'Watchlist', sub: 'Saved', icon: Star },
    bookmarks: { label: 'Bookmarks', sub: 'Starred', icon: Star },
  };

  const currentRows = getRows();
  const { sub } = tabLabels[tab];

  return (
    <div className="space-y-6">
      <PageHeader title="My activity" sub="Everything you applied to, attended, bookmarked and earned, in one place." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {ACT_TABS.map(({ id, label: tlabel }) => {
          const I = tabLabels[id].icon;
          const active = tab === id;
          return (
            <button key={id} onClick={() => setTab(id)} className={cx('shadow-1 cursor-pointer rounded-3xl border p-4 text-left transition-all hover:-translate-y-0.5', active ? 'border-primary-400 bg-primary-50' : 'border-stroke-4 bg-white')}>
              <I className={`text-primary-600 size-5 ${active ? 'animate-pulse' : ''}`} />
              <p className="text-heading-5 text-secondary mt-2 font-medium">{counts[id]}</p>
              <p className="text-tagline-3">{tlabel} · {sub}</p>
            </button>
          );
        })}
      </div>
      {loadError && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{loadError}</p>}
      <Card>
        <div className="mb-4 overflow-x-auto"><Tabs value={tab} onChange={setTab} tabs={ACT_TABS} /></div>
        {loading ? (
          <div className="py-10 text-center text-secondary/60">Loading activity...</div>
        ) : currentRows.length === 0 ? (
          <p className="py-10 text-center">Seems like you are still thinking. Try joining a competition or enrolling in a course.</p>
        ) : (
          <ul className="divide-stroke-4 divide-y">
            {currentRows.map((r, index) => (
              <li key={`${index}-${r.title}`} className="flex items-center gap-4 py-3.5">
                <Avatar name={r.title} />
                <div className="min-w-0 flex-1 leading-tight"><p className="text-tagline-2 text-secondary truncate font-medium">{r.title}</p><p className="text-tagline-3 mt-0.5">{r.meta}</p></div>
                <Pill tone="violet">{r.tag}</Pill>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

/* ───────────────────────── Roadmaps (Techsnap) ───────────────────────── */
type Road = { id: string; title: string; kind: 'role' | 'skill'; weeks: number; level: string; steps: string[] };
const ROADS: Road[] = [
  { id: 'fe', title: 'Frontend Developer', kind: 'role', weeks: 12, level: 'Beginner', steps: ['HTML and CSS', 'JavaScript and the DOM', 'React basics', 'APIs and fetch', 'State and routing', 'Testing', 'Performance', 'Capstone project'] },
  { id: 'be', title: 'Backend Developer', kind: 'role', weeks: 14, level: 'Intermediate', steps: ['Java and OOP', 'Spring Boot REST', 'SQL and JPA', 'Auth and JWT', 'Caching with Redis', 'Docker', 'CI/CD', 'Capstone project'] },
  { id: 'fs', title: 'Full-Stack Engineer', kind: 'role', weeks: 18, level: 'Intermediate', steps: ['Web fundamentals', 'React', 'Node and Express', 'Databases', 'Auth', 'Deployment', 'System design basics', 'Capstone project'] },
  { id: 'de', title: 'Data Engineer', kind: 'role', weeks: 16, level: 'Advanced', steps: ['Python and SQL', 'Data modelling', 'ETL pipelines', 'Spark', 'Orchestration', 'Cloud warehouses', 'Streaming', 'Capstone project'] },
  { id: 'dsa', title: 'DSA for interviews', kind: 'skill', weeks: 10, level: 'Beginner', steps: ['Arrays and strings', 'Hashing', 'Linked lists', 'Trees', 'Graphs', 'Dynamic programming', 'Greedy', 'Mock rounds'] },
  { id: 'sd', title: 'System design', kind: 'skill', weeks: 8, level: 'Advanced', steps: ['Scalability basics', 'Load balancing', 'Databases at scale', 'Caching', 'Queues', 'Consistency', 'Case studies', 'Mock design round'] },
  { id: 'ai', title: 'GenAI engineer', kind: 'skill', weeks: 10, level: 'Intermediate', steps: ['Python', 'LLM basics', 'Prompting', 'RAG', 'Agents', 'Evaluation', 'Deployment', 'Capstone project'] },
];

const ROAD_IMG: Record<string, string> = { fe: '/images/courses/react.svg', be: '/images/courses/spring.svg', fs: '/images/courses/web.svg', de: '/images/courses/data.svg', dsa: '/images/courses/dsa.svg', sd: '/images/courses/docker.svg', ai: '/images/courses/ml.svg' };

export function Roadmaps() {
  const [kind, setKind] = useState<'all' | 'role' | 'skill'>('all');
  const [active, setActive] = useState<string>('fe');
  const [done, setDone] = useState<Record<string, number[]>>({ fe: [0, 1], dsa: [0] });
  const list = ROADS.filter((r) => kind === 'all' || r.kind === kind);
  const road = ROADS.find((r) => r.id === active) ?? ROADS[0];
  const d = done[road.id] ?? [];
  const pct = (r: Road) => Math.round(((done[r.id]?.length ?? 0) / r.steps.length) * 100);
  const toggle = (i: number) => setDone((s) => { const cur = s[road.id] ?? []; return { ...s, [road.id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] }; });

  return (
    <div className="space-y-6">
      <PageHeader badge="Guided paths" title="Roadmaps" sub="Pick a role or skill and follow an expert-built path with a planner that turns it into a daily routine."
        actions={<Btn variant="ghost">Take the quiz</Btn>} />
      <Tabs value={kind} onChange={setKind} tabs={[{ id: 'all', label: 'All' }, { id: 'role', label: 'Role based' }, { id: 'skill', label: 'Skill based' }]} />
      <Card className="overflow-hidden">
        <CardHeader title="Spin to choose a roadmap" sub="The planner on the right follows the wheel. You can also pick a card below." />
        <RoleWheel items={ROADS.map((r) => ({ label: r.title, image: ROAD_IMG[r.id] ?? '/images/courses/dsa.svg', imageAlt: r.title }))} activeIndex={Math.max(0, ROADS.findIndex((r) => r.id === active))} onActiveChange={(i) => setActive(ROADS[i].id)} />
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((r) => (
            <button key={r.id} onClick={() => setActive(r.id)} className={cx('shadow-1 cursor-pointer rounded-3xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-2', active === r.id ? 'border-primary-400 bg-white ring-2 ring-primary-100' : 'border-stroke-4 bg-white')}>
              <div className="flex items-start justify-between"><IconChip icon={r.kind === 'role' ? Target : Zap} tone={r.kind === 'role' ? 'violet' : 'cyan'} /><Pill tone="gray">{r.level}</Pill></div>
              <h4 className="!text-tagline-1 !font-medium mt-4">{r.title}</h4>
              <p className="text-tagline-3 mt-0.5">{r.weeks} weeks · {r.steps.length} stages</p>
              <div className="mt-4 flex items-center gap-3"><Progress value={pct(r)} /><span className="text-tagline-3 text-secondary w-10 text-right font-medium">{pct(r)}%</span></div>
            </button>
          ))}
        </div>
        <Card className="xl:sticky xl:top-20 xl:self-start">
          <CardHeader title={road.title} sub="Daily planner" action={<Ring value={pct(road)} size={56} stroke={6} label={`${pct(road)}%`} />} />
          <ol className="space-y-2">
            {road.steps.map((s, i) => {
              const on = d.includes(i);
              return (
                <li key={s}>
                  <button onClick={() => toggle(i)} className={cx('text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-colors', on ? 'border-transparent bg-ns-green-light' : 'border-stroke-3 hover:border-primary-300')}>
                    <span className={cx('flex size-6 items-center justify-center rounded-full text-[11px]', on ? 'bg-[#7bc31a] text-white' : 'bg-background-4 text-secondary/60')}>{on ? <Check className="size-3.5" /> : i + 1}</span>
                    <span className={on ? 'text-secondary/50 line-through' : 'text-secondary'}>Day {i + 1}: {s}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </div>
  );
}

/* ───────────────────────── Competitions (Live Discovery Engine) ───────────────────────── */
type CompType = 'all' | 'hackathon' | 'coding' | 'case' | 'quiz';
type LiveComp = {
  id: string;
  org: string;
  title: string;
  type: Exclude<CompType, 'all'>;
  prize: string;
  deadline: string;
  team: string;
  mode: string;
  url: string;
  source: 'google' | 'google-cse' | 'devpost' | 'codeforces' | 'curated';
};
type CompMeta = {
  total: number;
  lastFetchedAt: string;
  sources: Record<LiveComp['source'], number>;
};

const SOURCE_LABEL: Record<LiveComp['source'], string> = {
  google: 'Google',
  'google-cse': 'Google Search',
  devpost: 'Devpost',
  codeforces: 'Codeforces',
  curated: 'Featured',
};

export function Competitions() {
  const [type, setType] = useState<CompType>('all');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<LiveComp[]>([]);
  const [meta, setMeta] = useState<CompMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [reg, setReg] = useState<string[]>(() => {
    if (typeof window === 'undefined') { return []; }
    try { return JSON.parse(window.localStorage.getItem('syllabus-competitions-reg') ?? '[]') as string[]; } catch { return []; }
  });

  const toggleReg = (id: string) => {
    setReg((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { window.localStorage.setItem('syllabus-competitions-reg', JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const loadCompetitions = async (force = false) => {
    if (force) { setRefreshing(true); } else { setLoading(true); }
    setError('');
    try {
      const res = await fetch('/api/competitions', {
        method: force ? 'POST' : 'GET',
        cache: 'no-store',
      });
      const data = (await res.json()) as { competitions?: LiveComp[]; meta?: CompMeta; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not load live competitions.');
        return;
      }
      setItems(data.competitions ?? []);
      setMeta(data.meta ?? null);
    } catch {
      setError('Could not reach the competitions discovery engine.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadCompetitions(false);
  }, []);

  const counts = useMemo(() => {
    const c = { all: items.length, hackathon: 0, coding: 0, case: 0, quiz: 0 };
    for (const x of items) { c[x.type] += 1; }
    return c;
  }, [items]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      if (type !== 'all' && c.type !== type) { return false; }
      if (!q) { return true; }
      return `${c.title} ${c.org} ${c.prize} ${c.mode} ${SOURCE_LABEL[c.source]}`.toLowerCase().includes(q);
    });
  }, [items, type, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Competitions"
        sub="Live ongoing hackathons, coding contests, case studies and quizzes discovered from Google, Devpost, and Codeforces."
        actions={
          <Btn variant="primary" size="sm" disabled={refreshing} onClick={() => loadCompetitions(true)}>
            <RefreshCw className={cx('size-4', refreshing && 'animate-spin')} />
            {refreshing ? 'Refreshing…' : 'Refresh Live'}
          </Btn>
        }
      />

      {/* Live Source Status Strip */}
      <Card pad={false} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Pill tone="green">Live Feed</Pill>
          {meta && (
            <>
              <Pill tone="cyan">Google ({(meta.sources.google ?? 0) + (meta.sources['google-cse'] ?? 0)})</Pill>
              <Pill tone="violet">Devpost ({meta.sources.devpost ?? 0})</Pill>
              <Pill tone="yellow">Codeforces ({meta.sources.codeforces ?? 0})</Pill>
              <Pill tone="gray">Featured ({meta.sources.curated ?? 0})</Pill>
            </>
          )}
        </div>
        <span className="text-xs text-secondary/60">
          {meta ? `Updated ${new Date(meta.lastFetchedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Fetching live programs…'}
        </span>
      </Card>

      {/* Search + Type Filter Tabs */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={type}
          onChange={setType}
          tabs={[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'hackathon', label: `Hackathons (${counts.hackathon})` },
            { id: 'coding', label: `Coding (${counts.coding})` },
            { id: 'case', label: `Case study (${counts.case})` },
            { id: 'quiz', label: `Quizzes (${counts.quiz})` },
          ]}
        />
        <label className="relative lg:w-72">
          <Search className="text-secondary/40 pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search competitions or org…"
            className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2 pr-4 pl-10 outline-none focus:border-blue-500"
          />
        </label>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-3xl border border-stroke-3 bg-slate-100/80" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-tagline-1 font-medium text-secondary">No competitions match your filter.</p>
          <Btn variant="ghost" className="mt-3" onClick={() => { setType('all'); setQuery(''); }}>Reset filters</Btn>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const on = reg.includes(c.id);
            return (
              <Card key={c.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Avatar name={c.org} />
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Pill tone={c.source === 'google' || c.source === 'google-cse' ? 'green' : c.source === 'devpost' ? 'violet' : c.source === 'codeforces' ? 'yellow' : 'gray'}>
                      {SOURCE_LABEL[c.source]}
                    </Pill>
                    <Pill tone="cyan">{c.mode}</Pill>
                  </div>
                </div>
                <p className="text-tagline-3 mt-3 line-clamp-1">{c.org}</p>
                <h4 className="!text-tagline-1 line-clamp-2 !font-semibold">{c.title}</h4>
                <div className="text-tagline-3 mt-3 space-y-1.5">
                  <p className="flex items-center gap-2"><Trophy className="text-primary-500 size-4 shrink-0" /> <span className="line-clamp-1">{c.prize}</span></p>
                  <p className="flex items-center gap-2"><Users className="size-4 shrink-0" /> Team size: {c.team}</p>
                  <p className="flex items-center gap-2 text-[#b3361a]"><Clock className="size-4 shrink-0" /> {c.deadline}</p>
                </div>
                <div className="mt-auto flex items-center gap-2 pt-5">
                  <Btn variant={on ? 'ghost' : 'outline'} size="sm" className="flex-1" onClick={() => toggleReg(c.id)}>
                    {on ? 'Saved ✓' : 'Track'}
                  </Btn>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
                    Register <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Mentorship 2.0 (Verified Marketplace) ───────────────────────── */
export function Mentorship() {
  return <MentorshipMarketplace />;
}

/* ───────────────────────── Rewards (Coming Soon) ───────────────────────── */
export function Rewards() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Coming Soon"
        title="Rewards"
        sub="Streaks, coins, and perk redemptions are being prepared for launch. Keep earning XP on the Leaderboard in the meantime."
      />
      <Card className="mx-auto max-w-2xl space-y-5 border border-blue-200/80 bg-gradient-to-b from-blue-50/70 via-white to-white py-12 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] text-white shadow-md">
          <Gift className="size-8" />
        </span>
        <div className="space-y-2">
          <Pill tone="cyan">Coming Soon</Pill>
          <h3 className="text-heading-4 font-semibold text-secondary">Syllabus Rewards is launching soon</h3>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-secondary/75">
            Soon you&apos;ll be able to redeem your streaks and verified XP coins for mentor resume reviews, pro mock-interview credits, and priority campus drive alerts.
          </p>
        </div>
        <div className="grid gap-3 pt-2 text-left sm:grid-cols-3">
          {[
            { icon: Flame, label: 'Daily Streaks', desc: 'Track consistency bonuses' },
            { icon: Coins, label: 'XP Coins', desc: 'Earned from verified activity' },
            { icon: Zap, label: 'Exclusive Perks', desc: 'Mentorship & drive credits' },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-stroke-4 bg-white p-3.5">
              <item.icon className="size-5 text-blue-600" />
              <p className="mt-2 text-xs font-semibold text-secondary">{item.label}</p>
              <p className="text-[11px] text-secondary/60">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Btn variant="primary" href="/dashboard/student/leaderboard">View Live Leaderboard</Btn>
          <Btn variant="outline" href="/dashboard/student/events">Explore Events</Btn>
        </div>
      </Card>
    </div>
  );
}

import {
  CareerHub,
  Notifications,
  Profile,
} from './StudentExtraFeatures';
import { Interviews, OfferShield, SkillGap } from './StudentCareerTools';
import { ATSScore, ResumeBuilder } from './ResumeStudio';
import { Leaderboard } from './LeaderboardEngine';
import { Events } from './EventsEngine';
import CompilerWorkbench from '../compiler/CompilerWorkbench';
import InternshipPortal from './InternshipPortal';

function CompilerPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Online compiler" badge="35+ languages" sub="Write, run and debug code with stdin, output, errors and compiler messages. Your code is saved to your account." />
      <CompilerWorkbench />
    </div>
  );
}

export default function StudentFeature({ slug }: { slug: string }) {
  const F = STUDENT_FEATURES[slug];
  return F ? <F /> : null;
}

const STUDENT_FEATURES: Record<string, () => React.JSX.Element> = {
  'my-activity': MyActivity,
  roadmaps: Roadmaps,
  leaderboard: Leaderboard,
  competitions: Competitions,
  mentorship: Mentorship,
  events: Events,
  rewards: Rewards,
  'career-hub': CareerHub,
  'ats-score': ATSScore,
  'resume-builder': ResumeBuilder,
  compiler: CompilerPage,
  'skill-gap': SkillGap,
  'offer-shield': OfferShield,
  interviews: Interviews,
  notifications: Notifications,
  profile: Profile,
  'internship-portal': InternshipPortal,
  internships: InternshipPortal,
};
