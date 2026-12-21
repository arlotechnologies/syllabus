'use client';

import { ArrowUpRight, BriefcaseBusiness, MapPin, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useJobFeed } from '@/lib/jobEngine/useJobFeed';

export default function PublicJobBoard() {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('all');
  const [sort, setSort] = useState('new');
  useEffect(() => {
    const timer = setTimeout(() => setQuery(draft.trim()), 250);
    return () => clearTimeout(timer);
  }, [draft]);
  const {jobs, loading, error, total, hasMore, loadMore, reload} = useJobFeed(new URLSearchParams({q: query, sector, sort}).toString());

  return (
    <main className="bg-[#f6f6fa] px-5 pb-24 pt-36 text-[#1b1731] sm:pt-44">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Find your next job</h1>
          <p className="mt-3 max-w-xl">Browse employer, government and remote openings. Apply through the original listing.</p>
          <Link href="/startup-map/jobs" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#5839ac]">Explore Startup Map jobs <ArrowUpRight size={16} aria-hidden /></Link>
        </header>
        <div className="flex flex-wrap gap-3 rounded-2xl border border-[#ddd9e9] bg-white p-4">
          <label className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-[#ddd9e9] px-3 focus-within:outline">
            <Search size={18} aria-hidden />
            <input type="search" aria-label="Search jobs" placeholder="Job title, company, skill or location" value={draft}
              onChange={event => setDraft(event.target.value)} className="min-h-11 w-full outline-none" maxLength={150} />
          </label>
          <select aria-label="Job source category" value={sector} onChange={event => setSector(event.target.value)} className="min-h-11 rounded-xl border border-[#ddd9e9] px-3">
            <option value="all">All roles</option><option value="startup">Startups</option><option value="tech">Technology employers</option><option value="remote">Remote</option><option value="govt">Government</option>
          </select>
          <select aria-label="Sort jobs" value={sort} onChange={event => setSort(event.target.value)} className="min-h-11 rounded-xl border border-[#ddd9e9] px-3">
            <option value="new">Newest</option><option value="az">Title A–Z</option>
          </select>
        </div>
        <p className="my-5 text-sm" role="status">{loading ? 'Loading jobs…' : error ? '' : jobs.length + ' of ' + total + ' jobs'}</p>
        {error && <p role="alert">{error} <button className="underline" onClick={() => void reload()}>Retry</button></p>}
        {!loading && !error && !jobs.length && <p>No jobs match these filters.</p>}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map(job => <article key={job.id} className="flex flex-col rounded-2xl border border-[#ddd9e9] bg-white p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><BriefcaseBusiness size={16} aria-hidden />{job.company}</p>
            <h2 className="text-xl font-semibold leading-snug">{job.title}</h2>
            <p className="mt-3 flex items-start gap-2 text-sm"><MapPin size={16} className="shrink-0" aria-hidden />{job.location}</p>
            <p className="my-3 text-sm text-[#5e5870]">{job.category} · {job.type}</p>
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-[#5839ac] px-4 py-2.5 font-semibold text-white">
              View posting <ArrowUpRight size={16} aria-hidden />
            </a>
          </article>)}
        </div>
        {hasMore && <button disabled={loading} type="button" onClick={() => void loadMore()} className="mx-auto mt-8 block rounded-full border border-[#5839ac] px-6 py-3 font-semibold text-[#5839ac] disabled:opacity-60">{loading ? 'Loading…' : 'Load more jobs'}</button>}
      </div>
    </main>
  );
}
