import { getJobCache } from '@/lib/jobEngine/cache';
import { publish } from '@/lib/server/bus';
import { dbReady, query } from '@/lib/server/db';
import { fail, json, readJson, withUser } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export type EngineInternship = {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: 'Remote' | 'On-site' | 'Hybrid';
  duration: string;
  stipend: string;
  stipendNum: number;
  domain: string;
  skills: string[];
  description: string;
  openings: number;
  deadline: string;
  ppoRate?: string;
  applyUrl?: string;
  source: string;
  postedAt: string;
};

type DbRow = {
  id: string;
  title: string;
  company: string;
  location: string;
  work_mode: 'Remote' | 'On-site' | 'Hybrid';
  duration: string;
  stipend: string;
  stipend_num: number;
  domain: string;
  skills: string[];
  description: string;
  openings: number;
  deadline: string;
  ppo_rate: string | null;
  apply_url: string | null;
  source: string;
  created_at: string;
};

function inferDomain(text: string): string {
  const t = text.toLowerCase();
  if (/(ai|ml|machine learning|llm|nlp|deep learning)/.test(t)) { return 'AI & ML'; }
  if (/(data|analytics|sql|tableau|power bi)/.test(t)) { return 'Data Science'; }
  if (/(design|ui|ux|figma|product design)/.test(t)) { return 'UI/UX Design'; }
  if (/(product|pm|marketing|growth|finance|business)/.test(t)) { return 'Product & Growth'; }
  return 'Software Development';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();
  const domain = searchParams.get('domain') ?? 'All';
  const workMode = searchParams.get('workMode') ?? 'All';

  const dbItems: EngineInternship[] = [];
  if (await dbReady()) {
    try {
      const rows = await query<DbRow>(
        `SELECT id, title, company, location, work_mode, duration, stipend, stipend_num, domain, skills, description, openings, deadline, ppo_rate, apply_url, source, created_at::text
           FROM internships ORDER BY created_at DESC LIMIT 100`,
      );
      for (const r of rows) {
        dbItems.push({
          id: r.id,
          title: r.title,
          company: r.company,
          location: r.location,
          workMode: r.work_mode,
          duration: r.duration,
          stipend: r.stipend,
          stipendNum: r.stipend_num,
          domain: r.domain,
          skills: Array.isArray(r.skills) ? r.skills : [],
          description: r.description,
          openings: r.openings,
          deadline: r.deadline,
          ppoRate: r.ppo_rate ?? undefined,
          applyUrl: r.apply_url ?? undefined,
          source: r.source,
          postedAt: r.created_at,
        });
      }
    } catch { /* fallback cleanly */ }
  }

  const liveItems: EngineInternship[] = [];
  try {
    const cache = await getJobCache();
    if (cache?.jobs) {
      for (const j of cache.jobs) {
        if (!/(intern|internship|trainee|apprentice)/i.test(`${j.title} ${j.type}`)) { continue; }
        const remote = /remote/i.test(`${j.location} ${j.type}`);
        liveItems.push({
          id: `live-${j.id}`,
          title: j.title,
          company: j.company,
          location: j.location || 'Remote',
          workMode: remote ? 'Remote' : 'Hybrid',
          duration: '3–6 Months',
          stipend: j.ctcLabel || 'Competitive Stipend',
          stipendNum: 25000,
          domain: inferDomain(`${j.title} ${j.skills.join(' ')}`),
          skills: j.skills.slice(0, 5),
          description: j.about || `${j.title} opportunity at ${j.company}.`,
          openings: 2,
          deadline: 'Rolling',
          applyUrl: j.applyUrl,
          source: j.sourceName || 'Live Feed',
          postedAt: j.postedAt,
        });
      }
    }
  } catch { /* optional */ }

  const combined = [...dbItems, ...liveItems].filter((item) => {
    if (domain !== 'All' && item.domain !== domain) { return false; }
    if (workMode !== 'All' && item.workMode !== workMode) { return false; }
    if (!q) { return true; }
    return `${item.title} ${item.company} ${item.domain} ${item.location} ${item.skills.join(' ')}`.toLowerCase().includes(q);
  });

  return json({
    internships: combined,
    meta: { total: combined.length, postedCount: dbItems.length, liveCount: liveItems.length },
  });
}

type PostBody = {
  title?: string;
  company?: string;
  location?: string;
  workMode?: 'Remote' | 'On-site' | 'Hybrid';
  duration?: string;
  stipend?: string;
  stipendNum?: number;
  domain?: string;
  skills?: string[];
  description?: string;
  openings?: number;
  deadline?: string;
  ppoRate?: string;
  applyUrl?: string;
};

export async function POST(request: Request) {
  const b = await readJson<PostBody>(request);
  if (!b?.title?.trim() || !b?.company?.trim()) {
    return fail('Enter an internship title and company name.', 400);
  }
  const title = b.title.trim().slice(0, 140);
  const company = b.company.trim().slice(0, 140);
  return withUser(async ({ session }) => {
    if (!['recruiter', 'placement-officer', 'hr', 'admin'].includes(session.role)) {
      return fail('Only recruiters, placement officers, HR, or admins can post internships.', 403);
    }
    const id = `int-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const workMode = b.workMode === 'On-site' || b.workMode === 'Hybrid' ? b.workMode : 'Remote';
    const skills = Array.isArray(b.skills) ? b.skills.filter((s): s is string => typeof s === 'string').slice(0, 12) : [];
    await query(
      `INSERT INTO internships (id, title, company, location, work_mode, duration, stipend, stipend_num, domain, skills, description, openings, deadline, ppo_rate, apply_url, source, posted_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15,'campus',$16)`,
      [
        id,
        title,
        company,
        (b.location ?? 'Remote').trim().slice(0, 100),
        workMode,
        (b.duration ?? '3 Months').trim().slice(0, 60),
        (b.stipend ?? '₹25,000 / mo').trim().slice(0, 60),
        Math.max(0, Math.round(Number(b.stipendNum ?? 25000) || 0)),
        (b.domain ?? 'Software Development').trim().slice(0, 80),
        JSON.stringify(skills),
        (b.description ?? '').trim().slice(0, 3000),
        Math.max(1, Math.min(500, Math.round(Number(b.openings ?? 1) || 1))),
        (b.deadline ?? 'Open').trim().slice(0, 60),
        (b.ppoRate ?? '80%').trim().slice(0, 20),
        (b.applyUrl ?? '').trim().slice(0, 500),
        session.email,
      ],
    );
    publish({ scope: 'shared', key: 'table:internships', version: Date.now(), by: session.email });
    return json({ ok: true, id }, 201);
  });
}
