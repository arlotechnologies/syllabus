'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { CompanyOpenings } from './OpeningCards';
import type { Startup } from './directory';
import { atOffice, type JobSnapshot } from './job-types';

const Map = dynamic(() => import('./StartupMap'), {
  ssr: false,
  loading: () => <div className="startup-map-loading" role="status">Loading office area…</div>,
});

export function OfficeMap({ company }: { company: Startup }) {
  return <div className="startup-map startup-profile-map"><Map records={[company]} selected={company} onSelect={() => {}} /></div>;
}

export function LiveCompanyOpenings({ company }: { company: Startup }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; data: JobSnapshot | null }>();

  useEffect(() => {
    const request = new AbortController();
    fetch('/api/startup-map/jobs', { signal: request.signal })
      .then((response) => {
        if (!response.ok) {throw new Error('Feed unavailable');}
        return response.json() as Promise<JobSnapshot>;
      })
      .then((data) => { if (!request.signal.aborted) {setResult({ attempt, data });} })
      .catch(() => { if (!request.signal.aborted) {setResult({ attempt, data: null });} });
    return () => request.abort();
  }, [attempt]);

  const snapshot = result?.attempt === attempt ? result.data : null;
  return <CompanyOpenings company={company} snapshot={snapshot} jobs={snapshot?.jobs.filter((job) => atOffice(job,company.slug)) ?? []}
    loading={result?.attempt !== attempt} onRetry={() => setAttempt(attempt + 1)} />;
}
