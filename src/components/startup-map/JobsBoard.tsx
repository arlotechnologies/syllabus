'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { neighbourhoods, startups } from './directory';
import { categories, jobCollections, type JobSnapshot } from './job-types';
import { RoleIcon } from './RoleIcon';
import { OpeningCard } from './OpeningCards';

const companies = new Map(startups.map((company) => [company.slug, company]));
const pageSize = 24;

export function JobsBoard({ snapshot, initialCompany, category }: {
  snapshot: JobSnapshot; initialCompany: string; category?: keyof typeof jobCollections;
}) {
  const [search, setSearch] = useState('');
  const [company, setCompany] = useState(initialCompany);
  const [area, setArea] = useState('');
  const [role, setRole] = useState((category === 'freshers' || category === 'remote') ? '' : category ?? '');
  const [earlyCareer, setEarlyCareer] = useState(category === 'freshers');
  const [limit, setLimit] = useState(pageSize);
  const phrase = search.trim().toLowerCase();
  const matching = snapshot.jobs.filter((job) =>
    (!company || job.company === company) &&
    (!area || companies.get(job.company)?.area === area) &&
    (!role || job.category === role) &&
    (!earlyCareer || job.earlyCareer) &&
    (category !== 'remote' || job.remote) &&
    [job.title, job.location, companies.get(job.company)?.name].join(' ').toLowerCase().includes(phrase));
  const unavailable = Object.values(snapshot.feeds).filter((feed) => feed === 'unavailable').length;
  const live = Object.keys(snapshot.feeds).length - unavailable;
  const careers = company ? startups.filter((item) => item.slug === company && item.careers) : startups.filter((item) => item.careers);

  return (
    <div className="startup-content">
      <nav aria-label="Job categories" className="startup-category-links">
        <Link href="/startup-map/jobs" aria-current={category ? undefined : 'page'}><RoleIcon role="all" />All roles</Link>
        {Object.entries(jobCollections).map(([slug, label]) => (
          <Link key={slug} href={'/startup-map/jobs/category/' + slug} aria-current={category === slug ? 'page' : undefined}><RoleIcon role={slug} />{label}</Link>
        ))}
      </nav>
      <div className="startup-explorer startup-jobs-toolbar">
        <div className="startup-toolbar">
          <label className="startup-search"><Search size={18} aria-hidden="true" />
            <input type="search" value={search} maxLength={120} placeholder="Search by job title or company" aria-label="Search jobs"
              onChange={(event) => { setSearch(event.target.value); setLimit(pageSize); }} />
          </label>
          <div className="startup-filters">
            <label><span className="sr-only">Company</span><select value={company} onChange={(event) => { setCompany(event.target.value); setLimit(pageSize); }}>
              <option value="">All companies</option>{startups.filter((item) => item.slug in snapshot.feeds || item.slug === initialCompany).map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select></label>
            <label><span className="sr-only">Company neighbourhood</span><select value={area} onChange={(event) => { setArea(event.target.value); setLimit(pageSize); }}>
              <option value="">All neighbourhoods</option>{neighbourhoods.map((item) => <option key={item}>{item}</option>)}
            </select></label>
            <label><span className="sr-only">Role</span><select value={role} onChange={(event) => { setRole(event.target.value); setLimit(pageSize); }}>
              <option value="">All job types</option>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label className="startup-checkbox"><input type="checkbox" checked={earlyCareer} onChange={(event) => { setEarlyCareer(event.target.checked); setLimit(pageSize); }} /> Early careers</label>
          </div>
        </div>
      </div>
      <p className="startup-job-status" role="status">
        {live > 0 ? matching.length + (matching.length === 1 ? ' opening' : ' openings') + ' from connected employer boards' : 'Connected employer boards could not be checked.'}
        {unavailable > 0 && live > 0 && ' · ' + unavailable + (unavailable === 1 ? ' board unavailable' : ' boards unavailable')}
      </p>
      <div className="startup-job-grid">
        {matching.slice(0, limit).map((job) => <OpeningCard key={job.id} job={job} company={companies.get(job.company)} />)}
      </div>
      {matching.length > limit && <button className="startup-reset" onClick={() => setLimit(limit + pageSize)}>Show more openings</button>}
      {live > 0 && !matching.length && <div className="startup-empty">No verified openings match this view. {company && snapshot.feeds[company] !== 'available' ? 'Check the employer careers page below.' : 'Try a broader search or change the filters.'}</div>}
      {careers.length > 0 && <section className="startup-content-card">
        <h2>Employer careers pages</h2>
        <p>Check these pages for additional openings and remote eligibility.</p>
        <div className="startup-category-links">{careers.map((item) => <a key={item.slug} href={item.careers} target="_blank" rel="noopener noreferrer">{item.name}</a>)}</div>
      </section>}
    </div>
  );
}
