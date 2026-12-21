'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SourceMeta, UnifiedJob } from './types';

const PAGE_SIZE = 24;
interface JobPage {
  jobs: UnifiedJob[];
  pagination: { page: number; totalJobs: number; totalPages: number };
  meta: { totalInEngine: number; lastFetchedAt: string; sources: SourceMeta[] };
}

export function useJobFeed(query: string, enabled = true) {
  const [result, setResult] = useState<(JobPage & { query: string }) | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  const load = useCallback(async (page: number) => {
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    setPending(true);
    setError('');
    try {
      const params = new URLSearchParams(query);
      params.set('page', String(page));
      params.set('limit', String(PAGE_SIZE));
      const response = await fetch('/api/jobs?' + params, {signal: request.signal});
      if (!response.ok) {throw new Error('Jobs are temporarily unavailable.');}
      const data = await response.json() as JobPage;
      if (request.signal.aborted) {return;}
      setResult(previous => {
        const jobs = page > 1 && previous?.query === query
          ? [...new Map([...previous.jobs, ...data.jobs].map(job => [job.id, job])).values()]
          : data.jobs;
        return {...data, jobs, query};
      });
    } catch {
      if (!request.signal.aborted) {setError('Jobs could not load. Please try again.');}
    } finally {
      if (!request.signal.aborted) {setPending(false);}
    }
  }, [query]);

  useEffect(() => {
    if (enabled) {void load(1);}
    return () => active.current?.abort();
  }, [enabled, load]);

  const current = enabled && result?.query === query ? result : null;
  const page = current?.pagination.page ?? 0;
  return {
    jobs: current?.jobs ?? [],
    meta: current?.meta,
    total: current?.pagination.totalJobs ?? 0,
    loading: enabled && (pending || (!current && !error)),
    error: enabled ? error : '',
    hasMore: Boolean(current && page < current.pagination.totalPages),
    loadMore: () => load(page + 1),
    reload: () => load(1),
  };
}
