import { type JobCache, type JobSource, type UnifiedJob } from './types';
import { fetchArbeitnowJobs } from './fetchers/arbeitnow';
import { fetchFreeJobAlertJobs } from './fetchers/freejobalert';
import { fetchGreenhouseJobs } from './fetchers/greenhouse';
import { fetchHimalayasJobs } from './fetchers/himalayas';
import { fetchRemoteOKJobs } from './fetchers/remoteok';
import { fetchStartupJobs } from './fetchers/startup-map';
import { jobId } from './jobId';

export const TTL_MS = 12 * 60 * 60 * 1000;

function safeUrl(url: string) {
  try {
    const value = new URL(url);
    return value.protocol === 'http:' || value.protocol === 'https:' ? value.href : null;
  } catch {
    return null;
  }
}

export function normalizeJobs(jobs: UnifiedJob[]) {
  const known = new Map<string, UnifiedJob>();
  const urls = new Set<string>();
  for (const job of jobs) {
    const url = safeUrl(job.applyUrl);
    if (!url || !job.id || !job.title || !job.company || !Array.isArray(job.skills)) { continue; }
    const id = job.source === 'freejobalert' || job.source === 'himalayas' ? jobId(job.source, url) : job.id;
    if (!known.has(id) && !urls.has(url)) {
      known.set(id, { ...job, id, applyUrl: url });
      urls.add(url);
    }
  }
  return [...known.values()];
}

export async function aggregateAllJobs(previous: JobCache | null): Promise<JobCache> {
  const providers: { source: JobSource; label: string; fetch: () => Promise<UnifiedJob[]> }[] = [
    { source: 'greenhouse', label: 'Greenhouse', fetch: () => fetchGreenhouseJobs(previous?.jobs.filter((job) => job.source === 'greenhouse')) },
    { source: 'himalayas', label: 'Himalayas', fetch: fetchHimalayasJobs },
    { source: 'arbeitnow', label: 'Arbeitnow', fetch: fetchArbeitnowJobs },
    { source: 'remoteok', label: 'Remote OK', fetch: fetchRemoteOKJobs },
    { source: 'startup-map', label: 'Startup Map employers', fetch: () => fetchStartupJobs(previous?.jobs) },
    { source: 'freejobalert', label: 'FreeJobAlert', fetch: fetchFreeJobAlertJobs },
  ];
  const results = await Promise.allSettled(providers.map((provider) => provider.fetch()));
  if (results.every((result) => result.status === 'rejected')) { throw new Error('All job feeds are currently unavailable.'); }
  const now = new Date();
  const listings = results.map((result, index) => {
    const { source, label } = providers[index];
    const failure = result.status === 'rejected';
    const jobs = normalizeJobs(failure ? previous?.jobs.filter((job) => job.source === source) ?? [] : result.value);
    const last = previous?.sources.find((item) => item.source === source)?.fetchedAt;
    return { jobs, meta: { source, label, count: jobs.length, fetchedAt: failure ? last ?? '' : now.toISOString(),
      error: failure ? 'Source temporarily unavailable' : null } };
  });
  const jobs = normalizeJobs(listings.flatMap((listing) => listing.jobs));
  jobs.sort((a, b) => (Date.parse(b.postedAt) || 0) - (Date.parse(a.postedAt) || 0) || a.id.localeCompare(b.id));
  if (!jobs.length && previous?.jobs.length) { throw new Error('No fresh listings were returned. The previous feed was retained.'); }
  return {
    lastFetchedAt: now.toISOString(), nextRefreshAt: new Date(now.getTime() + TTL_MS).toISOString(),
    jobs, totalJobs: jobs.length, sources: listings.map((listing) => listing.meta),
  };
}
