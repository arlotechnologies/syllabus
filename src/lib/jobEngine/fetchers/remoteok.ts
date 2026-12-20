/* ─── RemoteOK Fetcher ───
 * API: https://remoteok.com/api
 * 100% Free public API, no key required.
 */
import { type UnifiedJob, extractSkills, stripHtml } from '../types';

const BASE = 'https://remoteok.com/api';

interface ROKJob {
  id: string;
  position: string;
  company: string;
  company_logo: string | null;
  tags: string[];
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  url: string;
  apply_url: string;
  date: string;
}

export async function fetchRemoteOKJobs(): Promise<UnifiedJob[]> {
  const allJobs: UnifiedJob[] = [];
  try {
    const res = await fetch(BASE, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) { throw new Error('Provider responded with status ' + res.status); }

    const data = await res.json() as (ROKJob | Record<string, unknown>)[];
    // Skip the first element which is API legal/metadata notice
    for (let i = 1; i < data.length; i++) {
      const item = data[i] as ROKJob;
      if (!item.position || !item.company) {continue;}

      const desc = stripHtml(item.description || '');
      const skills = extractSkills(`${item.position} ${(item.tags || []).join(' ')} ${desc}`);
      
      let ctcLabel = 'Competitive';
      if (item.salary_min && item.salary_max) {
        ctcLabel = `$${(item.salary_min / 1000).toFixed(0)}k - $${(item.salary_max / 1000).toFixed(0)}k`;
      } else if (item.salary_min) {
        ctcLabel = `From $${(item.salary_min / 1000).toFixed(0)}k`;
      }

      allJobs.push({
        id: `rok-${item.id}`,
        title: item.position,
        company: item.company,
        companyLogo: item.company_logo || null,
        location: item.location || 'Remote (Worldwide)',
        type: 'Remote',
        category: (item.tags || [])[0] || 'Software Engineering',
        ctcLabel,
        skills: skills.length > 0 ? skills : ['Remote Work', 'Software Engineering'],
        about: desc.slice(0, 1500) || `${item.company} is hiring for ${item.position}. Apply directly through the portal.`,
        applyUrl: item.apply_url || item.url,
        source: 'remoteok',
        sourceName: 'RemoteOK',
        postedAt: item.date || new Date().toISOString(),
        isGovt: false,
        tags: item.tags || [],
      });
    }
    console.log(`[RemoteOK] Fetched ${allJobs.length} jobs`);
  } catch (err) {
    console.warn(`[RemoteOK] Fetch failed: ${(err as Error).message}`);
    throw err;
  }
  return allJobs;
}

