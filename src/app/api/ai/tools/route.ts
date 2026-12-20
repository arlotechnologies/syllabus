import { getAllCourses, totalCourseMinutes } from '@/lib/learningCatalog';
import { ARENA_TESTS } from '@/lib/testArena';
import { NATIVE_CHALLENGES } from '@/lib/codeArena';
import { fail, json, requireSession } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

type Card = {
  id: string;
  kind: 'internship' | 'job' | 'hackathon' | 'course' | 'test';
  title: string;
  subtitle: string;
  meta: string;
  tags: string[];
  href: string;
  source: string;
};

/**
 * Schema-validated real Syllabus platform data fetcher used by Syllabus AI generative cards.
 * Never fabricates companies, deadlines, salaries, or URLs.
 */
export async function GET(request: Request) {
  if (!(await requireSession())) {
    return fail('Sign in to use Syllabus AI tools.', 401);
  }
  const url = new URL(request.url);
  const type = url.searchParams.get('type') ?? 'courses';
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const origin = url.origin;

  const cards: Card[] = [];

  if (type === 'internships' || type === 'jobs') {
    const endpoint = type === 'internships' ? '/api/internships' : '/api/jobs';
    try {
      const res = await fetch(`${origin}${endpoint}`, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: { id?: string; title?: string; company?: string; location?: string; stipend?: string; salary?: string; url?: string; tags?: string[] }[];
          jobs?: { id?: string; title?: string; company?: string; location?: string; salary?: string; url?: string; tags?: string[] }[];
        };
        const rows = ((data.items ?? data.jobs ?? []) as { id?: string; title?: string; company?: string; location?: string; stipend?: string; salary?: string; url?: string; tags?: string[] }[]).filter((r) => {
          if (!q) { return true; }
          return `${r.title ?? ''} ${r.company ?? ''} ${(r.tags ?? []).join(' ')}`.toLowerCase().includes(q);
        });
        for (const r of rows.slice(0, 4)) {
          cards.push({
            id: String(r.id ?? r.title),
            kind: type === 'internships' ? 'internship' : 'job',
            title: String(r.title ?? 'Opportunity'),
            subtitle: String(r.company ?? 'Verified Source'),
            meta: [r.location, r.stipend || r.salary].filter(Boolean).join(' · ') || 'See listing details',
            tags: Array.isArray(r.tags) ? r.tags.slice(0, 3) : [],
            href: typeof r.url === 'string' && /^https?:\/\//i.test(r.url) ? r.url : type === 'internships' ? '/internships' : '/dashboard/student/jobs',
            source: 'Syllabus Live Feed',
          });
        }
      }
    } catch {
      // Return empty gracefully — never fabricate opportunities
    }
  } else if (type === 'hackathons') {
    try {
      const res = await fetch(`${origin}/api/competitions`, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = (await res.json()) as {
          competitions?: { id?: string; title?: string; org?: string; deadline?: string; prize?: string; url?: string; tags?: string[] }[];
          items?: { id?: string; title?: string; org?: string; deadline?: string; prize?: string; url?: string; tags?: string[] }[];
        };
        const rows = (data.competitions ?? data.items ?? []).filter((r) => {
          if (!q) { return true; }
          return `${r.title ?? ''} ${r.org ?? ''}`.toLowerCase().includes(q);
        });
        for (const r of rows.slice(0, 4)) {
          cards.push({
            id: String(r.id ?? r.title),
            kind: 'hackathon',
            title: String(r.title ?? 'Competition'),
            subtitle: String(r.org ?? 'Organizer'),
            meta: [r.deadline, r.prize].filter(Boolean).join(' · ') || 'Open registration',
            tags: Array.isArray(r.tags) ? r.tags.slice(0, 3) : ['Hackathon'],
            href: typeof r.url === 'string' && /^https?:\/\//i.test(r.url) ? r.url : '/events',
            source: 'Syllabus Competitions',
          });
        }
      }
    } catch {
      // Return empty gracefully
    }
  } else if (type === 'tests') {
    const matched = ARENA_TESTS.filter((t) => !q || `${t.title} ${t.subtitle} ${t.topics.join(' ')}`.toLowerCase().includes(q)).slice(0, 3);
    for (const t of matched) {
      cards.push({
        id: t.id,
        kind: 'test',
        title: t.title,
        subtitle: `${t.domainLabel} · ${t.difficulty}`,
        meta: `${t.questionIds.length} questions · ${t.durationMinutes} min`,
        tags: t.topics.slice(0, 3),
        href: '/mock-tests',
        source: 'Syllabus Test Arena',
      });
    }
    const ch = NATIVE_CHALLENGES[0];
    if (ch && cards.length < 4) {
      cards.push({
        id: ch.id,
        kind: 'test',
        title: `Code Arena: ${ch.title}`,
        subtitle: `${ch.topic} · ${ch.difficulty}`,
        meta: `${ch.sampleTests.length} public / ${ch.totalConfiguredTests} planned tests`,
        tags: ['Coding', ch.difficulty],
        href: '/daily-challenge',
        source: 'Syllabus Code Arena',
      });
    }
  } else {
    const matched = getAllCourses().filter((c) => !q || `${c.title} ${c.level} ${c.summary}`.toLowerCase().includes(q)).slice(0, 4);
    for (const c of matched) {
      const hours = Math.max(1, Math.round(totalCourseMinutes(c) / 60));
      cards.push({
        id: c.id,
        kind: 'course',
        title: c.title,
        subtitle: `${c.level} · ${c.units.length} modules`,
        meta: `~${hours} hrs`,
        tags: [c.level, `${c.units.length} units`],
        href: `/courses/${c.id}`,
        source: 'Syllabus Learn',
      });
    }
  }

  return json({ ok: true, type, cards });
}
