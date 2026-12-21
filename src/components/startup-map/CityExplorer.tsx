'use client';

import { Building2, Bell, ChevronDown, MapPin, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Startup } from './directory';
import StartupExplorer from './StartupExplorer';

function metro(city = 'Hyderabad') {
  if (/^(Delhi|New Delhi|Noida|Gurgaon|Gurugram|Faridabad|Ghaziabad|Greater Noida)$/i.test(city)) {return 'Delhi NCR';}
  if (/^(Mumbai|Navi Mumbai|Thane|Bhiwandi|Kalyan)$/i.test(city)) {return 'Mumbai';}
  return city === 'Bangalore' ? 'Bengaluru' : city;
}

export default function CityExplorer({ companies }: { companies: Startup[] }) {
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const picker = useRef<HTMLDialogElement>(null);
  const alert = useRef<HTMLDialogElement>(null);
  const prompted = useRef(false);
  const counts = new Map<string, number>();
  for (const company of companies) {
    const place = metro(company.city);
    counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  const cities = [...counts.keys()].filter(label => label.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b));
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const target = companies.find(item => item.slug === query.get('company'));
    if (target) { setCity(metro(target.city)); }
    else { picker.current?.showModal(); }
  }, [companies]);
  useEffect(() => {
    if (!city || prompted.current) {return;}
    const timer = setTimeout(() => {
      if (!picker.current?.open) { alert.current?.showModal(); prompted.current = true; }
    }, 10000);
    return () => clearTimeout(timer);
  }, [city]);
  return <div className="metro-workspace">
    <header><h1>Startup Map</h1><button onClick={() => picker.current?.showModal()}><MapPin size={16} aria-hidden />{city || 'Choose city'}<ChevronDown size={15} aria-hidden /></button></header>
    <dialog ref={picker} aria-labelledby="metro-title" onCancel={event => { if (!city) {event.preventDefault();} }}>
      <h2 id="metro-title"><Building2 size={22} aria-hidden />Choose a city</h2>
      <label className="metro-search"><Search size={17} aria-hidden /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search cities" aria-label="Search cities" /></label>
      {!cities.length && <p>No cities match your search.</p>}
      <div className="metro-choices">{cities.map(label => <button key={label} onClick={() => {
        if (city && label !== city) {window.history.replaceState(null, '', location.pathname);}
        setSearch(''); setCity(label); picker.current?.close();
      }}>{label} · {counts.get(label)}</button>)}</div>
    </dialog>
    <dialog ref={alert} aria-labelledby="alert-title"><h2 id="alert-title"><Bell size={22} aria-hidden />Get startup job alerts</h2>
      <p>Choose your roles and experience level to receive matching openings.</p>
      <Link href="/startup-map/alerts">Set up alerts</Link> <button onClick={() => alert.current?.close()}>Maybe later</button>
    </dialog>
    {city && <StartupExplorer key={city} companies={companies.filter(company => metro(company.city) === city)} />}
  </div>;
}
