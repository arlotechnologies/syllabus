/* ─── Greenhouse ATS Fetcher ───
 * Public API: https://boards-api.greenhouse.io/v1/boards/{board}/jobs
 * ZERO authentication, ZERO payment, ZERO registration.
 * We maintain a curated list of Indian & top global tech companies.
 * Each company's Greenhouse board exposes all published jobs with direct apply links.
 */
import { type UnifiedJob, extractSkills, stripHtml } from '../types';

/* ─── Company Board Registry ───
 * To add a company: find their Greenhouse board slug from their careers page URL
 * e.g. https://job-boards.greenhouse.io/SLUG or https://boards.greenhouse.io/SLUG
 */
const BOARDS: { slug: string; company: string; india?: boolean }[] = [
  // Indian Tech Companies
  { slug: 'razorpaysoftwareprivatelimited', company: 'Razorpay', india: true },
  // Global Tech (many have India offices)
  { slug: 'gitlab', company: 'GitLab' },
  { slug: 'cloudflare', company: 'Cloudflare' },
  { slug: 'databricks', company: 'Databricks' },
  { slug: 'airbnb', company: 'Airbnb' },
  { slug: 'coinbase', company: 'Coinbase' },
  { slug: 'discord', company: 'Discord' },
  { slug: 'duolingo', company: 'Duolingo' },
  { slug: 'hashicorp', company: 'HashiCorp' },
  { slug: 'twitch', company: 'Twitch' },
];

const BASE = 'https://boards-api.greenhouse.io/v1/boards';

interface GHJob {
  id: number;
  title: string;
  absolute_url: string;
  location: { name: string };
  updated_at: string;
  departments: { name: string }[];
  offices: { name: string; location: string }[];
  content?: string;
}

function mapJob(job: GHJob, company: string): UnifiedJob {
  const desc = stripHtml(job.content || '');
  const skills = extractSkills(`${job.title} ${desc}`);
  const dept = job.departments?.[0]?.name || '';
  const loc = job.location?.name || 'Not specified';
  const lower = `${job.title} ${dept}`.toLowerCase();

  let type = 'Full time';
  if (lower.includes('intern')) {type = 'Internship';}
  else if (lower.includes('contract')) {type = 'Contract';}

  let category = 'Engineering';
  if (lower.includes('data') || lower.includes('analytics')) {category = 'Data & Analytics';}
  else if (lower.includes('design') || lower.includes('ux')) {category = 'Design';}
  else if (lower.includes('product') && !lower.includes('engineer')) {category = 'Product';}
  else if (lower.includes('devops') || lower.includes('sre') || lower.includes('infra')) {category = 'DevOps & Infra';}
  else if (lower.includes('machine learning') || lower.includes('ai ') || lower.includes('ml ')) {category = 'AI / ML';}
  else if (lower.includes('frontend') || lower.includes('front-end') || lower.includes('react')) {category = 'Frontend';}
  else if (lower.includes('backend') || lower.includes('back-end')) {category = 'Backend';}
  else if (lower.includes('mobile') || lower.includes('ios') || lower.includes('android')) {category = 'Mobile';}
  else if (lower.includes('security')) {category = 'Security';}
  else if (lower.includes('qa') || lower.includes('quality') || lower.includes('test')) {category = 'QA / Testing';}
  else if (dept) {category = dept;}

  return {
    id: `gh-${job.id}`,
    title: job.title,
    company,
    companyLogo: null,
    location: loc,
    type,
    category,
    ctcLabel: 'See posting',
    skills,
    about: desc.slice(0, 1500) || `${company} is hiring for ${job.title}. View the full description and apply directly.`,
    applyUrl: job.absolute_url,
    source: 'greenhouse',
    sourceName: `${company} Careers (Greenhouse)`,
    postedAt: job.updated_at || new Date().toISOString(),
    isGovt: false,
    tags: [dept, type, category].filter(Boolean),
  };
}

export async function fetchGreenhouseJobs(previous: UnifiedJob[] = []): Promise<UnifiedJob[]> {
  const allJobs: UnifiedJob[] = [];
  let successfulBoards = 0;
  for (let start = 0; start < BOARDS.length; start += 6) {
    const boards = BOARDS.slice(start, start + 6);
    const results = await Promise.allSettled(boards.map(async (board) => {
      const res = await fetch(`${BASE}/${board.slug}/jobs?content=true`, { signal: AbortSignal.timeout(7000) });
      if (res.status === 404) { return { jobs: [], reachable: false }; }
      if (!res.ok) { throw new Error('Board responded with status ' + res.status); }
      const data = await res.json() as { jobs: GHJob[] };
      return { jobs: data.jobs.map((job) => mapJob(job, board.company)), reachable: true };
    }));
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        if (result.value.reachable) { successfulBoards++; }
        allJobs.push(...result.value.jobs);
      } else {
        console.warn('[Greenhouse] Could not refresh ' + boards[index].company);
        allJobs.push(...previous.filter((job) => job.company === boards[index].company));
      }
    });
  }
  if (successfulBoards === 0) { throw new Error('Greenhouse availability could not be verified'); }
  return allJobs;
}
