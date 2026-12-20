import { jobId } from '../jobId';
/* ─── Himalayas Fetcher ───
 * API: https://himalayas.app/jobs/api
 * 100% Free public JSON API, zero API key required.
 */
import { type UnifiedJob, extractSkills, stripHtml } from '../types';

const BASE = 'https://himalayas.app/jobs/api';

interface HimalayasJob {
  title: string;
  excerpt?: string;
  description?: string;
  companyName: string;
  companyLogo: string | null;
  employmentType?: string;
  minSalary?: number | null;
  maxSalary?: number | null;
  currency?: string;
  locationRestrictions?: string[];
  categories?: string[];
  pubDate?: string;
  applicationLink: string;
  guid: string;
}

interface HimalayasResponse {
  jobs: HimalayasJob[];
}

function formatSalary(min: number | null | undefined, max: number | null | undefined, currency?: string): string {
  if (!min && !max) {return 'Competitive';}
  const curr = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : (currency || '$');
  if (min && max) {return `${curr}${(min / 1000).toFixed(0)}k - ${curr}${(max / 1000).toFixed(0)}k`;}
  if (min) {return `From ${curr}${(min / 1000).toFixed(0)}k`;}
  return `Up to ${curr}${(max! / 1000).toFixed(0)}k`;
}

export async function fetchHimalayasJobs(): Promise<UnifiedJob[]> {
  const allJobs: UnifiedJob[] = [];
  try {
    const res = await fetch(`${BASE}?limit=50`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) { throw new Error('Provider responded with status ' + res.status); }

    const data = await res.json() as HimalayasResponse;
    for (const job of data.jobs || []) {
      const desc = stripHtml(job.description || job.excerpt || '');
      const skills = extractSkills(`${job.title} ${(job.categories || []).join(' ')} ${desc}`);
      const loc = (job.locationRestrictions || []).join(', ') || 'Remote (Worldwide)';

      let jobType = 'Full time';
      if (job.employmentType?.toLowerCase().includes('intern')) {jobType = 'Internship';}
      else if (job.employmentType?.toLowerCase().includes('contract')) {jobType = 'Contract';}
      else if (job.employmentType?.toLowerCase().includes('part')) {jobType = 'Part time';}

      allJobs.push({
        id: jobId('himalayas', job.applicationLink || job.guid),
        title: job.title,
        company: job.companyName || 'Tech Enterprise',
        companyLogo: job.companyLogo || null,
        location: loc,
        type: jobType,
        category: (job.categories || [])[0] || 'Software Engineering',
        ctcLabel: formatSalary(job.minSalary, job.maxSalary, job.currency),
        skills: skills.length > 0 ? skills : ['Software Development', 'Problem Solving'],
        about: desc.slice(0, 1500) || `${job.companyName} is hiring for ${job.title}. Apply directly via their application portal.`,
        applyUrl: job.applicationLink || job.guid,
        source: 'himalayas',
        sourceName: 'Himalayas Remote',
        postedAt: job.pubDate || new Date().toISOString(),
        isGovt: false,
        tags: job.categories || [],
      });
    }
    console.log(`[Himalayas] Fetched ${allJobs.length} jobs`);
  } catch (err) {
    console.warn(`[Himalayas] Fetch failed: ${(err as Error).message}`);
    throw err;
  }
  return allJobs;
}
