'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Bookmark, BriefcaseBusiness, List, Map as MapIcon, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { neighbourhoods, sectors, startups, type Startup } from './directory';

const Map = dynamic(() => import('./StartupMap'), {
  ssr: false,
  loading: () => <div className="startup-map-loading" role="status">Loading Hyderabad map…</div>,
});
const storageKey = 'syllabus-startup-map-saved';

function readFilters() {
  const query = new URLSearchParams(window.location.search);
  return {
    search: (query.get('q') ?? '').slice(0, 120),
    area: neighbourhoods.find((value) => value === query.get('area')) ?? '',
    sector: sectors.find((value) => value === query.get('sector')) ?? '',
    careers: query.get('careers') === '1',
    selected: startups.find((item) => item.slug === query.get('company'))?.slug ?? '',
  };
}
const initial = { search: '', area: '', sector: '', careers: false, selected: '' };

export default function StartupExplorer() {
  const [filters, setFilters] = useState(initial);
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [view, setView] = useState<'map' | 'list'>('map');
  const [ready, setReady] = useState(false);
  const { search, area, sector, careers, selected } = filters;

  useEffect(() => {
    const restore = () => setFilters(readFilters());
    restore();
    try {
      const items: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(items)) { setSaved(items.filter((item): item is string => typeof item === 'string')); }
    } catch { /* Browsing works without local storage. */ }
    setReady(true);
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    if (!ready) { return; }
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries({ q: search.trim(), area, sector, careers: careers ? '1' : '', company: selected })) {
      if (value) { url.searchParams.set(key, value); } else { url.searchParams.delete(key); }
    }
    if (url.href !== window.location.href) { window.history.replaceState(null, '', url); }
  }, [area, careers, ready, search, sector, selected]);

  const records = useMemo(() => {
    const query = search.trim().toLowerCase();
    return startups.filter((item) =>
      (!area || item.area === area) && (!sector || item.sector === sector) &&
      (!careers || item.careers) && (!savedOnly || saved.includes(item.slug)) &&
      [item.name, item.area, item.sector, item.description].join(' ').toLowerCase().includes(query));
  }, [area, careers, saved, savedOnly, search, sector]);
  const active = records.find((item) => item.slug === selected);
  const hasFilters = Boolean(area || careers || savedOnly || search || sector);
  const select = (slug: string) => setFilters((current) => ({ ...current, selected: slug }));
  const update = (next: Partial<typeof initial>) => setFilters((current) => ({ ...current, ...next, selected: '' }));

  function toggleSaved(slug: string) {
    const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep in-memory selection. */ }
  }

  return (
    <div className="startup-explorer">
      <div className="startup-toolbar">
        <label className="startup-search"><Search size={19} aria-hidden="true" />
          <input type="search" aria-label="Search startups" placeholder="Search by company, sector or area" value={search} maxLength={120}
            onChange={(event) => update({ search: event.target.value })} />
        </label>
        <div className="startup-filters">
          <label><span className="sr-only">Neighbourhood</span><select value={area} onChange={(event) => update({ area: event.target.value })}>
            <option value="">All neighbourhoods</option>{neighbourhoods.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          <label><span className="sr-only">Sector</span><select value={sector} onChange={(event) => update({ sector: event.target.value })}>
            <option value="">All sectors</option>{sectors.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          <label className="startup-checkbox"><input type="checkbox" checked={careers} onChange={(event) => update({ careers: event.target.checked })} /> Careers link</label>
          {hasFilters && <button type="button" className="startup-reset" onClick={() => { setFilters(initial); setSavedOnly(false); }}>Reset</button>}
        </div>
      </div>

      <div className="startup-results-bar">
        <span role="status"><SlidersHorizontal size={15} aria-hidden="true" /> {records.length} {records.length === 1 ? 'company' : 'companies'}</span>
        <div>
          <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Bookmark size={16} /> Saved {saved.length > 0 && saved.length}</button>
          <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><MapIcon size={16} /> Map</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={16} /> List</button>
        </div>
      </div>

      <div className="startup-layout" data-view={view}>
        {view === 'map' && <section className="startup-map" aria-label="Hyderabad map">
          <Map records={records} selected={active} onSelect={select} />
          {active && <aside className="startup-map-selection" aria-label="Selected startup">
            <div><strong>{active.name}</strong><span>{active.sector} · {active.area}</span></div>
            <Link href={'/startup-map/' + active.slug} aria-label={'View ' + active.name + ' profile'}><ArrowRight size={18} /></Link>
            <button type="button" aria-label="Clear map selection" onClick={() => select('')}><X size={17} /></button>
          </aside>}
        </section>}

        <section className="startup-directory" aria-label="Startup directory" data-lenis-prevent>
          {records.length === 0 && <div className="startup-empty">{savedOnly ? 'No saved companies match these filters.' : 'No companies match these filters.'}</div>}
          {records.map((item) => <StartupCard key={item.slug} item={item} active={active === item} saved={saved.includes(item.slug)}
            showMap={view === 'map'} onSelect={select} onSave={toggleSaved} />)}
        </section>
      </div>
      <p className="startup-map-note">Pins indicate neighbourhoods. Check company careers pages for current openings.</p>
    </div>
  );
}

function StartupCard({ item, active, saved, showMap, onSelect, onSave }: {
  item: Startup; active: boolean; saved: boolean; showMap: boolean;
  onSelect: (slug: string) => void; onSave: (slug: string) => void;
}) {
  return (
    <article className="startup-card" data-active={active}>
      <div className="startup-card-head">
        <span className="startup-monogram" data-color={item.color} aria-hidden="true">{item.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</span>
        <div><h2><Link href={'/startup-map/' + item.slug}>{item.name}</Link></h2><span>{item.sector}</span></div>
        <button type="button" className="startup-save" aria-label={saved ? 'Unsave ' + item.name : 'Save ' + item.name} aria-pressed={saved}
          onClick={() => onSave(item.slug)}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <p>{item.description}</p>
      <div className="startup-card-actions">
        {showMap ? <button type="button" onClick={() => onSelect(item.slug)} aria-pressed={active}><MapPin size={15} /> {item.area}</button>
          : <span><MapPin size={15} /> {item.area}</span>}
        {item.careers && <a href={item.careers} target="_blank" rel="noopener noreferrer"><BriefcaseBusiness size={15} /> Careers <ArrowUpRight size={13} /></a>}
      </div>
    </article>
  );
}
