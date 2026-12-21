/* ─── Arbeitnow Fetcher ───
 * API: https://www.arbeitnow.com/api/job-board-api
 * 100% Free public job API, zero API key required.
 */
import { type UnifiedJob, extractSkills, stripHtml } from '../types';

const BASE = 'https://www.arbeitnow.com/api/job-board-api';

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
}

interface ArbeitnowResponse {
  data: ArbeitnowJob[];
  links?: { next?: string | null };
}

export async function fetchArbeitnowJobs(): Promise<UnifiedJob[]> {
  const allJobs: UnifiedJob[] = [];
  const candidates: ArbeitnowJob[] = [];
  const seen = new Set<string>();
  let next: string | null = BASE;
  const signal = AbortSignal.timeout(25000);
  try {
    while (next) {
      const url: URL = new URL(next, BASE);
      if (url.origin + url.pathname !== BASE || seen.has(url.href) || seen.size >= 100) {
        throw new Error('Invalid Arbeitnow pagination.');
      }
      seen.add(url.href);
      const res = await fetch(url, {headers: {Accept:'application/json'}, signal, redirect:'error'});
      if (!res.ok) {throw new Error('Provider responded with status ' + res.status);}
      const data = await res.json() as ArbeitnowResponse;
      if (!Array.isArray(data.data)) {throw new Error('Invalid Arbeitnow response.');}
      candidates.push(...data.data);
      next = data.links?.next ?? null;
    }
    for (const job of candidates) {
      const desc = stripHtml(job.description || '');
      const skills = extractSkills(`${job.title} ${(job.tags || []).join(' ')} ${desc}`);
      const loc = job.remote ? `${job.location || 'Remote'} (Remote)` : job.location || 'Global';

      let jobType = 'Full time';
      const jt = (job.job_types || []).join(' ').toLowerCase();
      if (jt.includes('intern')) {jobType = 'Internship';}
      else if (jt.includes('part')) {jobType = 'Part time';}
      else if (jt.includes('contract')) {jobType = 'Contract';}

      let category = 'Engineering';
      const lower = `${job.title} ${(job.tags || []).join(' ')}`.toLowerCase();
      if (lower.includes('frontend') || lower.includes('react')) {category = 'Frontend';}
      else if (lower.includes('backend') || lower.includes('node') || lower.includes('python')) {category = 'Backend';}
      else if (lower.includes('devops') || lower.includes('cloud')) {category = 'DevOps & Cloud';}
      else if (lower.includes('data') || lower.includes('ai') || lower.includes('ml')) {category = 'Data & AI';}
      else if (lower.includes('design') || lower.includes('product')) {category = 'Design & Product';}

      allJobs.push({
        id: `arbeit-${job.slug}`,
        title: job.title,
        company: job.company_name || 'Tech Enterprise',
        companyLogo: null,
        location: loc,
        type: jobType,
        category,
        ctcLabel: 'See posting',
        skills,
        about: desc.slice(0, 1500) || `${job.company_name} is hiring for ${job.title}. Apply directly via their careers portal.`,
        applyUrl: job.url,
        source: 'arbeitnow',
        sourceName: 'Arbeitnow Global',
        postedAt: job.created_at ? new Date(job.created_at * 1000).toISOString() : new Date().toISOString(),
        isGovt: false,
        tags: [...(job.tags || []), ...(job.job_types || [])].filter(Boolean),
      });
    }
    console.log(`[Arbeitnow] Fetched ${allJobs.length} jobs`);
  } catch (err) {
    console.warn(`[Arbeitnow] Fetch failed: ${(err as Error).message}`);
    throw err;
  }
  return allJobs;
}

