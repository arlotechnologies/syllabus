import { startups } from '@/components/startup-map/directory';
import { categories } from '@/components/startup-map/job-types';
import { getStartupJobs } from '@/lib/server/startup-jobs';
import type { UnifiedJob } from '../types';

const companies = new Map(startups.map(company => [company.slug, company]));

export async function fetchStartupJobs(previous: UnifiedJob[] = []): Promise<UnifiedJob[]> {
  const {jobs, feeds} = await getStartupJobs();
  if (!Object.values(feeds).some(status => status === 'available')) {
    throw new Error('Startup employer boards are unavailable.');
  }
  const retained = previous.filter(job => job.source === 'startup-map' &&
    Object.entries(feeds).some(([slug, status]) => status === 'unavailable' && job.id.startsWith('startup-' + slug + ':')));
  return [...retained, ...jobs.map((job): UnifiedJob => {
    const employer = companies.get(job.company);
    return {
      id: 'startup-' + job.id,
      title: job.title,
      company: employer?.name ?? job.company,
      companyLogo: employer?.website ? 'https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(new URL(employer.website).hostname) : null,
      location: job.location,
      type: job.remote ? 'Remote' : job.earlyCareer ? 'Early careers' : 'See posting',
      category: categories[job.category],
      ctcLabel: 'See posting',
      skills: [],
      about: employer?.description ?? '',
      applyUrl: job.applyUrl,
      source: 'startup-map',
      sourceName: 'Startup Map · ' + job.source,
      postedAt: '',
      isGovt: false,
      tags: ['Startup Map', categories[job.category]],
    };
  })];
}
