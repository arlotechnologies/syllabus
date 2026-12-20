'use client';
import { Calendar, Check, Plus, Send, Sparkles, Trash2, Video } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Ring } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Table, Td } from './ui';
import { useTalent } from './talent';
import { Chips, Empty, Field, Kanban, Select, Toolbar, inputCls, uid, useStored, type KItem } from './pageKit';

/* Sample candidate pool shared by the recruiter pages. */
type Cand = { id: string; name: string; college: string; branch: string; cgpa: number; skills: string[]; city: string; live?: boolean };
const POOL: Cand[] = [
  { id: 'c1', name: 'Rahul Sharma', college: 'IIT Delhi', branch: 'CS', cgpa: 9.2, skills: ['React', 'TypeScript', 'Node.js', 'SQL'], city: 'Delhi' },
  { id: 'c2', name: 'Sneha Patel', college: 'NIT Trichy', branch: 'IT', cgpa: 8.8, skills: ['Spring Boot', 'Java', 'SQL', 'Redis'], city: 'Chennai' },
  { id: 'c3', name: 'Vikram Singh', college: 'BITS Pilani', branch: 'CS', cgpa: 8.5, skills: ['Python', 'Machine learning', 'PyTorch', 'SQL'], city: 'Pilani' },
  { id: 'c4', name: 'Anjali Desai', college: 'VIT Vellore', branch: 'IT', cgpa: 9.0, skills: ['React', 'CSS', 'JavaScript', 'Figma'], city: 'Vellore' },
  { id: 'c5', name: 'Rohan Gupta', college: 'IIT Bombay', branch: 'CS', cgpa: 8.7, skills: ['Java', 'Spring Boot', 'Docker', 'Kubernetes'], city: 'Mumbai' },
  { id: 'c6', name: 'Meera Nair', college: 'NIT Calicut', branch: 'ECE', cgpa: 8.2, skills: ['Python', 'SQL', 'Statistics', 'Dashboards'], city: 'Kozhikode' },
  { id: 'c7', name: 'Karan Mehta', college: 'IIIT Hyderabad', branch: 'CS', cgpa: 9.4, skills: ['Python', 'RAG', 'Machine learning', 'Docker'], city: 'Hyderabad' },
  { id: 'c8', name: 'Ishita Rao', college: 'IIT Madras', branch: 'CS', cgpa: 9.1, skills: ['DSA', 'Java', 'System design', 'SQL'], city: 'Chennai' },
  { id: 'c9', name: 'Aman Jain', college: 'DTU Delhi', branch: 'ECE', cgpa: 7.9, skills: ['Selenium', 'API testing', 'Java'], city: 'Delhi' },
  { id: 'c10', name: 'Diya Menon', college: 'VIT Vellore', branch: 'IT', cgpa: 8.4, skills: ['React', 'Node.js', 'Docker', 'REST'], city: 'Vellore' },
];
/** Real students who published a card, then the sample pool. */
function usePool(): Cand[] {
  const talent = useTalent();
  return useMemo(() => [
    ...talent.map((t) => ({ id: `t-${t.id}`, name: t.name, college: t.college || 'Syllabus student', branch: t.branch || '-', cgpa: t.cgpa, skills: t.skills, city: t.city || '-', live: true })),
    ...POOL,
  ], [talent]);
}
const BRANCHES = ['All', 'CS', 'IT', 'ECE'] as const;

/* ───────── AI Deep Sourcing ───────── */
export function AiSourcing() {
  const [skills, setSkills] = useState('React, Node.js');
  const [minCgpa, setMinCgpa] = useState(8);
  const [branch, setBranch] = useState<(typeof BRANCHES)[number]>('All');
  const [invited, setInvited] = useStored<string[]>('syllabus-invited', []);
  const pool = usePool();
  const wanted = skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const results = useMemo(() => pool.filter((c) => c.cgpa >= minCgpa && (branch === 'All' || c.branch === branch)).map((c) => {
    const hit = c.skills.filter((s) => wanted.includes(s.toLowerCase()));
    const match = wanted.length ? Math.round((hit.length / wanted.length) * 100) : 0;
    return { c, hit, match };
  }).filter((r) => r.match > 0).sort((a, b) => b.match - a.match), [wanted, minCgpa, branch]);
  return (
    <div className="space-y-6">
      <PageHeader badge="Semantic match" title="AI deep sourcing" sub="Describe the skills you need. Syllabus ranks verified students by how many they actually have." />
      <Card><div className="grid gap-5 md:grid-cols-3">
        <Field label="Required skills" hint="Separate with commas"><input value={skills} onChange={(e) => setSkills(e.target.value)} className={inputCls} /></Field>
        <Field label={`Minimum CGPA: ${minCgpa.toFixed(1)}`}><input type="range" min={6} max={9.5} step={0.1} value={minCgpa} onChange={(e) => setMinCgpa(Number(e.target.value))} className="accent-primary-500 w-full" /></Field>
        <div className="space-y-1.5"><span className="text-tagline-3 text-secondary font-medium">Branch</span><Chips value={branch} onChange={setBranch} options={BRANCHES} /></div>
      </div></Card>
      <p className="text-tagline-3">{results.length} matching student{results.length === 1 ? '' : 's'}</p>
      {results.length === 0 ? <Empty title="No students match" sub="Try fewer skills or a lower CGPA." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{results.map(({ c, hit, match }) => {
          const on = invited.includes(c.id);
          return (
            <Card key={c.id}>
              <div className="flex items-start gap-3"><Avatar name={c.name} /><div className="flex-1 leading-tight"><p className="text-tagline-1 text-secondary font-medium">{c.name}</p><p className="text-tagline-3">{c.college} · CGPA {c.cgpa}</p></div><Ring value={match} size={52} stroke={6} label={`${match}`} /></div>
              <div className="mt-3 flex flex-wrap gap-1.5">{c.skills.map((s) => <Pill key={s} tone={hit.includes(s) ? 'green' : 'gray'}>{s}</Pill>)}</div>
              <Btn variant={on ? 'ghost' : 'primary'} className="mt-4 w-full" onClick={() => setInvited((i) => (on ? i.filter((x) => x !== c.id) : [...i, c.id]))}>{on ? <><Check className="size-4" /> Invited</> : <><Send className="size-4" /> Invite to apply</>}</Btn>
            </Card>
          );
        })}</div>
      )}
    </div>
  );
}

/* ───────── Jobs store shared by post-job and listings ───────── */
type Job = { id: string; title: string; location: string; type: string; ctc: string; skills: string; minCgpa: number; deadline: string; status: 'Active' | 'Paused' | 'Closed'; applicants: number; description: string };
const SEED_JOBS: Job[] = [
  { id: 'j1', title: 'Frontend Developer (React 19)', location: 'Bengaluru', type: 'Full time', ctc: '18-24 LPA', skills: 'React, TypeScript', minCgpa: 7.5, deadline: '2026-12-10', status: 'Active', applicants: 124, description: '' },
  { id: 'j2', title: 'Backend Cloud Engineer (Spring Boot)', location: 'Hyderabad', type: 'Full time', ctc: '20-28 LPA', skills: 'Java, Spring Boot', minCgpa: 8, deadline: '2026-12-12', status: 'Active', applicants: 86, description: '' },
  { id: 'j3', title: 'AI/ML Systems Specialist', location: 'Remote', type: 'Internship', ctc: '80K / month', skills: 'Python, PyTorch', minCgpa: 8.5, deadline: '2026-12-20', status: 'Paused', applicants: 45, description: '' },
];
const useJobs = () => useStored<Job[]>('syllabus-recruiter-jobs', SEED_JOBS);

export function PostJob() {
  const [jobs, setJobs] = useJobs();
  const blank = { title: '', location: '', type: 'Full time', ctc: '', skills: '', minCgpa: 7, deadline: '', description: '' };
  const [f, setF] = useState(blank);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof blank, v: string | number) => setF((p) => ({ ...p, [k]: v }));
  const publish = () => {
    if (!f.title.trim() || !f.location.trim() || !f.deadline) {return setErr('Add a title, a location and a deadline.');}
    setErr('');
    setJobs((j) => [{ id: uid(), ...f, status: 'Active', applicants: 0 }, ...j]);
    setF(blank); setDone(true); setTimeout(() => setDone(false), 3500);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Post a job" sub="Publish a role to every verified student whose skills and CGPA fit." />
      <Card><div className="grid gap-5 md:grid-cols-2">
        <Field label="Job title"><input value={f.title} onChange={(e) => set('title', e.target.value)} className={inputCls} placeholder="Software Engineer 1" /></Field>
        <Field label="Location"><input value={f.location} onChange={(e) => set('location', e.target.value)} className={inputCls} placeholder="Bengaluru or Remote" /></Field>
        <Field label="Type"><select value={f.type} onChange={(e) => set('type', e.target.value)} className={inputCls}>{['Full time', 'Internship', 'Fresher', 'Campus hiring'].map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Compensation"><input value={f.ctc} onChange={(e) => set('ctc', e.target.value)} className={inputCls} placeholder="18-24 LPA" /></Field>
        <Field label="Skills" hint="Comma separated"><input value={f.skills} onChange={(e) => set('skills', e.target.value)} className={inputCls} placeholder="React, TypeScript" /></Field>
        <Field label={`Minimum CGPA: ${f.minCgpa.toFixed(1)}`}><input type="range" min={5} max={9.5} step={0.1} value={f.minCgpa} onChange={(e) => set('minCgpa', Number(e.target.value))} className="accent-primary-500 mt-3 w-full" /></Field>
        <Field label="Application deadline"><input type="date" value={f.deadline} onChange={(e) => set('deadline', e.target.value)} className={inputCls} /></Field>
        <div className="md:col-span-2"><Field label="Description"><textarea rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} className={inputCls} placeholder="What will the person work on?" /></Field></div>
      </div>
        {err && <p role="alert" className="text-tagline-2 mt-4 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{err}</p>}
        {done && <p role="status" className="text-tagline-2 mt-4 rounded-xl bg-ns-green-light px-3 py-2 !text-secondary">Published. It now appears in My Listings ({jobs.length} total).</p>}
        <Btn className="mt-5" onClick={publish}><Plus className="size-4" /> Publish job</Btn>
      </Card>
    </div>
  );
}

export function Listings() {
  const [jobs, setJobs] = useJobs();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('All');
  const list = jobs.filter((j) => (st === 'All' || j.status === st) && j.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="My listings" sub="Every role you have posted. Pause, close or remove a listing at any time." actions={<Btn href="/dashboard/recruiter/post-job"><Plus className="size-4" /> New job</Btn>} />
      <Toolbar q={q} setQ={setQ} placeholder="Search listings"><Select label="Status" value={st} onChange={setSt} options={['All', 'Active', 'Paused', 'Closed']} /></Toolbar>
      {list.length === 0 ? <Empty title="No listings" sub="Post your first job to see it here." /> : (
        <Card><Table head={['Role', 'Type', 'Applicants', 'Pay', 'Deadline', 'Status', '']}>
          {list.map((j) => (
            <tr key={j.id}>
              <Td className="font-medium">{j.title}<span className="text-tagline-3 block">{j.location}</span></Td><Td>{j.type}</Td><Td>{j.applicants}</Td><Td>{j.ctc || '-'}</Td><Td>{j.deadline}</Td>
              <Td><select aria-label={`Status of ${j.title}`} value={j.status} onChange={(e) => setJobs((all) => all.map((x) => (x.id === j.id ? { ...x, status: e.target.value as Job['status'] } : x)))} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-2 py-1">{['Active', 'Paused', 'Closed'].map((s) => <option key={s}>{s}</option>)}</select></Td>
              <Td><button aria-label={`Delete ${j.title}`} onClick={() => setJobs((all) => all.filter((x) => x.id !== j.id))} className="text-secondary/40 cursor-pointer hover:text-[#b3361a]"><Trash2 className="size-4" /></button></Td>
            </tr>
          ))}
        </Table></Card>
      )}
    </div>
  );
}

/* ───────── Pipeline ───────── */
const STAGES = [{ id: 'applied', label: 'Applied', tone: 'gray' as const }, { id: 'screened', label: 'AI screened', tone: 'cyan' as const }, { id: 'interview', label: 'Interview', tone: 'violet' as const }, { id: 'offer', label: 'Offer', tone: 'yellow' as const }, { id: 'hired', label: 'Hired', tone: 'green' as const }];
const SEED_PIPE: KItem[] = POOL.slice(0, 8).map((c, i) => ({ id: c.id, col: STAGES[i % 4].id, title: c.name, sub: `${c.college} · ${c.cgpa}`, tag: c.skills[0] }));
export function Pipeline() {
  const [items, setItems] = useStored<KItem[]>('syllabus-recruiter-pipeline', SEED_PIPE);
  return (
    <div className="space-y-6">
      <PageHeader title="Candidate pipeline" sub="Move candidates through your hiring stages. Changes are saved." />
      <Kanban columns={STAGES} items={items} onMove={(id, col) => setItems((all) => all.map((i) => (i.id === id ? { ...i, col } : i)))} />
    </div>
  );
}

/* ───────── Candidate search ───────── */
export function Candidates() {
  const [q, setQ] = useState('');
  const [branch, setBranch] = useState<(typeof BRANCHES)[number]>('All');
  const [open, setOpen] = useState<string | null>(null);
  const pool = usePool();
  const list = pool.filter((c) => (branch === 'All' || c.branch === branch) && `${c.name} ${c.college} ${c.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="Candidate search" sub="Search verified student profiles by name, college or skill." />
      <Toolbar q={q} setQ={setQ} placeholder="Try React, Java or IIT"><Chips value={branch} onChange={setBranch} options={BRANCHES} /></Toolbar>
      {list.length === 0 ? <Empty title="No candidates found" /> : (
        <div className="space-y-3">{list.map((c) => (
          <Card key={c.id} pad={false} className="p-4">
            <button onClick={() => setOpen(open === c.id ? null : c.id)} className="flex w-full cursor-pointer items-center gap-4 text-left"><Avatar name={c.name} /><div className="flex-1 leading-tight"><p className="text-tagline-1 text-secondary font-medium">{c.name}</p><p className="text-tagline-3">{c.college} · {c.branch}</p></div><Pill tone="violet">CGPA {c.cgpa}</Pill></button>
            {open === c.id && <div className="mt-4 space-y-3 border-t border-stroke-4 pt-4"><div className="flex flex-wrap gap-1.5">{c.skills.map((s) => <Pill key={s} tone="green">{s}</Pill>)}</div><p className="text-tagline-3">Based in {c.city}. Open to roles matching the skills above.</p></div>}
          </Card>
        ))}</div>
      )}
    </div>
  );
}

/* ───────── Interviews ───────── */
type Iv = { id: string; who: string; date: string; time: string; type: string; link: string };
const SEED_IV: Iv[] = [
  { id: 'i1', who: 'Rahul Sharma', date: '2026-11-12', time: '10:30', type: 'Proctored technical round', link: '' },
  { id: 'i2', who: 'Sneha Patel', date: '2026-11-12', time: '14:00', type: 'HR and behavioural', link: '' },
  { id: 'i3', who: 'Vikram Singh', date: '2026-11-13', time: '16:30', type: 'System architecture', link: '' },
];
export function Interviews() {
  const [list, setList] = useStored<Iv[]>('syllabus-recruiter-interviews', SEED_IV);
  const pool = usePool();
  const [f, setF] = useState({ who: POOL[0].name, date: '', time: '10:00', type: 'Proctored technical round' });
  const add = () => { if (!f.date) {return;} setList((l) => [...l, { id: uid(), ...f, link: `https://meet.example.com/${uid()}` }].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))); setF({ ...f, date: '' }); };
  return (
    <div className="space-y-6">
      <PageHeader title="Interviews" sub="Schedule proctored rounds and share the live link with the candidate." />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card><CardHeader title="Upcoming" />
          {list.length === 0 ? <p className="py-8 text-center">No interviews scheduled.</p> : (
            <ul className="space-y-3">{list.map((i) => (
              <li key={i.id} className="bg-background-2 flex flex-wrap items-center gap-3 rounded-2xl p-3.5"><span className="bg-primary-100 text-primary-700 flex size-11 items-center justify-center rounded-2xl"><Video className="size-5" /></span>
                <div className="min-w-[160px] flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{i.who}</p><p className="text-tagline-3">{i.type}</p></div>
                <Pill tone="cyan"><Calendar className="size-3" /> {i.date} · {i.time}</Pill>
                <button aria-label={`Cancel interview with ${i.who}`} onClick={() => setList((l) => l.filter((x) => x.id !== i.id))} className="text-secondary/40 cursor-pointer hover:text-[#b3361a]"><Trash2 className="size-4" /></button></li>
            ))}</ul>
          )}
        </Card>
        <Card><CardHeader title="Schedule" /><div className="space-y-4">
          <Field label="Candidate"><select value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })} className={inputCls}>{pool.map((c) => <option key={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Round"><select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className={inputCls}>{['Proctored technical round', 'HR and behavioural', 'System architecture', 'Final discussion'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Date"><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className={inputCls} /></Field><Field label="Time"><input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} className={inputCls} /></Field></div>
          <Btn className={f.date ? 'w-full' : 'pointer-events-none w-full opacity-40'} onClick={add}><Plus className="size-4" /> Schedule</Btn>
        </div></Card>
      </div>
    </div>
  );
}

/* ───────── Company profile ───────── */
export function Company() {
  const [p, setP] = useStored('syllabus-company', { name: 'TechVision Cloud Systems', industry: 'Cloud and SaaS', website: 'https://example.com', size: '1,000-5,000', about: 'We build reliable cloud platforms for enterprises and hire early-career engineers every season.' });
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="Company profile" sub="This is how students see your company on Syllabus." />
      <Card><div className="mb-6 flex items-center gap-4"><Avatar name={p.name} size="lg" /><div><p className="text-heading-6 text-secondary font-medium">{p.name || 'Your company'}</p><p className="text-tagline-3">{p.industry}</p></div></div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Company name"><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className={inputCls} /></Field>
          <Field label="Industry"><input value={p.industry} onChange={(e) => setP({ ...p, industry: e.target.value })} className={inputCls} /></Field>
          <Field label="Website"><input value={p.website} onChange={(e) => setP({ ...p, website: e.target.value })} className={inputCls} /></Field>
          <Field label="Company size"><select value={p.size} onChange={(e) => setP({ ...p, size: e.target.value })} className={inputCls}>{['1-50', '51-200', '201-1,000', '1,000-5,000', '5,000+'].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <div className="md:col-span-2"><Field label="About"><textarea rows={4} value={p.about} onChange={(e) => setP({ ...p, about: e.target.value })} className={inputCls} /></Field></div>
        </div>
        <Btn className="mt-5" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}>{saved ? <><Check className="size-4" /> Saved</> : <><Sparkles className="size-4" /> Save profile</>}</Btn>
      </Card>
    </div>
  );
}

const MAP: Record<string, () => React.JSX.Element> = { 'ai-sourcing': AiSourcing, 'post-job': PostJob, listings: Listings, pipeline: Pipeline, candidates: Candidates, interviews: Interviews, company: Company };

export default function RecruiterPages({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
