'use client';
import { Bookmark, BookmarkCheck, Check, ExternalLink, LayoutGrid, List, PlayCircle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSynced } from '@/lib/sync';
import { CREATORS, INSTITUTIONS, SPOKEN, TOPICS, anyPlaylistUrl, channelUrl, playlistUrl, type Creator, type Institution } from './learningSources';
import { Card, Pill, cx } from './ui';

type Store = { saved: string[]; watched: string[] };
const KEY = 'syllabus-learning';
const chip = (on: boolean) => cx('text-tagline-3 cursor-pointer rounded-full border px-3.5 py-1.5 font-medium transition-colors', on ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 bg-white text-secondary/70 hover:border-primary-400');
const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

function Logo({ color, short }: { color: string; short: string }) {
  return <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-[12px] font-bold text-white" style={{ background: color }}>{short}</span>;
}
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const colorOf = (s: string) => `hsl(${[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360} 55% 42%)`;

/* ───────── YouTube playlists by creator ───────── */
export function PlaylistFinder() {
  const [store, setStore] = useSynced<Store>(KEY, { saved: [], watched: [] });
  const [topic, setTopic] = useState<string>('All');
  const [spoken, setSpoken] = useState<string>('All');
  const [q, setQ] = useState('');
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const [freeTopic, setFreeTopic] = useState('');
  const [freeSpoken, setFreeSpoken] = useState('English');
  const toggle = (k: 'saved' | 'watched', id: string) => setStore((s) => ({ ...s, [k]: s[k].includes(id) ? s[k].filter((x) => x !== id) : [...s[k], id] }));

  const list = useMemo(() => CREATORS.filter((c) =>
    (topic === 'All' || c.topics.includes(topic as never)) && (spoken === 'All' || c.spoken.includes(spoken as never)) && `${c.name} ${c.about} ${c.topics.join(' ')}`.toLowerCase().includes(q.toLowerCase())), [topic, spoken, q]);
  const topicsFor = (c: Creator) => (topic === 'All' ? c.topics : [topic]);
  const sp = (c: Creator) => (spoken !== 'All' && c.spoken.includes(spoken as never) ? spoken : c.spoken[0]);

  const TopicButtons = ({ c }: { c: Creator }) => (
    <div className="flex flex-wrap gap-1.5">
      {topicsFor(c).map((t) => {
        const id = `${c.id}:${t}`; const done = store.watched.includes(id);
        return (
          <span key={t} className={cx('text-tagline-3 inline-flex items-center overflow-hidden rounded-full border', done ? 'border-[#7bc31a] bg-ns-green-light' : 'border-stroke-3 bg-white')}>
            <button type="button" onClick={() => open(playlistUrl(c.name, t, sp(c)))} title={`Open ${c.name} ${t} playlists on YouTube`} className="inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 font-medium text-secondary hover:text-primary-600"><PlayCircle className="size-3.5" />{t}</button>
            <button type="button" aria-label={done ? `Unmark ${t} as watched` : `Mark ${t} as watched`} aria-pressed={done} onClick={() => toggle('watched', id)} className={cx('cursor-pointer border-l px-1.5 py-1', done ? 'border-[#7bc31a] text-[#3f8a00]' : 'border-stroke-3 text-secondary/40 hover:text-secondary')}><Check className="size-3.5" /></button>
          </span>);
      })}
    </div>);

  return (
    <div className="space-y-5">
      <Card className="space-y-3">
        <p className="text-tagline-1 text-secondary font-medium">Find a full-course playlist in any language</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" />
            <input value={freeTopic} onChange={(e) => setFreeTopic(e.target.value)} placeholder="Any topic, e.g. Flutter, Django, Spring Security" aria-label="Topic"
              className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
          <select aria-label="Spoken language" value={freeSpoken} onChange={(e) => setFreeSpoken(e.target.value)} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-2.5 outline-none">{SPOKEN.map((s) => <option key={s}>{s}</option>)}</select>
          <button type="button" disabled={!freeTopic.trim()} onClick={() => open(anyPlaylistUrl(freeTopic.trim(), freeSpoken))} className="text-tagline-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-secondary px-5 py-2.5 font-medium text-white hover:bg-primary-600 disabled:opacity-50"><ExternalLink className="size-4" /> Open playlists</button>
        </div>
        <p className="text-tagline-3">Opens YouTube with the playlist filter already on, so you land on full courses, not single videos.</p>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search creators" aria-label="Search creators" className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
          <div className="flex gap-1" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'cards'} onClick={() => setView('cards')} className={chip(view === 'cards')}><LayoutGrid className="inline size-3.5" /> Cards</button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')} className={chip(view === 'list')}><List className="inline size-3.5" /> List</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Spoken language">
          {['All', ...SPOKEN].map((s) => <button key={s} type="button" aria-pressed={spoken === s} onClick={() => setSpoken(s)} className={chip(spoken === s)}>{s === 'All' ? 'Any spoken language' : s}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
          {['All', ...TOPICS].map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={chip(topic === t)}>{t === 'All' ? 'All topics' : t}</button>)}
        </div>
        <p className="text-tagline-3">{list.length} creator{list.length === 1 ? '' : 's'} · {store.watched.length} playlist{store.watched.length === 1 ? '' : 's'} marked watched</p>
      </div>

      {list.length === 0 ? <Card className="py-12 text-center"><p className="text-tagline-1 text-secondary font-medium">No creators match</p><p className="mt-1">Try another topic or spoken language, or use the search box above for any topic.</p></Card>
        : view === 'cards' ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((c) => (
              <Card key={c.id} className="flex flex-col gap-3">
                <div className="flex items-start gap-3"><Logo color={colorOf(c.name)} short={initials(c.name)} />
                  <div className="min-w-0 flex-1"><p className="text-secondary font-semibold">{c.name}</p><p className="text-tagline-3">{c.about}</p></div>
                  <button type="button" aria-label={store.saved.includes(c.id) ? 'Remove from saved' : 'Save creator'} onClick={() => toggle('saved', c.id)} className="text-primary-500 cursor-pointer">{store.saved.includes(c.id) ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}</button></div>
                <div className="flex flex-wrap gap-1.5">{c.spoken.map((s) => <Pill key={s} tone="cyan">{s}</Pill>)}</div>
                <TopicButtons c={c} />
                <button type="button" onClick={() => open(channelUrl(c.name))} className="text-tagline-3 mt-auto inline-flex w-fit cursor-pointer items-center gap-1 font-semibold text-primary-600 hover:underline"><ExternalLink className="size-3.5" /> Open channel on YouTube</button>
              </Card>))}
          </div>
        ) : (
          <Card pad={false}><ul className="divide-stroke-4 divide-y">{list.map((c) => (
            <li key={c.id} className="flex flex-wrap items-start gap-3 p-4">
              <Logo color={colorOf(c.name)} short={initials(c.name)} />
              <div className="min-w-[200px] flex-1 space-y-2"><div className="flex flex-wrap items-center gap-2"><p className="text-secondary font-semibold">{c.name}</p>{c.spoken.map((s) => <Pill key={s} tone="cyan">{s}</Pill>)}</div><p className="text-tagline-3">{c.about}</p><TopicButtons c={c} /></div>
              <button type="button" onClick={() => open(channelUrl(c.name))} className="text-tagline-3 cursor-pointer font-semibold text-primary-600 hover:underline">Channel</button>
              <button type="button" aria-label="Save creator" onClick={() => toggle('saved', c.id)} className="text-primary-500 cursor-pointer">{store.saved.includes(c.id) ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}</button>
            </li>))}</ul></Card>)}
    </div>
  );
}

/* ───────── Institutional courses ───────── */
export function InstitutionCourses() {
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('All');
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const list = INSTITUTIONS.filter((i) => region === 'All' || i.region === region);
  const term = q.trim() || 'computer science';
  const Actions = ({ i }: { i: Institution }) => (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => open(i.url(term))} className="text-tagline-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 font-medium text-white hover:bg-primary-600"><Search className="size-3.5" /> {q.trim() ? `Search "${q.trim()}"` : 'Browse courses'}</button>
      <button type="button" onClick={() => open(i.home)} className="text-tagline-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 font-medium text-secondary hover:border-primary-400"><ExternalLink className="size-3.5" /> Website</button>
    </div>);
  return (
    <div className="space-y-5">
      <Card className="space-y-3">
        <p className="text-tagline-1 text-secondary font-medium">What do you want to learn?</p>
        <label className="relative block"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. machine learning, algorithms, databases" aria-label="Course topic" className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
        <div className="flex flex-wrap gap-2">{['Data structures', 'Machine learning', 'Databases', 'Operating systems', 'Web development', 'Cloud computing', 'Cyber security'].map((t) => <button key={t} type="button" onClick={() => setQ(t)} className={chip(q === t)}>{t}</button>)}</div>
        <p className="text-tagline-3">Each card below opens that institution&apos;s own catalogue for your topic.</p>
      </Card>
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'India', 'Global'].map((r) => <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className={chip(region === r)}>{r === 'All' ? 'All institutions' : r}</button>)}
        <div className="ml-auto flex gap-1" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'cards'} onClick={() => setView('cards')} className={chip(view === 'cards')}><LayoutGrid className="inline size-3.5" /> Cards</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')} className={chip(view === 'list')}><List className="inline size-3.5" /> List</button>
        </div>
      </div>
      {view === 'cards' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((i) => (
          <Card key={i.id} className="flex flex-col gap-3">
            <div className="flex items-start gap-3"><Logo color={i.color} short={i.short} /><div className="min-w-0 flex-1"><p className="text-secondary font-semibold">{i.name}</p><div className="mt-1 flex flex-wrap gap-1.5"><Pill tone="violet">{i.region}</Pill><Pill tone={i.cert === 'Free' ? 'green' : 'yellow'}>{i.cert}</Pill></div></div></div>
            <p className="text-tagline-3">{i.about}</p>
            <div className="mt-auto"><Actions i={i} /></div>
          </Card>))}</div>
      ) : (
        <Card pad={false}><ul className="divide-stroke-4 divide-y">{list.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-3 p-4"><Logo color={i.color} short={i.short} />
            <div className="min-w-[200px] flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-secondary font-semibold">{i.name}</p><Pill tone="violet">{i.region}</Pill><Pill tone={i.cert === 'Free' ? 'green' : 'yellow'}>{i.cert}</Pill></div><p className="text-tagline-3">{i.about}</p></div>
            <Actions i={i} /></li>))}</ul></Card>)}
    </div>
  );
}
