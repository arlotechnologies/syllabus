import { ArrowUpRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { officeBoard, categories, type JobSnapshot, type StartupJob } from './job-types';
import type { Startup } from './directory';
import { RoleIcon } from './RoleIcon';
import CompanyLogo from './CompanyLogo';

export function OpeningCard({ job, company }: { job: StartupJob; company?: Startup }) {
  return (
    <article className="startup-opening">
      <div>
        {company && <Link href={'/startup-map/' + company.slug} className="startup-opening-company"><CompanyLogo company={company} />{company.name}</Link>}
        <h3>{job.title}</h3>
        <p><MapPin size={14} aria-hidden="true" /> {job.location}</p>
        <div className="startup-tags"><span><RoleIcon role={job.category} />{categories[job.category]}</span>{job.earlyCareer && <span>Early careers</span>}{job.remote && <span>Remote</span>}<span>{job.source}</span></div>
      </div>
      <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" aria-label={'Apply for ' + job.title + ' on ' + job.source + ' (opens in a new tab)'}>
        Apply <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

export function CompanyOpenings({ company, snapshot, jobs, loading, onRetry }: {
  company: Startup;
  snapshot: JobSnapshot | null;
  jobs: StartupJob[];
  loading: boolean;
  onRetry?: () => void;
}) {
  const state = snapshot?.feeds[officeBoard(company.slug)];
  return (
    <div className="startup-company-openings">
      <h2>Open positions</h2>
      {loading && <p role="status">Checking employer listings…</p>}
      {!loading && !snapshot && <p>Openings could not load. {onRetry && <button className="startup-text-button" onClick={onRetry}>Retry</button>}</p>}
      {!loading && snapshot && !jobs.length && (
        <p>{state === 'available'
          ? snapshot.jobs.some((job) => job.company === company.slug) ? 'No openings match these filters.' : 'The connected board shows no matching roles.'
          : state === 'unavailable' ? 'This employer’s live board is temporarily unavailable.'
          : company.careers ? 'Check the employer’s careers page for openings.' : 'No connected job board for this company.'}</p>
      )}
      {jobs.slice(0, 4).map((job) => <OpeningCard key={job.id} job={job} />)}
      {jobs.length > 4 && <Link className="startup-text-button" href={'/startup-map/jobs?company=' + officeBoard(company.slug)}>See all company openings</Link>}
      {company.careers && <a className="startup-text-button" href={company.careers} target="_blank" rel="noopener noreferrer">Employer careers page <ArrowUpRight size={15} aria-hidden="true" /></a>}
    </div>
  );
}
