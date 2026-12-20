import type { ContributionDay, GithubContributionData } from '@/components/ui/github-calendar';

const LEVELS: ContributionDay['contributionLevel'][] = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Deterministic pseudo-random in [0, 1) from a day index, so the demo calendar looks the same on every load. */
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Sample practice activity for the last 53 weeks (Sunday-first columns), in the shape the calendar expects.
 * Replace with real counts (problems solved, lessons passed, interviews taken) once they are stored.
 */
export function makeActivity(): GithubContributionData {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - (53 * 7 - 1) - today.getDay() + 0);
  const weeks: ContributionDay[][] = [];
  let total = 0;
  for (let w = 0; w < 53; w++) {
    const week: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start);
      day.setDate(start.getDate() + w * 7 + d);
      const idx = w * 7 + d;
      const future = day > today;
      const weekday = day.getDay();
      const busy = weekday === 0 || weekday === 6 ? 0.45 : 0.8;
      const growth = 0.35 + (w / 53) * 0.65; // practice grows over the year
      const r = rnd(idx + 1);
      const count = future ? 0 : r < busy * growth ? Math.max(1, Math.round(rnd(idx + 977) * 6 * growth) + 1) : 0;
      total += count;
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 6 ? 3 : 4;
      week.push({ date: iso(day), contributionCount: count, contributionLevel: LEVELS[level], color: '' });
    }
    weeks.push(week);
  }
  return { contributions: weeks, totalContributions: total };
}
