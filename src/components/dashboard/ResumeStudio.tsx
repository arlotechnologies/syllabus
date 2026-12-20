'use client';
import { AlertTriangle, ArrowDown, ArrowUp, Award, BookmarkPlus, CheckCircle2, Copy, Download, Eye, EyeOff, FileText, FileUp, Flame, GitBranch, Globe, Loader2, Mic, Plus, Printer, RotateCcw, Share2, Sparkles, Trash2, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useSynced } from '@/lib/sync';
import { readFile } from '@/components/ai/files';
import { Ring } from './charts';
import {
  EMPTY_RESUME, RESUME_KEY, SAMPLE_RESUME, type CustomSection, type Resume, type TemplateId, bulletTips, lines, matchKeywords, newId, scoreLabel,
  scoreResume, scoreTone, skillList,
} from './atsEngine';
import { RESUME_SAMPLES } from './resumeSamplesData';
import { Empty, Field, downloadText, inputCls } from './pageKit';
import { Btn, Card, CardHeader, PageHeader, Pill, Progress, Tabs, cx } from './ui';

const TEMPLATES: { id: TemplateId; label: string; hint: string }[] = [
  { id: 'modern', label: 'Modern (ATS)', hint: 'ATS-standard single-column layout' },
  { id: 'classic', label: 'Classic (ATS)', hint: 'Traditional serif single-column' },
  { id: 'compact', label: 'Compact', hint: 'Dense single-column, fits more on 1 page' },
  { id: 'split', label: 'Split', hint: 'Sidebar with skills and contact' },
  { id: 'bold', label: 'Bold', hint: 'Colour banner header' },
];
const ACCENTS = ['#2563eb', '#864ffe', '#0f766e', '#1d4ed8', '#be123c', '#111827', '#c2410c'];
const FONTS = [
  { id: 'inter', label: 'Inter', css: "'Inter Tight', Inter, system-ui, sans-serif" },
  { id: 'jakarta', label: 'Plus Jakarta', css: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { id: 'roboto', label: 'Roboto', css: 'Roboto, system-ui, sans-serif' },
  { id: 'lato', label: 'Lato', css: 'Lato, system-ui, sans-serif' },
  { id: 'sourcesans', label: 'Source Sans', css: "'Source Sans 3', system-ui, sans-serif" },
  { id: 'georgia', label: 'Georgia', css: 'Georgia, serif' },
  { id: 'merriweather', label: 'Merriweather', css: 'Merriweather, Georgia, serif' },
  { id: 'playfair', label: 'Playfair', css: "'Playfair Display', Georgia, serif" },
  { id: 'mono', label: 'IBM Plex Mono', css: "'IBM Plex Mono', ui-monospace, monospace" },
];
const TRANSLATE_LANGS = ['Spanish', 'French', 'German', 'Hindi', 'Japanese', 'Portuguese'];
type Section = 'contact' | 'summary' | 'experience' | 'projects' | 'education' | 'skills' | 'extras' | 'layout' | 'ai';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'contact', label: 'Contact' }, { id: 'summary', label: 'Summary' }, { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' }, { id: 'education', label: 'Education' }, { id: 'skills', label: 'Skills' },
  { id: 'extras', label: 'Extras' }, { id: 'layout', label: 'Layout' }, { id: 'ai', label: 'AI Studio' },
];
const BASE_ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements', 'languages'];
const TITLES: Record<string, string> = { summary: 'Summary', experience: 'Experience', projects: 'Projects', education: 'Education', skills: 'Skills', certifications: 'Certifications', achievements: 'Achievements', languages: 'Languages' };
const PRESETS = ['Volunteering', 'Leadership', 'Publications', 'Open source', 'Awards', 'Hobbies', 'Positions of responsibility'];
const tabFor = (id: string): Section => (['summary', 'experience', 'projects', 'education', 'skills'].includes(id) ? (id as Section) : 'extras');

function useResume() {
  return useSynced<Resume>(RESUME_KEY, SAMPLE_RESUME);
}

/** Every section id in the order the student chose, with anything new appended. */
function orderOf(r: Resume): string[] {
  const all = [...BASE_ORDER, ...(r.custom ?? []).map((c) => c.id)];
  const saved = (r.order ?? []).filter((id) => all.includes(id));
  return [...saved, ...all.filter((id) => !saved.includes(id))];
}
const titleOf = (r: Resume, id: string) => TITLES[id] ?? (r.custom ?? []).find((c) => c.id === id)?.title ?? 'Section';

/* ───────── Live preview: the page that is printed or saved as PDF. Click a section to edit it. ───────── */
function Sheet({ r, onFit, onEdit }: { r: Resume; onFit?: (fits: boolean) => void; onEdit?: (s: Section) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current; if (el && onFit) { onFit(el.scrollHeight <= el.clientHeight + 2); } });
  const hidden = r.hidden ?? [];
  const contact = [r.email, r.phone, r.location, r.links].filter(Boolean);
  const t = r.template;
  const classic = t === 'classic'; const compact = t === 'compact'; const split = t === 'split'; const bold = t === 'bold';
  const head = (title: string, dark = false) => (
    <h3 className={cx('mt-3.5 mb-1.5 font-inherit text-[12px] font-bold tracking-wider uppercase', classic && 'border-b border-black/40 pb-0.5', !classic && !split && !bold && 'border-b pb-0.5', bold && 'border-l-4 pl-2')}
      style={classic ? undefined : dark ? { color: '#fff' } : { color: r.accent, borderColor: r.accent }}>{title}</h3>
  );
  const list = (items: string[]) => (<ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[10.5px] font-normal">{items.map((b, i) => <li key={i}>{b}</li>)}</ul>);

  /** One section's content, or null when it is empty or hidden. */
  const body = (id: string, dark = false): ReactNode => {
    if (hidden.includes(id)) { return null; }
    const head1 = (x: string) => head(x, dark);
    if (id === 'summary') { return r.summary.trim() ? <>{head1('Summary')}<div className="text-[10.5px] font-normal">{r.summary}</div></> : null; }
    if (id === 'experience') {
      const x = r.experience.filter((e) => e.role || e.company || e.bullets);
      return x.length ? <>{head1('Experience')}{x.map((e) => (<div key={e.id} className="mb-1.5"><div className="flex justify-between gap-2 text-[10.5px] font-semibold"><span>{[e.role, e.company].filter(Boolean).join(', ')}</span><span className="shrink-0 font-normal opacity-60">{e.period}</span></div>{list(lines(e.bullets))}</div>))}</> : null;
    }
    if (id === 'projects') {
      const x = r.projects.filter((p) => p.name || p.bullets);
      return x.length ? <>{head1('Projects')}{x.map((p) => (<div key={p.id} className="mb-1.5"><div className="text-[10.5px] font-semibold">{p.name}{p.tech && <span className="font-normal opacity-60"> ({p.tech})</span>}</div>{list(lines(p.bullets))}</div>))}</> : null;
    }
    if (id === 'education') {
      const x = r.education.filter((d) => d.school || d.degree);
      return x.length ? <>{head1('Education')}{x.map((d) => (<div key={d.id} className="mb-1 flex justify-between gap-2 text-[10.5px]"><span><b className="font-semibold">{d.degree}</b>{d.school && `, ${d.school}`}{d.score && ` · ${d.score}`}</span><span className="shrink-0 opacity-60">{d.period}</span></div>))}</> : null;
    }
    if (id === 'skills') { const x = skillList(r.skills); return x.length ? <>{head1('Skills')}<div className="text-[10.5px] font-normal">{x.join(dark ? ', ' : ' · ')}</div></> : null; }
    if (id === 'languages') { const x = skillList(r.languages ?? ''); return x.length ? <>{head1('Languages')}<div className="text-[10.5px] font-normal">{x.join(', ')}</div></> : null; }
    if (id === 'certifications' || id === 'achievements') { const x = lines(r[id] ?? ''); return x.length ? <>{head1(TITLES[id])}{list(x)}</> : null; }
    const c = (r.custom ?? []).find((s) => s.id === id);
    return c && lines(c.items).length ? <>{head1(c.title || 'Section')}{list(lines(c.items))}</> : null;
  };
  const wrap = (id: string, dark = false) => {
    const node = body(id, dark);
    return node ? <div key={id} onClick={() => onEdit?.(tabFor(id))} title="Click to edit" className="cursor-pointer rounded transition hover:bg-black/[0.04] print:hover:bg-transparent">{node}</div> : null;
  };

  const order = orderOf(r);
  const SIDE = ['skills', 'languages', 'certifications'];
  const paper = r.paper === 'letter' ? 'aspect-[8.5/11]' : 'aspect-[210/297]';
  const fontCss = FONTS.find((f) => f.id === r.font)?.css;
  const lh = r.lineHeight === 'tight' ? 'leading-[1.25]' : r.lineHeight === 'relaxed' ? 'leading-[1.6]' : compact ? 'leading-[1.3]' : 'leading-[1.4]';
  const pad = r.margin === 'compact' ? 'p-4' : r.margin === 'wide' ? 'p-9' : compact ? 'p-5' : 'p-7';
  const base = cx(paper, 'w-full overflow-hidden bg-white text-[#1a1a1a] shadow-2 ring-1 ring-black/5', classic && !fontCss && 'font-serif');
  const size = cx('text-[10.5px]', lh);
  const top = (
    <header onClick={() => onEdit?.('contact')} title="Click to edit" className={cx('cursor-pointer', classic && 'text-center')}>
      <h1 className="font-inherit text-[20px] font-bold leading-tight" style={classic ? undefined : { color: r.accent }}>{r.name || 'Your name'}</h1>
      {r.headline && <div className="text-[11.5px] font-medium opacity-75">{r.headline}</div>}
      {contact.length > 0 && <div className="mt-0.5 text-[10.5px] font-normal opacity-65">{contact.join('  |  ')}</div>}
    </header>
  );

  if (split) {
    return (
      <div ref={ref} id="resume-sheet" className={cx(base, size, 'flex')} style={fontCss ? { fontFamily: fontCss } : undefined}>
        <aside className="w-[34%] shrink-0 p-5 text-white" style={{ background: r.accent }}>
          <div onClick={() => onEdit?.('contact')} className="cursor-pointer" title="Click to edit">
            <h1 className="font-inherit text-[20px] leading-tight font-bold">{r.name || 'Your name'}</h1>
            {r.headline && <div className="mt-0.5 text-[11.5px] font-medium opacity-90">{r.headline}</div>}
            {contact.length > 0 && <div className="mt-3 space-y-1 text-[10.5px] font-normal opacity-90">{contact.map((c, i) => <div key={i} className="break-words">{c}</div>)}</div>}
          </div>
          {order.filter((id) => SIDE.includes(id)).map((id) => wrap(id, true))}
        </aside>
        <div className="min-w-0 flex-1 p-5 pt-3">{order.filter((id) => !SIDE.includes(id)).map((id) => wrap(id))}</div>
      </div>
    );
  }
  return (
    <div ref={ref} id="resume-sheet" className={cx(base, size, !bold && pad)} style={fontCss ? { fontFamily: fontCss } : undefined}>
      {bold ? (
        <header onClick={() => onEdit?.('contact')} title="Click to edit" className="cursor-pointer px-7 py-5 text-white" style={{ background: r.accent }}>
          <h1 className="font-inherit text-[20px] leading-tight font-bold">{r.name || 'Your name'}</h1>
          {r.headline && <div className="text-[11.5px] font-medium opacity-90">{r.headline}</div>}
          {contact.length > 0 && <div className="mt-1 text-[10.5px] font-normal opacity-85">{contact.join('  |  ')}</div>}
        </header>
      ) : top}
      <div className={cx(bold && 'px-7 pb-5')}>{order.map((id) => wrap(id))}</div>
    </div>
  );
}

function plainText(r: Resume) {
  const out: string[] = [r.name, r.headline, [r.email, r.phone, r.location, r.links].filter(Boolean).join(' | ')];
  const hidden = r.hidden ?? [];
  for (const id of orderOf(r)) {
    if (hidden.includes(id)) { continue; }
    const items: string[] = [];
    if (id === 'summary') { if (r.summary.trim()) { items.push(r.summary); } }
    else if (id === 'experience') { r.experience.forEach((e) => { if (e.role || e.company) { items.push(`${[e.role, e.company].filter(Boolean).join(', ')}  ${e.period}`, ...lines(e.bullets).map((b) => `- ${b}`)); } }); }
    else if (id === 'projects') { r.projects.forEach((p) => { if (p.name) { items.push(`${p.name}${p.tech ? ` (${p.tech})` : ''}`, ...lines(p.bullets).map((b) => `- ${b}`)); } }); }
    else if (id === 'education') { r.education.forEach((d) => { if (d.school || d.degree) { items.push(`${d.degree}, ${d.school} ${d.score}  ${d.period}`); } }); }
    else if (id === 'skills') { const x = skillList(r.skills); if (x.length) { items.push(x.join(', ')); } }
    else if (id === 'languages') { const x = skillList(r.languages ?? ''); if (x.length) { items.push(x.join(', ')); } }
    else if (id === 'certifications' || id === 'achievements') { items.push(...lines(r[id] ?? '').map((b) => `- ${b}`)); }
    else { items.push(...lines((r.custom ?? []).find((c) => c.id === id)?.items ?? '').map((b) => `- ${b}`)); }
    if (items.length) { out.push('', titleOf(r, id).toUpperCase(), ...items); }
  }
  return out.join('\n');
}

/** Tells the writer what to fix in each bullet, with no AI needed. */
function Tips({ text }: { text: string }) {
  const rows = lines(text).map((b, i) => ({ i, tips: bulletTips(b) })).filter((x) => x.tips.length).slice(0, 4);
  if (!rows.length) { return lines(text).length ? <p className="text-tagline-3 mt-1 text-[#3f8a00]">Every bullet reads well.</p> : null; }
  return <ul className="mt-2 space-y-1">{rows.map((x) => <li key={x.i} className="text-tagline-3 flex gap-1.5 text-[#a15c00]"><AlertTriangle className="mt-0.5 size-3.5 shrink-0" />Bullet {x.i + 1}: {x.tips.join('. ')}.</li>)}</ul>;
}

/** Rewrites text with Syllabus AI. Never asks it to invent numbers. */
async function askAI(prompt: string): Promise<string> {
  const res = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'resume', messages: [{ role: 'user', content: prompt }] }) });
  if (!res.ok || !res.body) { const j = (await res.json().catch(() => ({}))) as { error?: string }; throw new Error(j.error ?? 'The AI engine is not running.'); }
  const reader = res.body.getReader(); const dec = new TextDecoder(); let out = '';
  for (;;) { const { done, value } = await reader.read(); if (done) { break; } out += dec.decode(value, { stream: true }); }
  return out.trim();
}
const RULES = 'Keep every fact. Do NOT invent numbers, tools or employers. Where a number would help but is missing, write [add number]. No commentary.';

/** A first pass at turning pasted resume text into fields, without AI. */
function parseResume(text: string): Partial<Resume> {
  const out: Partial<Resume> = {};
  const rows = text.split('\n').map((l) => l.trim()).filter(Boolean);
  out.email = /[\w.+-]+@[\w-]+\.[\w.-]+/.exec(text)?.[0] ?? '';
  out.phone = /(\+?\d[\d\s().-]{8,}\d)/.exec(text)?.[1]?.trim() ?? '';
  out.links = [...new Set(text.match(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com)\/[\w\-./]+/gi) ?? [])].join(' · ');
  const nameLine = rows.find((l) => /^[A-Za-z][A-Za-z .'-]{3,40}$/.test(l) && l.split(' ').length <= 4);
  if (nameLine) { out.name = nameLine; }
  const STOP = /^(summary|profile|objective|experience|work|projects?|education|skills?|technical skills|certifications?|achievements?|awards|languages?)\b[:\s]*$/i;
  const grab = (title: RegExp) => {
    const i = rows.findIndex((l) => title.test(l)); if (i < 0) { return ''; }
    const body: string[] = [];
    for (let k = i + 1; k < rows.length && !STOP.test(rows[k]); k++) { body.push(rows[k]); }
    return body.join('\n');
  };
  const sk = grab(/^(technical )?skills?\b[:\s]*$/i); if (sk) { out.skills = sk.replace(/\n/g, ', '); }
  const sm = grab(/^(summary|profile|objective)\b[:\s]*$/i); if (sm) { out.summary = sm.replace(/\n/g, ' '); }
  const ce = grab(/^certifications?\b[:\s]*$/i); if (ce) { out.certifications = ce; }
  const ac = grab(/^(achievements?|awards)\b[:\s]*$/i); if (ac) { out.achievements = ac; }
  return out;
}

/* ───────── Builder ───────── */
type ResumeVersion = { id: string; name: string; updatedAt: string; resume: Resume };

export function ResumeBuilder() {
  const router = useRouter();
  const [r, setR, ready] = useResume();
  const [versions, setVersions] = useSynced<ResumeVersion[]>('syllabus-resume-versions', []);
  const [target] = useSynced<{ role: string; jd: string }>('syllabus-ats-target', { role: '', jd: '' });
  const [practiceDoc] = useSynced<{ solved?: number; streak?: number }>('syllabus-practice', {});
  const [compilerDoc] = useSynced<{ code?: Record<string, string> }>('syllabus-compiler', {});
  const [tab, setTab] = useState<Section>('contact');
  const [fits, setFits] = useState(true);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [versionName, setVersionName] = useState('');
  const [ghUser, setGhUser] = useState('');
  const [heatmap, setHeatmap] = useState(false);
  const [jdDraft, setJdDraft] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [grammarReport, setGrammarReport] = useState('');
  const [copiedCover, setCopiedCover] = useState(false);
  const [translateLang, setTranslateLang] = useState(TRANSLATE_LANGS[0]);
  const [translated, setTranslated] = useState('');
  const pick = useRef<HTMLInputElement>(null);
  const loadedSampleRef = useRef(false);
  const isEmptyResume = !r.name.trim() && !r.headline.trim() && !r.summary.trim() && !r.skills.trim()
    && r.experience.every((e) => !e.role.trim() && !e.company.trim() && !e.bullets.trim())
    && r.projects.every((p) => !p.name.trim() && !p.bullets.trim())
    && r.education.every((d) => !d.school.trim() && !d.degree.trim());
  const isSamplePreview = isEmptyResume || (r.name === SAMPLE_RESUME.name && r.email === SAMPLE_RESUME.email && r.summary === SAMPLE_RESUME.summary);
  const previewResume: Resume = isEmptyResume
    ? { ...SAMPLE_RESUME, template: r.template, accent: r.accent, paper: r.paper, font: r.font, lineHeight: r.lineHeight, margin: r.margin }
    : r;
  const ats = useMemo(() => scoreResume(previewResume), [previewResume]);
  const activeJd = jdDraft.trim() || target?.jd?.trim() || '';
  const kw = useMemo(() => (activeJd ? matchKeywords(r, activeJd) : null), [r, activeJd]);

  useEffect(() => {
    if (typeof window === 'undefined') { return; }
    const params = new URLSearchParams(window.location.search);
    const t = params.get('tab');
    const sampleId = params.get('sample');
    const tpl = params.get('template') as TemplateId | null;
    if (!loadedSampleRef.current) {
      loadedSampleRef.current = true;
      if (t === 'ai') { setTab('ai'); }
      if (sampleId) {
        const found = RESUME_SAMPLES.find((s) => s.id === sampleId);
        if (found) {
          setR({
            ...found.resume,
            ...(tpl && ['modern', 'classic', 'compact', 'split', 'bold'].includes(tpl) ? { template: tpl } : {}),
          });
          setNote(`Loaded "${found.roleTitle}" sample resume. Edit any section to customize it.`);
        }
      }
    }
    if (target?.jd && !jdDraft) { setJdDraft(target.jd); }
  }, [target?.jd, jdDraft, setR]);
  const order = orderOf(r);
  const set = <K extends keyof Resume>(k: K, v: Resume[K]) => setR((cur) => ({ ...cur, [k]: v }));
  const patch = <L extends 'experience' | 'projects' | 'education'>(list: L, id: string, p: Partial<Resume[L][number]>) =>
    setR((cur) => ({ ...cur, [list]: (cur[list] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...p } : x)) }) as Resume);
  const drop = (list: 'experience' | 'projects' | 'education', id: string) =>
    setR((cur) => ({ ...cur, [list]: (cur[list] as { id: string }[]).filter((x) => x.id !== id) }) as Resume);
  const text = (k: keyof Resume, label: string, ph = '', wide = false) => (
    <div className={wide ? 'sm:col-span-2' : ''}><Field label={label}><input className={inputCls} value={String(r[k] ?? '')} placeholder={ph} onChange={(e) => set(k, e.target.value as never)} /></Field></div>
  );
  const bulletsFor = (n: number) => `${n} bullet${n === 1 ? '' : 's'}`;
  const fixes = ats.checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight).slice(0, 3);

  const addCustom = (title: string) => {
    const t = title.trim(); if (!t) { return; }
    setR((cur) => ({ ...cur, custom: [...(cur.custom ?? []), { id: `c${newId()}`, title: t, items: '' }] }));
    setNewTitle('');
  };
  const patchCustom = (id: string, p: Partial<CustomSection>) => setR((cur) => ({ ...cur, custom: (cur.custom ?? []).map((c) => (c.id === id ? { ...c, ...p } : c)) }));
  const dropCustom = (id: string) => setR((cur) => ({ ...cur, custom: (cur.custom ?? []).filter((c) => c.id !== id), order: (cur.order ?? []).filter((x) => x !== id) }));
  const move = (id: string, d: -1 | 1) => setR((cur) => {
    const o = orderOf(cur); const i = o.indexOf(id); const j = i + d;
    if (i < 0 || j < 0 || j >= o.length) { return cur; }
    [o[i], o[j]] = [o[j], o[i]]; return { ...cur, order: o };
  });
  const toggle = (id: string) => setR((cur) => ({ ...cur, hidden: (cur.hidden ?? []).includes(id) ? (cur.hidden ?? []).filter((x) => x !== id) : [...(cur.hidden ?? []), id] }));

  const improve = async (id: string, current: string, kind: 'bullets' | 'summary', apply: (v: string) => void) => {
    if (!current.trim() || busy) { return; }
    setBusy(id); setNote('');
    try {
      const prompt = kind === 'bullets'
        ? `Rewrite these resume bullets to be stronger: start each with an action verb, be specific, one line each. ${RULES} Return only the bullets, one per line, no numbering.\n\n${current}`
        : `Rewrite this resume summary in 2 or 3 sentences (35 to 60 words). ${RULES} Return only the summary.\n\n${current}`;
      const out = await askAI(prompt);
      if (!out) { throw new Error('The AI returned nothing.'); }
      apply(kind === 'bullets' ? out.split('\n').map((l) => l.replace(/^[\s•\-*\d.)]+/, '').trim()).filter(Boolean).join('\n') : out.replace(/^["']|["']$/g, ''));
      setNote('Rewritten by AI. Check every line and fill in any [add number] with a real figure.');
    } catch (e) { setNote((e as Error).message); } finally { setBusy(''); }
  };
  const aiBtn = (id: string, current: string, kind: 'bullets' | 'summary', apply: (v: string) => void) => (
    <Btn size="sm" variant="ghost" onClick={() => void improve(id, current, kind, apply)}>{busy === id ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />} Improve with AI</Btn>
  );

  const importFile = async (f: File) => {
    setBusy('import'); setNote('');
    try {
      const a = await readFile(f);
      if (a.kind !== 'doc' || !a.text) { throw new Error('Choose a PDF, DOCX or text resume.'); }
      let got = parseResume(a.text) as Record<string, unknown>;
      try {
        const json = await askAI(`Extract this resume into JSON with keys: name, headline, email, phone, location, links, summary, skills (comma separated), certifications (one per line), achievements (one per line), languages, experience [{role, company, period, bullets (one per line)}], projects [{name, tech, bullets}], education [{school, degree, period, score}]. Only use what is in the text. Return JSON only.\n\n${a.text.slice(0, 12000)}`);
        const m = /\{[\s\S]*\}/.exec(json);
        if (m) { const ai = JSON.parse(m[0]) as Record<string, unknown>; got = { ...got, ...Object.fromEntries(Object.entries(ai).filter(([, v]) => (typeof v === 'string' ? v.trim() : Array.isArray(v) ? v.length : Boolean(v)))) }; }
      } catch { /* the AI engine is optional: the basic reader result is used */ }
      const wrap = <T extends { id: string }>(x: unknown, empty: T[]): T[] => (Array.isArray(x) && x.length ? x.map((i) => ({ ...(i as object), id: newId() }) as T) : empty);
      setR((cur) => ({
        ...cur, ...(got as Partial<Resume>),
        experience: wrap(got.experience, cur.experience), projects: wrap(got.projects, cur.projects), education: wrap(got.education, cur.education),
        skills: String(got.skills ?? cur.skills ?? ''), template: cur.template, accent: cur.accent, custom: cur.custom, order: cur.order, hidden: cur.hidden,
      }));
      setNote('Imported. Check each section, because reading a resume file is not perfect.');
    } catch (e) { setNote((e as Error).message); } finally { setBusy(''); }
  };

  const saveVersion = () => {
    const name = versionName.trim() || r.headline || `Version ${(versions?.length ?? 0) + 1}`;
    const entry: ResumeVersion = { id: newId(), name, updatedAt: new Date().toISOString().slice(0, 10), resume: r };
    setVersions((cur) => [entry, ...(cur ?? []).filter((v) => v.name !== name)].slice(0, 8));
    setVersionName('');
    setNote(`Saved resume version "${name}".`);
  };

  const importGitHub = async () => {
    const user = ghUser.trim().replace(/^@/, '');
    if (!user || busy) { return; }
    setBusy('github'); setNote('');
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=stars&per_page=5`);
      if (!res.ok) { throw new Error(`GitHub returned ${res.status} for "${user}".`); }
      const repos = (await res.json()) as { name: string; description: string | null; language: string | null; stargazers_count: number; fork: boolean }[];
      const top = repos.filter((x) => !x.fork).slice(0, 3);
      if (!top.length) { throw new Error(`No public non-fork repositories found for "${user}".`); }
      const newProjects: Resume['projects'] = top.map((repo) => ({
        id: newId(),
        name: repo.name,
        tech: repo.language || 'Open Source',
        bullets: [repo.description || `Built ${repo.name} repository`, repo.stargazers_count > 0 ? `Earned ${repo.stargazers_count} GitHub stars` : ''].filter(Boolean).join('\n'),
      }));
      const langs = top.map((x) => x.language).filter((x): x is string => Boolean(x));
      setR((cur) => ({
        ...cur,
        projects: [...cur.projects.filter((p) => p.name || p.bullets), ...newProjects],
        skills: [...new Set([...skillList(cur.skills), ...langs])].join(', '),
      }));
      setNote(`Imported ${top.length} project${top.length === 1 ? '' : 's'} from github.com/${user}.`);
      setGhUser('');
    } catch (e) { setNote((e as Error).message); } finally { setBusy(''); }
  };

  const practiceFromResume = () => {
    try {
      const ctx = {
        name: r.name,
        role: r.headline || target?.role || 'Software Engineer',
        skills: skillList(r.skills).slice(0, 10),
        projects: r.projects.filter((p) => p.name).map((p) => `${p.name}${p.tech ? ` (${p.tech})` : ''}`),
      };
      localStorage.setItem('syllabus-interview-resume', JSON.stringify(ctx));
    } catch { /* storage unavailable */ }
    router.push('/dashboard/student/mock-interview');
  };

  const shareFeedback = async () => {
    const summary = `Resume Review (${r.name || 'Candidate'} · ATS ${ats.score}/100)\n\n${plainText(r)}`;
    try {
      await navigator.clipboard.writeText(summary);
      setNote('Resume & ATS summary copied to clipboard for sharing.');
    } catch {
      downloadText(`${(r.name || 'resume').toLowerCase().replace(/\s+/g, '-')}-review.txt`, summary);
      setNote('Downloaded shareable resume review file.');
    }
  };

  const downloadDoc = () => {
    const el = document.getElementById('resume-sheet');
    const safeTitle = (r.name || 'Resume').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] ?? ch));
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${safeTitle}</title><style>body{font-family:Arial,sans-serif;color:#1a1a1a;font-size:11pt;line-height:1.4;}h1{font-size:18pt;margin:0 0 2pt;}h3{font-size:11pt;text-transform:uppercase;border-bottom:1px solid #cbd5e1;margin:12pt 0 4pt;padding-bottom:2pt;}ul{margin:2pt 0 6pt 16pt;padding:0;}li{margin-bottom:2pt;}</style></head><body>${el ? el.innerHTML : `<pre>${plainText(r)}</pre>`}</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(r.name || 'resume').toLowerCase().replace(/\s+/g, '-')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runAiStudio = async (task: 'tailor' | 'cover' | 'translate' | 'grammar') => {
    if (busy) { return; }
    setBusy(task); setNote('');
    const jd = jdDraft.trim() || target?.jd?.trim() || '';
    const baseResume = plainText(r).slice(0, 6000);
    try {
      if (task === 'tailor') {
        const out = await askAI(`Tailor a 3-sentence resume summary (40-65 words) for this candidate${jd ? ` targeting this job:\n${jd.slice(0, 2000)}` : ''}.\n${RULES}\nReturn only the summary.\n\nCandidate:\n${baseResume}`);
        if (out) { set('summary', out.replace(/^["']|["']$/g, '')); setNote('Summary tailored by AI.'); }
      } else if (task === 'cover') {
        const out = await askAI(`Write a concise, genuine 3-paragraph cover letter (180-230 words) for this candidate${jd ? ` applying to:\n${jd.slice(0, 2000)}` : ''}. Only use facts from the resume.\n\nCandidate:\n${baseResume}`);
        setCoverLetter(out);
      } else if (task === 'translate') {
        const out = await askAI(`Translate this resume into ${translateLang}. Keep section headings clear and preserve all numbers and company/tech names.\n\n${baseResume}`);
        setTranslated(out);
      } else if (task === 'grammar') {
        const localTips = [
          ...r.experience.flatMap((e) => lines(e.bullets).map((b) => ({ b, tips: bulletTips(b) }))),
          ...r.projects.flatMap((p) => lines(p.bullets).map((b) => ({ b, tips: bulletTips(b) }))),
        ].filter((x) => x.tips.length);
        const localSummary = localTips.length
          ? `Local bullet check (${localTips.length} bullet${localTips.length === 1 ? '' : 's'} can be stronger):\n` + localTips.slice(0, 4).map((x) => `• "${x.b.slice(0, 55)}..." → ${x.tips[0]}`).join('\n')
          : 'Local bullet check: all bullets start with action verbs and include measurable impact.';
        try {
          const out = await askAI(`Check this resume summary and bullets for grammar, clarity, and passive phrasing. List up to 5 concise, specific fixes.\n\n${baseResume}`);
          setGrammarReport(out ? `${localSummary}\n\nAI Grammar & Clarity:\n${out}` : localSummary);
        } catch {
          setGrammarReport(localSummary);
        }
      }
    } catch (e) { setNote((e as Error).message); } finally { setBusy(''); }
  };

  return (
    <div className="space-y-6">
      <style>{`@media print{body *{visibility:hidden!important}#resume-sheet,#resume-sheet *{visibility:visible!important}#resume-sheet{position:absolute;inset:0 auto auto 0;width:100%;height:auto!important;overflow:visible!important;aspect-ratio:auto!important;box-shadow:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:${r.paper === 'letter' ? 'letter' : 'A4'};margin:0}}`}</style>
      <PageHeader title="Resume builder" badge="ATS-ready" sub="Edit on the left or click any part of the page. Five themes, 9 fonts, A4 or US Letter, AI Studio & one-click PDF."
        actions={<div className="flex flex-wrap gap-2">
          <input ref={pick} type="file" hidden accept=".pdf,.docx,.txt,.md" onChange={(e) => { const f = e.target.files?.[0]; if (f) { void importFile(f); } e.target.value = ''; }} />
          <Btn variant="ghost" onClick={() => pick.current?.click()}>{busy === 'import' ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />} Import resume</Btn>
          <Btn variant="ghost" onClick={() => setR(SAMPLE_RESUME)}><Sparkles className="size-4" /> Load sample</Btn>
          <Btn variant="ghost" onClick={() => { if (window.confirm('Clear the whole resume?')) { setR(EMPTY_RESUME); } }}><RotateCcw className="size-4" /> Clear</Btn>
          <Btn variant="ghost" onClick={() => downloadText('resume.txt', plainText(r))}><FileText className="size-4" /> Plain text</Btn>
          <Btn variant="ghost" onClick={downloadDoc}><Download className="size-4" /> Export DOC</Btn>
          <Btn variant="ghost" onClick={() => downloadText('resume.json', JSON.stringify(r, null, 2))}><Download className="size-4" /> JSON</Btn>
          <Btn variant="ghost" onClick={() => void shareFeedback()}><Share2 className="size-4" /> Share</Btn>
          <Btn onClick={() => window.print()}><Printer className="size-4" /> Save as PDF</Btn></div>} />
      {note && <Card><p className="text-tagline-2 text-secondary" role="status">{note}</p></Card>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="space-y-4">
          <Card>
            <Tabs tabs={SECTIONS} value={tab} onChange={setTab} />
            <p className="text-tagline-3 mt-4 mb-2 font-semibold tracking-wide text-secondary uppercase">Theme</p>
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Resume theme">
              {TEMPLATES.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={r.template === t.id} onClick={() => set('template', t.id)} title={t.hint}
                  className={cx('cursor-pointer rounded-xl border p-1.5 text-center transition', r.template === t.id ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200' : 'border-stroke-3 hover:border-primary-300')}>
                  <Thumb id={t.id} accent={r.accent} /><span className="text-tagline-3 mt-1 block font-medium">{t.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Accent colour and font">
              <span className="text-tagline-3 mr-1">Colour</span>
              {ACCENTS.map((c) => (
                <button key={c} type="button" aria-label={`Accent ${c}`} aria-pressed={r.accent === c} onClick={() => set('accent', c)}
                  className={cx('size-6 cursor-pointer rounded-full ring-offset-2 transition', r.accent === c && 'ring-2 ring-secondary')} style={{ background: c }} />
              ))}
              <label className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-full border border-stroke-3 px-2 py-0.5 text-[11px] font-medium text-secondary">
                <span>Custom</span>
                <input type="color" aria-label="Custom accent colour" value={r.accent} onChange={(e) => set('accent', e.target.value)} className="size-4 cursor-pointer border-0 bg-transparent p-0" />
              </label>
              <select aria-label="Resume font" value={r.font ?? 'inter'} onChange={(e) => set('font', e.target.value)} className="text-tagline-3 ml-auto cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-1 font-medium text-secondary outline-none">
                {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </select>
            </div>
            {/* Multi-version resume manager */}
            <div className="mt-4 border-t border-stroke-4 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <input className="text-tagline-3 flex-1 min-w-[140px] rounded-full border border-stroke-3 px-3 py-1.5 outline-none focus:border-blue-500" value={versionName} placeholder="Save version as (e.g. Backend SDE)..." onChange={(e) => setVersionName(e.target.value)} />
                <Btn size="sm" variant="outline" onClick={saveVersion}><BookmarkPlus className="size-3.5" /> Save version</Btn>
              </div>
              {versions && versions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {versions.map((v) => (
                    <span key={v.id} className="inline-flex items-center gap-1 rounded-full border border-stroke-3 bg-background-2 px-2.5 py-0.5 text-[11px]">
                      <button type="button" onClick={() => { setR(v.resume); setNote(`Loaded "${v.name}".`); }} className="cursor-pointer font-medium text-secondary hover:text-blue-600">{v.name}</button>
                      <button type="button" aria-label={`Delete ${v.name}`} onClick={() => setVersions((cur) => (cur ?? []).filter((x) => x.id !== v.id))} className="cursor-pointer text-secondary/40 hover:text-red-600">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {!ready ? <Empty title="Loading your resume..." /> : (
            <Card>
              {tab === 'contact' && (<><CardHeader title="Contact" sub="Plain text only. ATS parsers read this block first." />
                <div className="grid gap-4 sm:grid-cols-2">
                  {text('name', 'Full name', 'Arjun Mehta')}{text('headline', 'Headline', 'Full Stack Developer')}
                  {text('email', 'Email', 'you@example.com')}{text('phone', 'Phone', '+91 98765 43210')}
                  {text('location', 'Location', 'Hyderabad, India')}{text('links', 'Links', 'linkedin.com/in/you · github.com/you')}</div></>)}

              {tab === 'summary' && (<><CardHeader title="Summary" sub="Two or three sentences: who you are, what you build, one number that proves it." action={aiBtn('summary', r.summary, 'summary', (v) => set('summary', v))} />
                <Field label="Summary" hint={`${r.summary.split(/\s+/).filter(Boolean).length} words. Aim for 25 to 70.`}>
                  <textarea rows={6} className={inputCls} value={r.summary} onChange={(e) => set('summary', e.target.value)} /></Field></>)}

              {tab === 'experience' && (<><CardHeader title="Experience" sub="One bullet per line. Start with a verb and include a number." action={<Btn size="sm" variant="ghost" onClick={() => set('experience', [...r.experience, { id: newId(), role: '', company: '', period: '', bullets: '' }])}><Plus className="size-4" /> Add</Btn>} />
                <div className="space-y-4">{r.experience.map((e) => (
                  <div key={e.id} className="space-y-3 rounded-2xl border border-stroke-3 p-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Role"><input className={inputCls} value={e.role} onChange={(x) => patch('experience', e.id, { role: x.target.value })} /></Field>
                      <Field label="Company"><input className={inputCls} value={e.company} onChange={(x) => patch('experience', e.id, { company: x.target.value })} /></Field>
                      <Field label="Period"><input className={inputCls} placeholder="May 2026 - Jul 2026" value={e.period} onChange={(x) => patch('experience', e.id, { period: x.target.value })} /></Field></div>
                    <Field label="Bullets" hint={`${bulletsFor(lines(e.bullets).length)}. Try: Built X, improving Y by Z%.`}><textarea rows={5} className={inputCls} value={e.bullets} onChange={(x) => patch('experience', e.id, { bullets: x.target.value })} /></Field>
                    <Tips text={e.bullets} />
                    <div className="flex flex-wrap gap-2">{aiBtn(`e${e.id}`, e.bullets, 'bullets', (v) => patch('experience', e.id, { bullets: v }))}
                      {r.experience.length > 1 && <Btn size="sm" variant="ghost" onClick={() => drop('experience', e.id)}><Trash2 className="size-4" /> Remove</Btn>}</div>
                  </div>))}</div></>)}

              {tab === 'projects' && (<><CardHeader title="Projects" sub="Great for freshers. Name the stack and the result, or import from GitHub." action={<Btn size="sm" variant="ghost" onClick={() => set('projects', [...r.projects, { id: newId(), name: '', tech: '', bullets: '' }])}><Plus className="size-4" /> Add</Btn>} />
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-stroke-3 bg-background-2 p-3">
                  <GitBranch className="size-4 text-secondary" />
                  <input className="text-tagline-3 flex-1 min-w-[160px] rounded-full border border-stroke-3 bg-white px-3 py-1.5 outline-none focus:border-blue-500" value={ghUser} placeholder="GitHub username (auto-import top repos)" onChange={(e) => setGhUser(e.target.value)} />
                  <Btn size="sm" variant="outline" disabled={!ghUser.trim() || Boolean(busy)} onClick={() => void importGitHub()}>{busy === 'github' ? <Loader2 className="size-3.5 animate-spin" /> : 'Import repos'}</Btn>
                </div>
                <div className="space-y-4">{r.projects.map((p) => (
                  <div key={p.id} className="space-y-3 rounded-2xl border border-stroke-3 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Project name"><input className={inputCls} value={p.name} onChange={(x) => patch('projects', p.id, { name: x.target.value })} /></Field>
                      <Field label="Tech stack"><input className={inputCls} value={p.tech} onChange={(x) => patch('projects', p.id, { tech: x.target.value })} /></Field></div>
                    <Field label="Bullets" hint="One per line."><textarea rows={4} className={inputCls} value={p.bullets} onChange={(x) => patch('projects', p.id, { bullets: x.target.value })} /></Field>
                    <Tips text={p.bullets} />
                    <div className="flex flex-wrap gap-2">{aiBtn(`p${p.id}`, p.bullets, 'bullets', (v) => patch('projects', p.id, { bullets: v }))}
                      {r.projects.length > 1 && <Btn size="sm" variant="ghost" onClick={() => drop('projects', p.id)}><Trash2 className="size-4" /> Remove</Btn>}</div>
                  </div>))}</div></>)}

              {tab === 'education' && (<><CardHeader title="Education" action={<Btn size="sm" variant="ghost" onClick={() => set('education', [...r.education, { id: newId(), school: '', degree: '', period: '', score: '' }])}><Plus className="size-4" /> Add</Btn>} />
                <div className="space-y-4">{r.education.map((d) => (
                  <div key={d.id} className="space-y-3 rounded-2xl border border-stroke-3 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Degree"><input className={inputCls} value={d.degree} onChange={(x) => patch('education', d.id, { degree: x.target.value })} /></Field>
                      <Field label="College"><input className={inputCls} value={d.school} onChange={(x) => patch('education', d.id, { school: x.target.value })} /></Field>
                      <Field label="Years"><input className={inputCls} value={d.period} onChange={(x) => patch('education', d.id, { period: x.target.value })} /></Field>
                      <Field label="CGPA or percentage"><input className={inputCls} value={d.score} onChange={(x) => patch('education', d.id, { score: x.target.value })} /></Field></div>
                    {r.education.length > 1 && <Btn size="sm" variant="ghost" onClick={() => drop('education', d.id)}><Trash2 className="size-4" /> Remove</Btn>}
                  </div>))}</div></>)}

              {tab === 'skills' && (<><CardHeader title="Skills" sub="Separate with commas. Use the exact names job posts use." />
                <Field label="Skills" hint={`${skillList(r.skills).length} skills`}><textarea rows={5} className={inputCls} value={r.skills} onChange={(e) => set('skills', e.target.value)} /></Field>
                {kw && kw.missing.length > 0 && (
                  <div className="mt-4"><p className="text-tagline-3 mb-2">Missing for {target.role || 'your target job'}. Add only what you can speak to:</p>
                    <div className="flex flex-wrap gap-2">{kw.missing.slice(0, 10).map((k) => (
                      <button key={k} type="button" onClick={() => set('skills', [...skillList(r.skills), k].join(', '))} className="text-tagline-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-medium text-primary-800 hover:bg-primary-100"><Plus className="size-3" />{k}</button>))}</div></div>)}</>)}

              {tab === 'extras' && (<><CardHeader title="Extras" sub="Certifications, achievements, languages, and any section of your own. One item per line." />
                <div className="space-y-4">
                  <Field label="Certifications" hint="e.g. AWS Cloud Practitioner, 2026"><textarea rows={3} className={inputCls} value={r.certifications ?? ''} onChange={(e) => set('certifications', e.target.value)} /></Field>
                  <Field label="Achievements" hint="Hackathon wins, ranks, awards"><textarea rows={3} className={inputCls} value={r.achievements ?? ''} onChange={(e) => set('achievements', e.target.value)} /></Field>
                  <Field label="Languages" hint="Comma separated"><input className={inputCls} value={r.languages ?? ''} placeholder="English, Hindi, Telugu" onChange={(e) => set('languages', e.target.value)} /></Field>
                  {(r.custom ?? []).map((c) => (
                    <div key={c.id} className="space-y-3 rounded-2xl border border-stroke-3 p-4">
                      <Field label="Section title"><input className={inputCls} value={c.title} onChange={(e) => patchCustom(c.id, { title: e.target.value })} /></Field>
                      <Field label="Items" hint="One per line."><textarea rows={3} className={inputCls} value={c.items} onChange={(e) => patchCustom(c.id, { items: e.target.value })} /></Field>
                      <Btn size="sm" variant="ghost" onClick={() => dropCustom(c.id)}><Trash2 className="size-4" /> Remove section</Btn>
                    </div>))}
                  <div className="rounded-2xl border border-dashed border-stroke-3 p-4">
                    <p className="text-tagline-2 text-secondary font-medium">Add your own section</p>
                    <div className="mt-2 flex flex-wrap gap-2">{PRESETS.filter((p) => !(r.custom ?? []).some((c) => c.title === p)).map((p) => (
                      <button key={p} type="button" onClick={() => addCustom(p)} className="text-tagline-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-medium text-primary-800 hover:bg-primary-100"><Plus className="size-3" />{p}</button>))}</div>
                    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); addCustom(newTitle); }}>
                      <input className={inputCls} value={newTitle} placeholder="Or type a title, e.g. Internships abroad" onChange={(e) => setNewTitle(e.target.value)} />
                      <Btn type="submit" size="sm" disabled={!newTitle.trim()}><Plus className="size-4" /> Add</Btn>
                    </form>
                  </div>
                </div></>)}

              {tab === 'layout' && (<><CardHeader title="Layout & format" sub="Choose paper size, spacing, margins, and section order. Empty sections never print." />
                <div className="mb-5 grid gap-3 rounded-2xl border border-stroke-3 bg-background-2 p-3.5 sm:grid-cols-3">
                  <Field label="Paper format">
                    <select className={inputCls} value={r.paper ?? 'a4'} onChange={(e) => set('paper', e.target.value as 'a4' | 'letter')}>
                      <option value="a4">A4 (210 × 297 mm)</option>
                      <option value="letter">US Letter (8.5 × 11 in)</option>
                    </select>
                  </Field>
                  <Field label="Line height">
                    <select className={inputCls} value={r.lineHeight ?? 'normal'} onChange={(e) => set('lineHeight', e.target.value as 'tight' | 'normal' | 'relaxed')}>
                      <option value="tight">Tight</option>
                      <option value="normal">Normal</option>
                      <option value="relaxed">Relaxed</option>
                    </select>
                  </Field>
                  <Field label="Margins">
                    <select className={inputCls} value={r.margin ?? 'normal'} onChange={(e) => set('margin', e.target.value as 'compact' | 'normal' | 'wide')}>
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="wide">Wide</option>
                    </select>
                  </Field>
                </div>
                <ul className="space-y-2">{order.map((id, i) => {
                  const off = (r.hidden ?? []).includes(id);
                  return (
                    <li key={id} className="flex items-center gap-2 rounded-2xl border border-stroke-3 px-3 py-2">
                      <span className={cx('text-tagline-2 flex-1 font-medium', off ? 'text-secondary/40 line-through' : 'text-secondary')}>{titleOf(r, id)}</span>
                      <button type="button" aria-label={`Move ${titleOf(r, id)} up`} disabled={i === 0} onClick={() => move(id, -1)} className="cursor-pointer rounded-lg p-1.5 hover:bg-background-3 disabled:opacity-30"><ArrowUp className="size-4" /></button>
                      <button type="button" aria-label={`Move ${titleOf(r, id)} down`} disabled={i === order.length - 1} onClick={() => move(id, 1)} className="cursor-pointer rounded-lg p-1.5 hover:bg-background-3 disabled:opacity-30"><ArrowDown className="size-4" /></button>
                      <button type="button" aria-label={off ? `Show ${titleOf(r, id)}` : `Hide ${titleOf(r, id)}`} aria-pressed={!off} onClick={() => toggle(id)} className="cursor-pointer rounded-lg p-1.5 hover:bg-background-3">{off ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                    </li>);
                })}</ul>
                {r.template === 'split' && <p className="text-tagline-3 mt-3">In the Split theme, Skills, Languages and Certifications sit in the sidebar and the rest follow this order in the main column.</p>}</>)}

              {tab === 'ai' && (<><CardHeader title="AI Studio" sub="Tailor your resume to a job, check grammar & clarity, build a cover letter, or translate." />
                <div className="space-y-4">
                  <div>
                    <p className="text-tagline-3 mb-1.5 font-medium text-secondary">Smart prompt suggestions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Backend SDE', text: 'Backend Software Engineer: Node.js, TypeScript, PostgreSQL, Redis, REST APIs, Docker, system design, latency optimization.' },
                        { label: 'Full-Stack Dev', text: 'Full-Stack Developer: React, Next.js, TypeScript, Node.js, SQL, CI/CD, responsive UI, accessibility.' },
                        { label: 'Data Analyst', text: 'Data Analyst: Python, Pandas, SQL, Tableau, A/B testing, dashboards, business metrics.' },
                      ].map((p) => (
                        <button key={p.label} type="button" onClick={() => setJdDraft(p.text)} className="text-tagline-3 cursor-pointer rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-medium text-blue-700 transition hover:bg-blue-100">+ {p.label}</button>
                      ))}
                    </div>
                  </div>
                  <Field label="Target job details (optional)" hint="Paste a job description to tailor your summary or cover letter.">
                    <textarea rows={4} className={inputCls} value={jdDraft} placeholder="Paste job title, requirements, or description..." onChange={(e) => setJdDraft(e.target.value)} />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <Btn size="sm" disabled={Boolean(busy)} onClick={() => void runAiStudio('tailor')}>{busy === 'tailor' ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />} Tailor summary</Btn>
                    <Btn size="sm" variant="ghost" disabled={Boolean(busy)} onClick={() => void runAiStudio('grammar')}>{busy === 'grammar' ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Grammar &amp; clarity check</Btn>
                    <Btn size="sm" variant="ghost" disabled={Boolean(busy)} onClick={() => void runAiStudio('cover')}>{busy === 'cover' ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Generate cover letter</Btn>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stroke-3 p-3">
                    <Globe className="size-4 text-blue-600" />
                    <span className="text-tagline-3 font-medium text-secondary">Translate resume:</span>
                    <select aria-label="Translation language" value={translateLang} onChange={(e) => setTranslateLang(e.target.value)} className="text-tagline-3 rounded-full border border-stroke-3 bg-white px-3 py-1">
                      {TRANSLATE_LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <Btn size="sm" variant="ghost" disabled={Boolean(busy)} onClick={() => void runAiStudio('translate')}>{busy === 'translate' ? <Loader2 className="size-4 animate-spin" /> : 'Translate'}</Btn>
                  </div>
                  {grammarReport && (
                    <div className="space-y-1.5 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                      <p className="text-tagline-2 font-semibold text-secondary">Grammar &amp; Clarity Report</p>
                      <pre className="text-tagline-3 font-sans whitespace-pre-wrap text-secondary/85">{grammarReport}</pre>
                    </div>
                  )}
                  {coverLetter && (
                    <div className="space-y-2 rounded-2xl border border-stroke-3 bg-background-2 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-tagline-2 font-semibold text-secondary">AI Cover Letter</p>
                        <div className="flex gap-2">
                          <Btn size="sm" variant="ghost" onClick={() => { void navigator.clipboard.writeText(coverLetter); setCopiedCover(true); setTimeout(() => setCopiedCover(false), 1600); }}><Copy className="size-3.5" /> {copiedCover ? 'Copied!' : 'Copy'}</Btn>
                          <Btn size="sm" variant="ghost" onClick={() => downloadText('cover-letter.txt', coverLetter)}><Download className="size-3.5" /> Download</Btn>
                        </div>
                      </div>
                      <p className="text-tagline-3 whitespace-pre-wrap text-secondary/85">{coverLetter}</p>
                    </div>
                  )}
                  {translated && (
                    <div className="space-y-2 rounded-2xl border border-stroke-3 bg-background-2 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-tagline-2 font-semibold text-secondary">Translated Resume ({translateLang})</p>
                        <Btn size="sm" variant="ghost" onClick={() => downloadText(`resume-${translateLang.toLowerCase()}.txt`, translated)}><Download className="size-3.5" /> Download</Btn>
                      </div>
                      <pre className="text-tagline-3 font-sans whitespace-pre-wrap text-secondary/85">{translated}</pre>
                    </div>
                  )}
                </div></>)}
            </Card>
          )}
        </div>

        {/* Live preview and live ATS score */}
        <div className="space-y-4 xl:sticky xl:top-20">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <Ring value={ats.score} size={72} stroke={8} color={scoreTone(ats.score)} label={String(ats.score)} />
              <div className="min-w-[160px] flex-1">
                <p className="text-secondary font-semibold">ATS score: {scoreLabel(ats.score)}</p>
                <p className="text-tagline-3">{fixes.length ? `Next: ${fixes.map((f) => f.label.toLowerCase()).join(', ')}.` : 'All checks pass.'}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Btn variant="outline" size="sm" onClick={() => setHeatmap((h) => !h)}>{heatmap ? 'Hide heatmap' : 'ATS heatmap'}</Btn>
                <Btn variant="outline" size="sm" onClick={practiceFromResume}><Mic className="size-3.5" /> Practice interview</Btn>
              </div>
            </div>
            {/* Recruiter-verified platform badges */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-stroke-4 pt-2.5 text-[11px]">
              <span className="font-medium text-secondary/60">Verified signals:</span>
              <Pill tone={Object.keys(compilerDoc?.code ?? {}).length > 0 ? 'green' : 'gray'}><Award className="size-3" /> Compiler ({Object.keys(compilerDoc?.code ?? {}).length} langs)</Pill>
              <Pill tone={(practiceDoc?.solved ?? 0) > 0 ? 'green' : 'gray'}><Flame className="size-3" /> Practice ({practiceDoc?.solved ?? 0} solved)</Pill>
              <Link href="/dashboard/student/ats-score" className="ml-auto text-blue-600 underline">Full ATS breakdown</Link>
            </div>
            {heatmap && (
              <div className="space-y-2 rounded-2xl border border-blue-100 bg-blue-50/50 p-3">
                <p className="text-tagline-3 font-semibold text-secondary">
                  {kw ? `Keyword Heatmap (${kw.pct}% match for ${target?.role || 'target JD'})` : 'ATS Keyword Heatmap (paste a JD in AI Studio to match)'}
                </p>
                {kw ? (
                  <div className="flex flex-wrap gap-1.5">
                    {kw.matched.map((k) => <Pill key={k} tone="green"><CheckCircle2 className="size-3" />{k}</Pill>)}
                    {kw.missing.slice(0, 10).map((k) => <Pill key={k} tone="red">{k}</Pill>)}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {skillList(r.skills).slice(0, 12).map((s) => <Pill key={s} tone="green">{s}</Pill>)}
                  </div>
                )}
              </div>
            )}
          </Card>
          {!fits && <p role="status" className="text-tagline-3 rounded-2xl bg-[#fff4e5] p-3 text-[#a15c00]">This is longer than one page, so it will print on two. Try the Compact theme, hide a section in Layout, or trim older bullets.</p>}
          <div className="mx-auto w-full max-w-[560px] space-y-2">
            {isSamplePreview && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-white shadow-[0_4px_14px_rgba(37,99,235,0.28)]">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">Sample</span>
                  <span className="text-tagline-3 text-white/95">Type in any field on the left for live real-time preview.</span>
                </div>
                {!isEmptyResume && (
                  <button type="button" onClick={() => setR(EMPTY_RESUME)} className="cursor-pointer rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-white/25">
                    Start blank
                  </button>
                )}
              </div>
            )}
            <Sheet r={previewResume} onFit={setFits} onEdit={setTab} />
          </div>
        </div>
      </div>

      {/* Helpful suggestions for new users */}
      <Card>
        <CardHeader title="Tips for getting started" sub="Quick suggestions for first-time resume builders on Syllabus." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: '1. Start with sample or import', body: 'Edit any field above or upload an existing PDF, DOCX, or TXT resume to auto-fill your sections.' },
            { title: '2. Lead bullets with impact', body: 'Start each bullet with a strong verb (Built, Led, Reduced) and add a number like %, users, or time saved.' },
            { title: '3. Tailor to a job description', body: 'Open AI Studio or toggle the ATS heatmap to match keywords from any job posting in Browse Jobs.' },
            { title: '4. Keep it 1-page & export', body: 'Switch to Compact or adjust margins in Layout if you exceed 1 page, then click Save as PDF.' },
          ].map((tip) => (
            <div key={tip.title} className="rounded-2xl border border-stroke-4 bg-background-2 p-3.5">
              <p className="text-tagline-2 font-semibold text-secondary">{tip.title}</p>
              <p className="text-tagline-3 mt-1 text-secondary/75">{tip.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/** A tiny drawing of each theme for the picker. */
function Thumb({ id, accent }: { id: TemplateId; accent: string }) {
  const bar = (w: string, c = '#cbd5e1') => <span className="block h-[3px] rounded-full" style={{ width: w, background: c }} />;
  return (
    <span className="relative block aspect-[210/297] overflow-hidden rounded-md bg-white ring-1 ring-black/10">
      {id === 'split' ? (
        <span className="flex h-full"><span className="block w-1/3" style={{ background: accent }} /><span className="block flex-1 space-y-1 p-1.5">{bar('70%', accent)}{bar('90%')}{bar('80%')}{bar('90%')}</span></span>
      ) : (
        <span className="block h-full">
          {id === 'bold' && <span className="block h-1/5" style={{ background: accent }} />}
          <span className={cx('block space-y-1 p-1.5', id === 'classic' && 'text-center')}>
            {id !== 'bold' && <span className={cx('flex', id === 'classic' && 'justify-center')}>{bar('55%', id === 'classic' ? '#111' : accent)}</span>}
            {bar('90%')}{bar(id === 'compact' ? '95%' : '80%')}{bar('90%')}{id === 'compact' && bar('85%')}{bar('70%')}
          </span>
        </span>
      )}
    </span>
  );
}

/* ───────── ATS Score: the saved resume against a job description ───────── */
type Target = { role: string; jd: string };
export function ATSScore() {
  const [r, setR, ready] = useResume();
  const [t, setT] = useSynced<Target>('syllabus-ats-target', { role: '', jd: '' });
  const res = useMemo(() => scoreResume(r, t.jd), [r, t.jd]);
  const kw = useMemo(() => (t.jd.trim() ? matchKeywords(r, t.jd) : null), [r, t.jd]);
  const empty = ready && !r.name && !r.skills && !r.summary;
  const addSkill = (k: string) => setR((cur) => ({ ...cur, skills: [...skillList(cur.skills), k].join(', ') }));
  const addAll = () => kw && setR((cur) => ({ ...cur, skills: [...new Set([...skillList(cur.skills), ...kw.missing])].join(', ') }));
  const groups = ['Keywords', 'Content', 'Structure', 'Contact'] as const;

  return (
    <div className="space-y-6">
      <PageHeader title="ATS score" badge="Live engine" sub="Scores the resume you built here. Paste a job description to check keyword match too."
        actions={<Btn href="/dashboard/student/resume-builder"><FileText className="size-4" /> Open resume builder</Btn>} />
      {empty && (
        <Card><div className="flex flex-wrap items-center gap-3"><AlertTriangle className="size-5 text-[#a18c00]" />
          <p className="text-tagline-2 text-secondary flex-1">Your resume is empty, so the score is low. Fill it in the builder, or start from a sample.</p>
          <Btn size="sm" variant="ghost" onClick={() => setR(SAMPLE_RESUME)}><Sparkles className="size-4" /> Load sample</Btn></div></Card>)}

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-5">
          <Card className="flex flex-col items-center text-center">
            <Ring value={res.score} size={150} stroke={14} color={scoreTone(res.score)} label={String(res.score)} sub="out of 100" />
            <p className="mt-3 text-xl font-semibold text-secondary">{scoreLabel(res.score)}</p>
            <p className="text-tagline-3 mt-1 max-w-xs">{res.words} words, {res.bullets} bullets{kw ? `, ${kw.pct}% keyword match` : ''}. The score updates as you edit.</p>
          </Card>
          <Card>
            <CardHeader title="Target job" sub="Paste the description to score keywords." />
            <div className="space-y-3">
              <Field label="Role"><input className={inputCls} value={t.role} placeholder="Backend Engineer" onChange={(e) => setT((c) => ({ ...c, role: e.target.value }))} /></Field>
              <Field label="Job description" hint={kw ? `${kw.keywords.length} keywords found` : 'Paste the full posting.'}>
                <textarea rows={9} className={inputCls} value={t.jd} placeholder="Paste the job description here..." onChange={(e) => setT((c) => ({ ...c, jd: e.target.value }))} /></Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-7">
          {kw && (
            <Card>
              <CardHeader title="Keyword match" sub={`${t.role || 'This job'}: ${kw.matched.length} of ${kw.keywords.length} found`} action={kw.missing.length > 0 ? <Btn size="sm" onClick={addAll}><Plus className="size-4" /> Add all missing</Btn> : <Pill tone="green">Complete</Pill>} />
              <Progress value={kw.pct} tone={kw.pct >= 60 ? 'green' : 'amber'} />
              <div className="mt-4 flex flex-wrap gap-2">
                {kw.matched.map((k) => <Pill key={k} tone="green"><CheckCircle2 className="size-3" />{k}</Pill>)}
                {kw.missing.map((k) => (
                  <button key={k} type="button" onClick={() => addSkill(k)} title="Add to your skills" className="text-tagline-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-medium text-primary-800 hover:bg-primary-100"><Plus className="size-3" />{k}</button>))}
              </div>
              <p className="text-tagline-3 mt-3">Click a missing keyword to add it to your skills. Only add what you can honestly speak to in an interview.</p>
            </Card>)}
          <Card>
            <CardHeader title="Checks" sub={`${res.checks.filter((c) => c.ok).length} of ${res.checks.length} passing`} />
            <div className="space-y-5">{groups.map((g) => { const items = res.checks.filter((c) => c.group === g); return items.length === 0 ? null : (
              <div key={g}><p className="text-tagline-3 mb-2 font-semibold tracking-wide text-secondary uppercase">{g}</p>
                <ul className="space-y-2">{items.map((c) => (
                  <li key={c.id} className="flex items-start gap-3 rounded-2xl bg-background-2 p-3">
                    {c.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#3f8a00]" /> : <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#e8590c]" />}
                    <div className="leading-tight"><p className="text-tagline-2 font-medium text-secondary">{c.label}</p><p className="text-tagline-3">{c.detail}</p></div></li>))}</ul></div>); })}</div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-stroke-4 pt-4">
              <Btn href="/dashboard/student/resume-builder">Fix in builder</Btn>
              <Btn variant="ghost" onClick={() => downloadText('ats-report.txt', [`ATS score: ${res.score}/100`, ...res.checks.map((c) => `${c.ok ? '[x]' : '[ ]'} ${c.label} - ${c.detail}`)].join('\n'))}><Download className="size-4" /> Download report</Btn>
              <Link href="/dashboard/student/jobs" className="text-tagline-2 self-center text-primary-600 underline">Browse jobs</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
