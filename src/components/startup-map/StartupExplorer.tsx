'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, SlidersHorizontal, Bookmark, BriefcaseBusiness, List, Map as MapIcon, MapPin, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { directoryValue, type Startup } from './directory';
import CompanyLogo from './CompanyLogo';
import { atOffice, categories, type JobSnapshot } from './job-types';
import { CompanyOpenings } from './OpeningCards';

const MapCanvas = dynamic(() => import('./StartupMap'), {
  ssr: false,
  loading: () => <div className="startup-map-loading" role="status">Loading city map…</div>,
});

const storageKey = 'syllabus-startup-map-saved';

function subscribeSaved(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(storageKey, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(storageKey, callback);
  };
}

let savedInMemory = '[]';

function savedSnapshot() {
  try { return localStorage.getItem(storageKey) ?? savedInMemory; }
  catch { return savedInMemory; }
}

function parseSaved(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}

const filterKeys = ['q', 'area', 'sector', 'stage', 'careers', 'hiring', 'role', 'experience', 'company'];
const queryChanged = 'syllabus-startup-query-changed';

function subscribeQuery(callback: () => void) {
  window.addEventListener(queryChanged, callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener(queryChanged, callback);
    window.removeEventListener('popstate', callback);
  };
}

function querySnapshot() {
  return window.location.search.slice(1);
}

function updateQuery(values: Record<string, string>, replace = false) {
  const url = new URL(window.location.href);
  Object.entries(values).forEach(([key, value]) => value ? url.searchParams.set(key, value) : url.searchParams.delete(key));
  if (url.href === window.location.href) {return;}
  if (replace) {window.history.replaceState(null, '', url);}
  else {window.history.pushState(null, '', url);}
  window.dispatchEvent(new Event(queryChanged));
}

export default function StartupExplorer({ companies: startups }: { companies: Startup[] }) {
  const sectors = useMemo(() => [...new Set(startups.map(item => item.sector))].sort(), [startups]);
  const stages = useMemo(() => [...new Set(startups.flatMap(item => item.stage ? [item.stage] : []))].sort(), [startups]);
  const neighbourhoods = useMemo(() => [...new Set(startups.map((company) => company.area))].sort(), [startups]);
  const routeQuery = useSearchParams();
  const serializedQuery = useSyncExternalStore(subscribeQuery, querySnapshot, () => routeQuery.toString());
  const query = useMemo(() => new URLSearchParams(serializedQuery), [serializedQuery]);
  const search = (query.get('q') ?? '').slice(0, 120);
  const area = directoryValue(neighbourhoods, query.get('area'));
  const sector = directoryValue(sectors, query.get('sector'));
  const stage = directoryValue(stages, query.get('stage'));
  const careers = query.get('careers') === '1';
  const hiring = query.get('hiring') === '1';
  const role = query.get('role') ?? '';
  const experience = query.get('experience') === 'fresher';
  const selected = query.get('company');
  const active = startups.find((item) => item.slug === selected);
  const selectionPanel = useRef<HTMLElement>(null);
  const selectionTrigger = useRef<HTMLElement | null>(null);
  const focusSelection = useRef(false);
  const savedData = useSyncExternalStore(subscribeSaved, savedSnapshot, () => '[]');
  const saved = useMemo(() => parseSaved(savedData), [savedData]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [view, setView] = useState<'map' | 'list'>('map');
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; data: JobSnapshot | null }>();
  const snapshot = result?.attempt === attempt ? result.data : null;
  const loading = result?.attempt !== attempt;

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

  const filteredJobs = useMemo(() => {
    const lookup = new Map<string, JobSnapshot['jobs']>();
    snapshot?.jobs.forEach((job) => {
      if (role && role !== job.category) {return;}
      if (experience && !job.earlyCareer) {return;}
      for (const slug of [job.company, 'india-paytm', 'india-dozee-2']) {
        if (!atOffice(job, slug)) {continue;}
        const group = lookup.get(slug) ?? [];
        group.push(job);
        lookup.set(slug, group);
      }
    });
    return lookup;
  }, [experience, role, snapshot]);

  const records = useMemo(() => {
    const words = search.trim().toLowerCase().split(/\s+/);
    return startups.filter((item) => {
      if ((area && item.area !== area) || (sector && item.sector !== sector) || (stage && item.stage !== stage)) {return false;}
      if ((careers && !item.careers) || (savedOnly && !saved.includes(item.slug))) {return false;}
      const openings = filteredJobs.get(item.slug) ?? [];
      if ((hiring || role || experience) && !openings.length) {return false;}
      const haystack = [item.name, item.area, item.sector, item.description, ...openings.map((job) => job.title)].join(' ').toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }, [area, careers, experience, filteredJobs, hiring, role, saved, savedOnly, search, sector, stage, startups]);

  const hasFilters = Boolean(area || careers || experience || hiring || role || savedOnly || search || sector || stage);
  const needsOpenings = Boolean(hiring || role || experience);
  const anyFeed = snapshot && Object.values(snapshot.feeds).includes('available');
  useEffect(() => {
    if (selected && focusSelection.current) {
      selectionPanel.current?.focus();
      focusSelection.current = false;
    }
  }, [selected]);

  function select(slug: string) {
    if (slug && slug !== selected) {
      selectionTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      focusSelection.current = true;
    }
    updateQuery({ company: slug });
    if (!slug && selectionTrigger.current?.isConnected) { selectionTrigger.current.focus(); }
  }
  const update = (key: string, value: string) => updateQuery({ [key]: value, company: '' }, key === 'q');

  function toggleSaved(slug: string) {
    const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
    savedInMemory = JSON.stringify(next);
    try { localStorage.setItem(storageKey, savedInMemory); } catch { /* Use memory when storage is blocked. */ }
    window.dispatchEvent(new Event(storageKey));
  }

  return (
    <div className="startup-explorer">
      <div className="startup-toolbar">
        <label className="startup-search"><Search size={19} aria-hidden="true" />
          <input type="search" aria-label="Search companies or roles" placeholder="Search companies, roles or areas" value={search} maxLength={120}
            onChange={(event) => update('q', event.target.value)} />
        </label>
        <label className="startup-checkbox"><input type="checkbox" checked={hiring} onChange={(event) => update('hiring', event.target.checked ? '1' : '')} /> Hiring now</label>
        {hasFilters && <button type="button" className="startup-reset" onClick={() => {
          updateQuery(Object.fromEntries(filterKeys.map((key) => [key, ''])));
          setSavedOnly(false);
        }}>Clear filters</button>}
      </div>
      <details className="startup-filter-panel" open={Boolean(area || sector || stage || role || experience || careers) || undefined}>
        <summary><SlidersHorizontal size={16} aria-hidden /> Company and job filters</summary>
        <div className="startup-filters">
          {[['Neighbourhood', 'area', area, neighbourhoods], ['Sector', 'sector', sector, sectors], ['Stage', 'stage', stage, stages]].map(([label, key, value, choices]) => (
            <label key={key as string}><span className="sr-only">{label}</span><select value={value as string} onChange={(event) => update(key as string, event.target.value)}>
              <option value="">{label}</option>{(choices as string[]).map((name) => <option key={name}>{name}</option>)}
            </select></label>
          ))}
          <label><span className="sr-only">Role</span><select value={role} onChange={(event) => update('role', event.target.value)}>
            <option value="">Role</option>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label><span className="sr-only">Experience</span><select value={experience ? 'fresher' : ''} onChange={(event) => update('experience', event.target.value)}>
            <option value="">Experience</option><option value="fresher">Early careers</option>
          </select></label>
          <label className="startup-checkbox"><input type="checkbox" checked={careers} onChange={(event) => update('careers', event.target.checked ? '1' : '')} /> Has careers link</label>
        </div>
      </details>

      <div className="startup-results-bar">
        <span role="status">{needsOpenings && loading ? 'Checking openings…' : records.length + (records.length === 1 ? ' company' : ' companies')}</span>
        <div>
          <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Bookmark size={16} aria-hidden="true" /> Saved {saved.length || null}</button>
          <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><MapIcon size={16} aria-hidden="true" /> Map</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={16} aria-hidden="true" /> List</button>
        </div>
      </div>

      <div className="startup-layout" data-view={view}>
        <div className="startup-map-column" hidden={view === 'list' && !active}>
          {view === 'map' && <section className="startup-map" aria-label="Startup office map">
            <MapCanvas records={records} selected={active} onSelect={select} />
          </section>}
          {active && <aside className="startup-selection-panel" tabIndex={-1} ref={selectionPanel} aria-label={active.name + ' details'}>
            <div className="startup-selection-heading">
              <CompanyLogo company={active} /><div><strong>{active.name}</strong><p>{active.sector} · {active.area}</p></div>
              <Link href={'/startup-map/' + active.slug} className="startup-text-button">Full profile <ArrowUpRight size={15} aria-hidden="true" /></Link>
              <button type="button" aria-label="Close company details" onClick={() => select('')}><X size={20} aria-hidden="true" /></button>
            </div>
            <CompanyOpenings company={active} snapshot={snapshot} jobs={filteredJobs.get(active.slug) ?? []} loading={loading} onRetry={() => setAttempt(attempt + 1)} />
          </aside>}
        </div>

        <section className="startup-directory" aria-label="Startup directory" data-lenis-prevent>
          {!records.length && <div className="startup-empty">
            {needsOpenings && loading ? 'Loading matching company openings.'
              : needsOpenings && !anyFeed ? 'The connected job boards could not be checked. Clear hiring filters to browse companies.'
              : savedOnly ? 'No saved companies match these filters.' : 'No companies match these filters.'}
          </div>}
          {records.map((item) => <StartupCard key={item.slug} item={item} active={active === item} saved={saved.includes(item.slug)}
            openingCount={filteredJobs.get(item.slug)?.length ?? 0} onSelect={select} onSave={toggleSaved} />)}
        </section>
      </div>
      <p className="startup-map-note">Pins indicate neighbourhoods. Hiring filters cover connected employer boards.</p>
    </div>
  );
}

function StartupCard({ item, active, saved, openingCount, onSelect, onSave }: {
  item: Startup; active: boolean; saved: boolean; openingCount: number;
  onSelect: (slug: string) => void; onSave: (slug: string) => void;
}) {
  return (
    <article className="startup-card" data-active={active}>
      <div className="startup-card-head">
        <CompanyLogo company={item} />
        <div><h2><Link prefetch={false} href={'/startup-map/' + item.slug}>{item.name}</Link></h2><span>{item.sector}{item.stage && ' · ' + item.stage}</span></div>
        <button type="button" className="startup-save" aria-label={saved ? 'Unsave ' + item.name : 'Save ' + item.name} aria-pressed={saved}
          onClick={() => onSave(item.slug)}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /></button>
      </div>
      {item.description && <p>{item.description}</p>}
      <div className="startup-card-actions">
        <span><MapPin size={15} aria-hidden="true" /> {item.area}</span>
        <button type="button" onClick={() => onSelect(item.slug)} aria-pressed={active}><BriefcaseBusiness size={15} aria-hidden="true" /> {openingCount ? openingCount + (openingCount === 1 ? ' opening' : ' openings') : 'View openings'}</button>
      </div>
    </article>
  );
}
