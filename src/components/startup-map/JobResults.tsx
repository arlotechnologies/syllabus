import { Suspense } from 'react';
import { startups } from './directory';
import { jobCollections } from './job-types';
import { JobsBoard } from './JobsBoard';
import { getStartupJobs } from '@/lib/server/startup-jobs';

type Category = keyof typeof jobCollections;

async function Results({ company, category }: { company?: string; category?: Category }) {
  const snapshot = await getStartupJobs();
  const initialCompany = startups.some((item) => item.slug === company) ? company ?? '' : '';
  return <JobsBoard key={initialCompany + ':' + (category ?? '')} snapshot={snapshot} initialCompany={initialCompany} category={category} />;
}

export function JobResults({ category, company }: { category?: Category; company?: string }) {
  const heading = category ? jobCollections[category] + ' jobs in Hyderabad' : 'Startup jobs in Hyderabad';
  return (
    <>
      <header className="startup-hero"><div>
        <div className="startup-eyebrow">Hyderabad hiring</div>
        <h1>{heading}</h1>
        <p>Explore openings from connected startup and technology employers. Applications go straight to the employer.</p>
      </div></header>
      <Suspense fallback={<div className="startup-content-card" role="status">Checking employer job boards…</div>}>
        <Results company={company} category={category} />
      </Suspense>
    </>
  );
}
