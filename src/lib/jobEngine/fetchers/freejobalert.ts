import { jobId } from '../jobId';
/* ─── FreeJobAlert Government / PSU Jobs Fetcher ───
 * Feed: https://www.freejobalert.com/feed/
 * 100% Free RSS Feed covering Central/State Government, Banks, Railways, PSUs, Defense, and Universities.
 */
import { type UnifiedJob, extractSkills, stripHtml } from '../types';

const FEED_URL = 'https://www.freejobalert.com/feed/';

export async function fetchFreeJobAlertJobs(): Promise<UnifiedJob[]> {
  const allJobs: UnifiedJob[] = [];
  try {
    const res = await fetch(FEED_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) { throw new Error('Provider responded with status ' + res.status); }

    const xml = await res.text();
    const items = xml.split('<item>').slice(1);

    for (let i = 0; i < Math.min(items.length, 50); i++) {
      const item = items[i];
      const titleMatch = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || item.match(/<title>(.*?)<\/title>/);
      const linkMatch = item.match(/<link>(.*?)<\/link>/);
      const descMatch = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || item.match(/<description>(.*?)<\/description>/);
      const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/);

      const rawTitle = titleMatch ? titleMatch[1].trim() : '';
      const link = linkMatch ? linkMatch[1].trim() : '';
      const desc = descMatch ? stripHtml(descMatch[1]) : '';
      const pubDate = pubDateMatch ? new Date(pubDateMatch[1]).toISOString() : new Date().toISOString();

      if (!rawTitle || !link) {continue;}

      // Extract organization/company from title (e.g. "BBAU Faculty Recruitment", "SECL Advisor")
      const titleParts = rawTitle.split(/Recruitment|Notification|–|-|Online|Offline/i);
      const org = titleParts[0]?.trim() || 'Govt of India / PSU';

      // Determine category
      let category = 'Government / PSU';
      const lower = rawTitle.toLowerCase();
      if (lower.includes('bank') || lower.includes('exim') || lower.includes('sbi')) {category = 'Banking & Finance';}
      else if (lower.includes('faculty') || lower.includes('professor') || lower.includes('teacher')) {category = 'Education & Research';}
      else if (lower.includes('railway') || lower.includes('rrb')) {category = 'Railways';}
      else if (lower.includes('engineer') || lower.includes('technical')) {category = 'Govt Engineering';}
      else if (lower.includes('medical') || lower.includes('health') || lower.includes('nurse')) {category = 'Healthcare';}

      const skills = extractSkills(`${rawTitle} ${desc}`);

      allJobs.push({
        id: jobId('freejobalert', link),
        title: rawTitle,
        company: org,
        companyLogo: null,
        location: 'All India (Govt / PSU)',
        type: 'Govt Recruitment',
        category,
        ctcLabel: 'Govt Pay Scale (7th CPC)',
        skills: skills.length > 0 ? skills : ['General Aptitude', 'Subject Knowledge', 'Public Service'],
        about: desc.slice(0, 1500) || `Official notification for ${rawTitle}. Check eligibility, dates, and submit applications directly on the official portal.`,
        applyUrl: link,
        source: 'freejobalert',
        sourceName: 'Government Job Portal (FreeJobAlert)',
        postedAt: pubDate,
        isGovt: true,
        tags: ['Govt Job', 'Sarkari', category],
      });
    }

    console.log(`[FreeJobAlert] Fetched ${allJobs.length} govt jobs`);
  } catch (err) {
    console.warn(`[FreeJobAlert] Fetch failed: ${(err as Error).message}`);
    throw err;
  }
  return allJobs;
}

