'use client';
import { ArrowRight, Award, Crown, Flame, Sparkles, TrendingUp, Trophy, Zap } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@/lib/auth';
import { useSynced } from '@/lib/sync';
import { DEFAULT_SETTINGS, SETTINGS_KEY, type SettingsDoc, withDefaults } from './ProfileSettings';
import { Avatar, Card, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/** Everyone's points live in one shared document: { users: { [id]: Entry } }. */
type Entry = {
  name: string;
  total: number;
  weekId: string;
  weekBase: number;
  monthId: string;
  monthBase: number;
  activities: number;
  at: string;
};
type Board = { users: Record<string, Entry> };
const BOARD_KEY = 'syllabus-leaderboard';

const weekIdOf = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  return `${y}-W${String(Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86_400_000 + 1) / 7)).padStart(2, '0')}`;
};
const monthIdOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

const count = (v: unknown) => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0);

const LEVEL_SIZE = 250;
const levelOf = (xp: number) => Math.floor(Math.max(0, xp) / LEVEL_SIZE) + 1;
const levelTitle = (lvl: number) =>
  lvl >= 12 ? 'Placement Legend' : lvl >= 8 ? 'Interview Pro' : lvl >= 5 ? 'Campus Leader' : lvl >= 3 ? 'Rising Star' : 'Starter';

function readLocalCount(key: string): number {
  if (typeof window === 'undefined') { return 0; }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) { return 0; }
    return count(JSON.parse(raw));
  } catch {
    return 0;
  }
}

export type XpPart = {
  id: string;
  label: string;
  unit: string;
  done: number;
  pts: number;
  rateLabel: string;
  href: string;
};

/** Points from everything the student has actually done across the platform. */
export function useMyXp() {
  const [mock] = useSynced<Record<string, number>>('syllabus-mock-best', {});
  const [solved] = useSynced<string[]>('syllabus-bank-solved', []);
  const [courses] = useSynced<Record<string, number[]>>('syllabus-courses-v2', {});
  const [gap] = useSynced<{ done?: string[] }>('syllabus-skill-gap', {});
  const [daily] = useSynced<unknown>('syllabus-daily-solved', []);
  const [srs] = useSynced<Record<string, { box?: number }>>('syllabus-prep-srs', {});
  const [localExtras, setLocalExtras] = useState({ interviews: 0, proctored: 0, resumeBonus: 0 });

  useEffect(() => {
    const syncLocal = () => {
      const interviews = readLocalCount('syllabus-interview-history');
      let proctored = 0;
      let resumeBonus = 0;
      try {
        const ivs = JSON.parse(window.localStorage.getItem('syllabus-hr-interviews') ?? '[]') as { id?: string }[];
        proctored = ivs.filter((x) => typeof x?.id === 'string' && x.id.startsWith('proctored_')).length;
      } catch { /* ignore */ }
      try {
        const r = JSON.parse(window.localStorage.getItem('syllabus-resume-v2') ?? window.localStorage.getItem('syllabus-resume') ?? 'null') as { name?: string; summary?: string; skills?: string } | null;
        if (r && (r.name?.trim() || r.summary?.trim() || r.skills?.trim())) {
          resumeBonus = 1;
        }
      } catch { /* ignore */ }
      setLocalExtras({ interviews, proctored, resumeBonus });
    };
    syncLocal();
    window.addEventListener('storage', syncLocal);
    window.addEventListener('focus', syncLocal);
    return () => {
      window.removeEventListener('storage', syncLocal);
      window.removeEventListener('focus', syncLocal);
    };
  }, []);

  return useMemo(() => {
    const mockCount = Object.values(mock ?? {}).filter((p) => Number(p) > 0).length;
    const mockPts = Object.values(mock ?? {}).reduce((n, p) => n + Math.round((Number(p) || 0) * 2), 0);
    const solvedCount = count(solved);
    const courseUnits = Object.values(courses ?? {}).reduce((n, u) => n + (Array.isArray(u) ? u.length : 0), 0);
    const gapCount = count(gap?.done);
    const dailyCount = count(daily);
    const masteredCount = Object.values(srs ?? {}).filter((x) => (x?.box ?? 0) >= 3).length;

    const parts: XpPart[] = [
      { id: 'mock', label: 'Mock tests', unit: 'test(s)', done: mockCount, pts: mockPts, rateLabel: '2 XP per % best score', href: '/dashboard/student/mock-tests' },
      { id: 'interviews', label: 'AI mock interviews', unit: 'session(s)', done: localExtras.interviews, pts: localExtras.interviews * 40, rateLabel: '40 XP each', href: '/dashboard/student/mock-interview' },
      { id: 'proctored', label: 'Proctored HR sessions', unit: 'completed', done: localExtras.proctored, pts: localExtras.proctored * 60, rateLabel: '60 XP each', href: '/dashboard/student/interviews' },
      { id: 'daily', label: 'Daily challenges solved', unit: 'challenge(s)', done: dailyCount, pts: dailyCount * 50, rateLabel: '50 XP each', href: '/dashboard/student/daily-challenge' },
      { id: 'courses', label: 'Course units finished', unit: 'unit(s)', done: courseUnits, pts: courseUnits * 20, rateLabel: '20 XP each', href: '/dashboard/student/courses' },
      { id: 'gap', label: 'Skill-gap topics closed', unit: 'topic(s)', done: gapCount, pts: gapCount * 15, rateLabel: '15 XP each', href: '/dashboard/student/skill-gap' },
      { id: 'srs', label: 'Flashcards mastered (box 3+)', unit: 'card(s)', done: masteredCount, pts: masteredCount * 15, rateLabel: '15 XP each', href: '/dashboard/student/interview-prep' },
      { id: 'solved', label: 'Interview questions solved', unit: 'question(s)', done: solvedCount, pts: solvedCount * 10, rateLabel: '10 XP each', href: '/dashboard/student/interview-prep' },
      { id: 'resume', label: 'Resume profile started', unit: 'resume', done: localExtras.resumeBonus, pts: localExtras.resumeBonus * 75, rateLabel: '75 XP one-time', href: '/dashboard/student/resume-builder' },
    ];

    const total = parts.reduce((n, p) => n + p.pts, 0);
    const activities = parts.reduce((n, p) => n + p.done, 0);
    return { parts, total, activities };
  }, [mock, solved, courses, gap, daily, srs, localExtras]);
}

/** Keeps this student's row on the shared board current. Render it once for students; it draws nothing. */
export function XpPublisher() {
  const { status, profile } = useSession();
  const { total, activities } = useMyXp();
  const [, setBoard] = useSynced<Board>(BOARD_KEY, { users: {} });
  const id = profile?.id ?? 'me';
  const [prefs] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const name = withDefaults(prefs).privacy.leaderboard
    ? (profile?.fullName || profile?.email?.split('@')[0] || 'You')
    : 'Anonymous student';

  useEffect(() => {
    if (status !== 'ready') { return; }
    const t = setTimeout(() => {
      const now = new Date();
      const weekId = weekIdOf(now);
      const monthId = monthIdOf(now);
      setBoard((b) => {
        const users = { ...(b?.users ?? {}) };
        const prev = users[id];
        if (
          prev &&
          prev.total === total &&
          prev.activities === activities &&
          prev.name === name &&
          prev.weekId === weekId &&
          prev.monthId === monthId
        ) {
          return b;
        }
        users[id] = {
          name,
          total,
          activities,
          at: now.toISOString(),
          weekId,
          weekBase: prev ? (prev.weekId === weekId ? prev.weekBase : prev.total) : 0,
          monthId,
          monthBase: prev ? (prev.monthId === monthId ? prev.monthBase : prev.total) : 0,
        };
        return { users };
      });
    }, 300);
    return () => clearTimeout(t);
  }, [status, id, name, total, activities, setBoard]);
  return null;
}

type Row = { id: string; name: string; pts: number; activities: number; sample?: boolean; at?: string };
const SAMPLE_PEERS = [
  ['Srikanth C.', 1420, 480, 190, 32],
  ['Vidvan K.', 1180, 410, 155, 26],
  ['Deepak R.', 860, 290, 120, 20],
  ['Meghana S.', 640, 210, 85, 14],
  ['Ganesh D.', 430, 150, 60, 10],
  ['Vidya S.', 220, 85, 35, 6],
] as const;

export function Leaderboard() {
  const { profile } = useSession();
  const [board, , ready] = useSynced<Board>(BOARD_KEY, { users: {} });
  const mine = useMyXp();
  const [t, setT] = useState<'weekly' | 'monthly' | 'all'>('weekly');
  const [query, setQuery] = useState('');
  const [realOnly, setRealOnly] = useState(false);

  const meId = profile?.id ?? 'me';
  const myName = profile?.fullName || profile?.email?.split('@')[0] || 'You';
  const now = new Date();
  const weekId = weekIdOf(now);
  const monthId = monthIdOf(now);

  const allRows: Row[] = useMemo(() => {
    const entries: Row[] = Object.entries(board?.users ?? {}).map(([id, e]) => {
      const isMe = id === meId;
      const effectiveTotal = isMe ? mine.total : e.total;
      const effectiveActivities = isMe ? mine.activities : (e.activities ?? 0);
      const pts =
        t === 'all'
          ? effectiveTotal
          : t === 'weekly'
            ? effectiveTotal - (e.weekId === weekId ? e.weekBase : 0)
            : effectiveTotal - (e.monthId === monthId ? e.monthBase : 0);
      return { id, name: isMe ? myName : e.name, pts: Math.max(0, pts), activities: effectiveActivities, at: e.at };
    });

    // Ensure the current student's live XP is always present and up-to-date instantly
    if (!entries.some((r) => r.id === meId)) {
      entries.push({
        id: meId,
        name: myName,
        pts: mine.total,
        activities: mine.activities,
        at: new Date().toISOString(),
      });
    }

    if (!realOnly && entries.length < 6) {
      const idx = t === 'all' ? 1 : t === 'monthly' ? 2 : 3;
      SAMPLE_PEERS.slice(0, 6 - entries.length).forEach((p) =>
        entries.push({ id: `sample-${p[0]}`, name: p[0], pts: p[idx], activities: p[4], sample: true }),
      );
    }
    return entries.sort((a, b) => b.pts - a.pts || b.activities - a.activities);
  }, [board, t, weekId, monthId, mine.total, mine.activities, meId, myName, realOnly]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? allRows.filter((r) => r.name.toLowerCase().includes(q)) : allRows;
  }, [allRows, query]);

  const myRank = allRows.findIndex((r) => r.id === meId) + 1;
  const myRow = allRows.find((r) => r.id === meId);
  const above = myRank > 1 ? allRows[myRank - 2] : null;
  const podium = [allRows[1], allRows[0], allRows[2]].filter(Boolean);
  const hasSample = allRows.some((r) => r.sample);

  const lvl = levelOf(mine.total);
  const lvlProgress = ((mine.total % LEVEL_SIZE) / LEVEL_SIZE) * 100;
  const toNextLvl = LEVEL_SIZE - (mine.total % LEVEL_SIZE);

  return (
    <div className="space-y-6">
      <XpPublisher />
      <PageHeader
        title="Leaderboard"
        sub="Live rankings calculated from your real activity across mock tests, interviews, challenges, courses, and resume progress."
        actions={
          <Tabs
            value={t}
            onChange={setT}
            tabs={[
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'all', label: 'All time' },
            ]}
          />
        }
      />

      {/* Personal Rank, XP & Level Card */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <Trophy className="size-6" />
          </span>
          <div>
            <p className="text-tagline-3 text-secondary/60">Your rank ({t === 'all' ? 'all time' : t})</p>
            <p className="text-heading-5 font-semibold text-secondary">#{myRank || '-'}</p>
            <p className="text-xs text-secondary/65">
              {above
                ? `${(above.pts - (myRow?.pts ?? 0) + 1).toLocaleString()} XP to pass ${above.name}`
                : myRank === 1
                  ? 'You hold #1 place!'
                  : 'Complete an activity to rank'}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Zap className="size-6" />
          </span>
          <div>
            <p className="text-tagline-3 text-secondary/60">Your XP ({t === 'all' ? 'all time' : t})</p>
            <p className="text-heading-5 font-semibold text-blue-700">{(myRow?.pts ?? 0).toLocaleString()} XP</p>
            <p className="text-xs text-secondary/65">{mine.activities} total activities completed</p>
          </div>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary">
              <Award className="size-4 text-blue-600" /> Level {lvl} · {levelTitle(lvl)}
            </span>
            <Pill tone="violet">{toNextLvl} XP left</Pill>
          </div>
          <Progress value={lvlProgress} />
          <p className="text-xs text-secondary/60">
            {mine.total.toLocaleString()} / {(lvl * LEVEL_SIZE).toLocaleString()} XP to reach Level {lvl + 1}
          </p>
        </Card>
      </div>

      {/* Top 3 Podium */}
      {ready && podium.length > 0 && (
        <div className="grid items-end gap-4 sm:grid-cols-3">
          {podium.map((r) => {
            const rank = allRows.indexOf(r) + 1;
            return (
              <Card
                key={r.id}
                className={cx(
                  'text-center transition-all',
                  rank === 1 && 'from-blue-600 to-blue-800 !border-0 bg-gradient-to-br text-white shadow-lg sm:-translate-y-3',
                )}>
                {rank === 1 && <Crown className="mx-auto mb-2 size-6 text-amber-300" />}
                <Avatar name={r.name} size="lg" className="mx-auto" />
                <p className={cx('text-tagline-1 mt-3 font-semibold', rank === 1 ? '!text-white' : 'text-secondary')}>
                  {r.name}
                </p>
                <p className={cx('text-heading-6 font-semibold', rank === 1 ? '!text-emerald-200' : 'text-blue-700')}>
                  {r.pts.toLocaleString()} XP
                </p>
                <p className={cx('text-tagline-3 mt-0.5', rank === 1 ? '!text-white/75' : 'text-secondary/60')}>
                  Rank #{rank} · {r.activities} activities{r.sample ? ' · sample' : ''}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Search & Filter + Full Rankings */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-blue-600" />
            <h3 className="text-tagline-1 font-semibold text-secondary">Rankings</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student…"
              className="text-tagline-3 rounded-full border border-stroke-3 bg-[#f8fafc] px-3.5 py-1.5 text-secondary outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={() => setRealOnly((v) => !v)}
              className={cx(
                'cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition',
                realOnly ? 'bg-blue-600 text-white' : 'border border-stroke-3 bg-white text-secondary/75 hover:border-blue-300',
              )}>
              {realOnly ? 'Showing real only' : 'Hide samples'}
            </button>
          </div>
        </div>

        <ul className="divide-y divide-stroke-4">
          {rows.map((r) => {
            const rank = allRows.indexOf(r) + 1;
            const isMe = r.id === meId;
            return (
              <li
                key={r.id}
                className={cx(
                  'flex flex-wrap items-center gap-3 px-3 py-3 transition',
                  isMe && 'rounded-2xl bg-blue-50/80 ring-1 ring-blue-200',
                )}>
                <span className={cx('w-7 text-center text-sm font-semibold tabular-nums', rank <= 3 ? 'text-blue-700' : 'text-secondary/60')}>
                  #{rank}
                </span>
                <Avatar name={r.name} size="sm" />
                <div className="min-w-[140px] flex-1">
                  <p className="text-tagline-2 flex flex-wrap items-center gap-1.5 font-medium text-secondary">
                    {r.name}
                    {isMe && <Pill tone="violet">You</Pill>}
                    {r.sample && <Pill tone="gray">Sample</Pill>}
                  </p>
                  <p className="text-[11px] text-secondary/55">
                    Level {levelOf(r.pts)} · {r.activities} activities
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-secondary tabular-nums">
                  <Flame className="size-3.5 text-amber-500" /> {r.pts.toLocaleString()} XP
                </span>
              </li>
            );
          })}
          {rows.length === 0 && (
            <li className="py-6 text-center text-xs text-secondary/60">No students match &ldquo;{query}&rdquo;.</li>
          )}
        </ul>
        {hasSample && !realOnly && (
          <p className="text-tagline-3 text-secondary/55">
            Sample classmates fill the board until 6 real students have joined. Toggle &ldquo;Hide samples&rdquo; to view only live accounts.
          </p>
        )}
      </Card>

      {/* Real Activity XP Breakdown & Action Links */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-blue-600" />
            <h3 className="text-tagline-1 font-semibold text-secondary">
              How your {mine.total.toLocaleString()} XP adds up
            </h3>
          </div>
          <Pill tone="green">{mine.activities} completed</Pill>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          {mine.parts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-stroke-4 bg-[#f8fafc] px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-tagline-2 font-medium text-secondary">{p.label}</p>
                <p className="text-[11px] text-secondary/60">
                  {p.done} {p.unit} · {p.rateLabel}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className={cx('text-xs font-semibold tabular-nums', p.pts > 0 ? 'text-emerald-700' : 'text-secondary/45')}>
                  +{p.pts} XP
                </span>
                <Link
                  href={p.href}
                  aria-label={`Open ${p.label}`}
                  className="inline-flex size-7 items-center justify-center rounded-full border border-stroke-3 bg-white text-secondary/70 transition hover:border-blue-400 hover:text-blue-700">
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
