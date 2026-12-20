/**
 * Live Competitions Discovery Engine.
 * Discovers real ongoing hackathons, coding contests, case studies, and quizzes from:
 *  - Google News RSS Search (zero-config Google discovery)
 *  - Optional Google Custom Search API (when GOOGLE_CSE_API_KEY + GOOGLE_CSE_CX are set)
 *  - Devpost public open/upcoming hackathons API
 *  - Codeforces public upcoming contests API
 *  - Curated evergreen programs as a reliable baseline
 */

export type CompetitionType = 'hackathon' | 'coding' | 'case' | 'quiz';
export type CompetitionSource = 'google' | 'google-cse' | 'devpost' | 'codeforces' | 'curated';

export type Competition = {
  id: string;
  org: string;
  title: string;
  type: CompetitionType;
  prize: string;
  deadline: string;
  team: string;
  mode: string;
  url: string;
  source: CompetitionSource;
  live: boolean;
  publishedAt?: string;
};

export type CompetitionsSnapshot = {
  competitions: Competition[];
  lastFetchedAt: string;
  nextRefreshAt: string;
  sources: Record<CompetitionSource, number>;
};

const CACHE_TTL_MS = 30 * 60 * 1000;
const g = globalThis as unknown as { __sylCompCache?: CompetitionsSnapshot };

const EVERGREEN: Competition[] = [
  {
    id: 'cur-google-sc',
    org: 'Google Developers',
    title: 'Google Solution Challenge',
    type: 'hackathon',
    prize: 'Global mentorship + prizes',
    deadline: 'Check official portal',
    team: '1–4',
    mode: 'Online',
    url: 'https://developers.google.com/community/gdsc-solution-challenge',
    source: 'curated',
    live: true,
  },
  {
    id: 'cur-tcs-cv',
    org: 'TCS',
    title: 'TCS CodeVita Global Coding Contest',
    type: 'coding',
    prize: 'Cash prizes + PPO opportunities',
    deadline: 'Seasonal registration',
    team: 'Solo',
    mode: 'Online',
    url: 'https://codevita.tcsapps.com/',
    source: 'curated',
    live: true,
  },
  {
    id: 'cur-kaggle',
    org: 'Kaggle / Google',
    title: 'Active ML & Data Science Competitions',
    type: 'case',
    prize: 'Up to $100,000+ pools',
    deadline: 'Ongoing',
    team: '1–5',
    mode: 'Online',
    url: 'https://www.kaggle.com/competitions',
    source: 'curated',
    live: true,
  },
  {
    id: 'cur-unstop-quiz',
    org: 'Unstop',
    title: 'Daily Corporate Tech & Business Quizzes',
    type: 'quiz',
    prize: 'Certificates + cash rewards',
    deadline: 'Rolling daily',
    team: 'Solo / Team',
    mode: 'Online',
    url: 'https://unstop.com/quizzes',
    source: 'curated',
    live: true,
  },
  {
    id: 'cur-unstop-case',
    org: 'Unstop',
    title: 'Live Case Study Competitions for Students',
    type: 'case',
    prize: 'PPOs + ₹50K–₹5L prizes',
    deadline: 'Multiple live deadlines',
    team: '2–4',
    mode: 'Online / Hybrid',
    url: 'https://unstop.com/competitions',
    source: 'curated',
    live: true,
  },
];

function classifyType(text: string): CompetitionType {
  const t = text.toLowerCase();
  if (/\b(quiz|trivia|mcq|olympiad)\b/.test(t)) { return 'quiz'; }
  if (/\b(case\s*study|business\s*plan|strategy\s*challenge|consulting\s*challenge|b-plan|ideathon)\b/.test(t)) { return 'case'; }
  if (/\b(coding|codeforces|leetcode|codechef|codevita|programming\s*contest|dsa|algorithm|competitive\s*programming)\b/.test(t)) { return 'coding'; }
  return 'hackathon';
}

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function fmtRelativeDate(ms: number): string {
  const diff = ms - Date.now();
  if (diff <= 0) { return 'Live now'; }
  const hrs = Math.round(diff / 3_600_000);
  if (hrs < 24) { return `Starts in ${hrs}h`; }
  const days = Math.round(hrs / 24);
  return `Starts in ${days}d`;
}

async function fetchCodeforces(): Promise<Competition[]> {
  try {
    const res = await fetch('https://codeforces.com/api/contest.list?gym=false', {
      signal: AbortSignal.timeout(7000),
      cache: 'no-store',
    });
    if (!res.ok) { return []; }
    const data = (await res.json()) as {
      status?: string;
      result?: { id: number; name: string; phase: string; startTimeSeconds?: number; durationSeconds?: number }[];
    };
    if (data.status !== 'OK' || !Array.isArray(data.result)) { return []; }
    return data.result
      .filter((c) => c.phase === 'BEFORE' || c.phase === 'CODING')
      .slice(0, 8)
      .map((c) => ({
        id: `cf-${c.id}`,
        org: 'Codeforces',
        title: c.name,
        type: 'coding' as const,
        prize: 'Global rating + badges',
        deadline: c.phase === 'CODING' ? 'Live now' : c.startTimeSeconds ? fmtRelativeDate(c.startTimeSeconds * 1000) : 'Upcoming',
        team: 'Solo',
        mode: 'Online',
        url: `https://codeforces.com/contest/${c.id}`,
        source: 'codeforces' as const,
        live: true,
        publishedAt: c.startTimeSeconds ? new Date(c.startTimeSeconds * 1000).toISOString() : undefined,
      }));
  } catch {
    return [];
  }
}

async function fetchDevpost(): Promise<Competition[]> {
  try {
    const res = await fetch('https://devpost.com/api/hackathons?status[]=open&status[]=upcoming&per_page=12', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!res.ok) { return []; }
    const data = (await res.json()) as {
      hackathons?: {
        id: number;
        title: string;
        organization_name?: string;
        prize_amount?: string;
        time_left_to_submission?: string;
        displayed_location?: { location?: string };
        url?: string;
        open_state?: string;
      }[];
    };
    if (!Array.isArray(data.hackathons)) { return []; }
    return data.hackathons.slice(0, 12).map((h) => ({
      id: `dp-${h.id}`,
      org: h.organization_name?.trim() || 'Devpost',
      title: h.title.trim(),
      type: classifyType(h.title),
      prize: stripTags(h.prize_amount || '') || 'Prizes & recognition',
      deadline: h.time_left_to_submission || (h.open_state === 'open' ? 'Open now' : 'Upcoming'),
      team: '1–4',
      mode: h.displayed_location?.location?.toLowerCase().includes('online') ? 'Online' : (h.displayed_location?.location || 'Hybrid'),
      url: h.url || 'https://devpost.com/hackathons',
      source: 'devpost' as const,
      live: true,
    }));
  } catch {
    return [];
  }
}

async function fetchGoogleNewsRss(): Promise<Competition[]> {
  const query = encodeURIComponent('(hackathon OR "coding contest" OR "case study competition" OR "tech quiz") (registration OR students OR India OR prize)');
  const url = `https://news.google.com/rss/search?q=${query}&hl=en-IN&gl=IN&ceid=IN:en`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SyllabusBot/1.0' },
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!res.ok) { return []; }
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 12);
    return items
      .map((m, idx): Competition | null => {
        const block = m[1];
        const rawTitle = decodeXml(block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
        const link = decodeXml(block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '');
        const source = decodeXml(block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? '') || 'Google Search';
        const pubDate = decodeXml(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '');
        if (!rawTitle || !link) { return null; }
        const cleanTitle = rawTitle.replace(/\s+-\s+[^-]+$/, '').trim();
        const type = classifyType(cleanTitle);
        return {
          id: `g-${idx}-${cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}`,
          org: source,
          title: cleanTitle,
          type,
          prize: type === 'quiz' ? 'Certificates / rewards' : type === 'case' ? 'Prizes / PPO' : 'Check portal for prizes',
          deadline: pubDate ? `Posted ${new Date(pubDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'Ongoing',
          team: type === 'coding' || type === 'quiz' ? 'Solo / Team' : '1–4',
          mode: 'Online / Hybrid',
          url: link,
          source: 'google',
          live: true,
          publishedAt: pubDate || undefined,
        };
      })
      .filter((x): x is Competition => x !== null);
  } catch {
    return [];
  }
}

async function fetchGoogleCse(): Promise<Competition[]> {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;
  if (!apiKey || !cx) { return []; }
  const q = encodeURIComponent('hackathon OR "coding contest" OR "case study competition" OR quiz registration 2026');
  try {
    const res = await fetch(
      `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}&cx=${encodeURIComponent(cx)}&q=${q}&num=10`,
      { signal: AbortSignal.timeout(8000), cache: 'no-store' },
    );
    if (!res.ok) { return []; }
    const data = (await res.json()) as {
      items?: { title?: string; link?: string; displayLink?: string; snippet?: string }[];
    };
    return (data.items ?? []).map((item, idx) => {
      const title = item.title?.trim() || 'Competition';
      return {
        id: `gcse-${idx}-${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16)}`,
        org: item.displayLink || 'Google Search',
        title,
        type: classifyType(`${title} ${item.snippet ?? ''}`),
        prize: 'See official listing',
        deadline: 'Live search result',
        team: 'Check rules',
        mode: 'Online / Hybrid',
        url: item.link || 'https://www.google.com',
        source: 'google-cse' as const,
        live: true,
      };
    });
  } catch {
    return [];
  }
}

function dedupe(items: Competition[]): Competition[] {
  const seen = new Set<string>();
  const out: Competition[] = [];
  for (const c of items) {
    const key = c.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 42);
    if (!key || seen.has(key)) { continue; }
    seen.add(key);
    out.push(c);
  }
  return out;
}

export async function refreshCompetitions(): Promise<CompetitionsSnapshot> {
  const [cf, dp, gn, cse] = await Promise.all([
    fetchCodeforces(),
    fetchDevpost(),
    fetchGoogleNewsRss(),
    fetchGoogleCse(),
  ]);

  const competitions = dedupe([...cse, ...dp, ...cf, ...gn, ...EVERGREEN]);
  const sources: Record<CompetitionSource, number> = {
    google: 0,
    'google-cse': 0,
    devpost: 0,
    codeforces: 0,
    curated: 0,
  };
  for (const c of competitions) { sources[c.source] += 1; }

  const now = Date.now();
  const snap: CompetitionsSnapshot = {
    competitions,
    lastFetchedAt: new Date(now).toISOString(),
    nextRefreshAt: new Date(now + CACHE_TTL_MS).toISOString(),
    sources,
  };
  g.__sylCompCache = snap;
  return snap;
}

export async function getCompetitions(forceRefresh = false): Promise<CompetitionsSnapshot> {
  const cached = g.__sylCompCache;
  if (!forceRefresh && cached && Date.now() < new Date(cached.nextRefreshAt).getTime()) {
    return cached;
  }
  return refreshCompetitions();
}
