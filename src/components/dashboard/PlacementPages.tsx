'use client';
import { Check, Download, Megaphone, Pin, Plus, Radio, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AreaChart, BarChart, Donut, HBars } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Progress, Table, Td, cx } from './ui';
import { Chips, Empty, Field, Select, Toolbar, downloadCsv, inputCls, uid, useStored } from './pageKit';

/* ───────── Analytics ───────── */
export function Analytics() {
  return (
    <div className="space-y-6">
      <PageHeader title="Placement analytics" sub="Department outcomes, pay distribution and company activity for the current season (sample data)." />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Offers per month" /><AreaChart labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Offers', color: '#864ffe', values: [40, 80, 90, 110, 60, 41] }, { name: 'Accepted', color: '#7bc31a', values: [32, 66, 76, 92, 50, 30] }]} /></Card>
        <Card><CardHeader title="Placement by department" /><HBars items={[{ label: 'Computer Science', value: 70, color: '#864ffe', suffix: '%' }, { label: 'Information Tech', value: 62, color: '#2cc4d0', suffix: '%' }, { label: 'Electronics', value: 38, color: '#7bc31a', suffix: '%' }, { label: 'Mechanical', value: 15, color: '#d4b700', suffix: '%' }]} /></Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="CTC distribution" sub="Students per band" /><BarChart items={[{ label: '<6L', value: 64, color: '#d4b700' }, { label: '6-15L', value: 212, color: '#7bc31a' }, { label: '15-30L', value: 96, color: '#2cc4d0' }, { label: '30L+', value: 22, color: '#864ffe' }]} /></Card>
        <Card><CardHeader title="Offers by company type" /><Donut parts={[{ label: 'Product', value: 140, color: '#864ffe' }, { label: 'Services', value: 180, color: '#2cc4d0' }, { label: 'Startups', value: 70, color: '#7bc31a' }, { label: 'Core', value: 31, color: '#d4b700' }]} center={<><span className="text-heading-6 text-secondary font-medium">421</span><span className="text-[10px]">offers</span></>} /></Card>
      </div>
    </div>
  );
}

/* ───────── Students (verification) ───────── */
type Stu = { id: string; name: string; roll: string; branch: string; cgpa: number; status: 'Pending' | 'Verified' | 'Rejected' };
const SEED_STU: Stu[] = [
  { id: 's1', name: 'Arjun Mehta', roll: '22CS0101', branch: 'CS', cgpa: 8.4, status: 'Pending' }, { id: 's2', name: 'Priya Sharma', roll: '22CS0114', branch: 'CS', cgpa: 9.1, status: 'Verified' },
  { id: 's3', name: 'Rohan Verma', roll: '22EC0207', branch: 'ECE', cgpa: 7.8, status: 'Pending' }, { id: 's4', name: 'Meera Nair', roll: '22IT0311', branch: 'IT', cgpa: 8.6, status: 'Pending' },
  { id: 's5', name: 'Karan Mehta', roll: '22ME0420', branch: 'Mech', cgpa: 7.2, status: 'Rejected' }, { id: 's6', name: 'Ishita Rao', roll: '22CS0145', branch: 'CS', cgpa: 9.3, status: 'Verified' },
];
export function Students() {
  const [rows, setRows] = useStored<Stu[]>('syllabus-po-students', SEED_STU);
  const [q, setQ] = useState('');
  const [st, setSt] = useState('All');
  const list = rows.filter((r) => (st === 'All' || r.status === st) && `${r.name} ${r.roll}`.toLowerCase().includes(q.toLowerCase()));
  const set = (id: string, status: Stu['status']) => setRows((a) => a.map((r) => (r.id === id ? { ...r, status } : r)));
  const pending = rows.filter((r) => r.status === 'Pending').length;
  const tone = { Pending: 'yellow', Verified: 'green', Rejected: 'red' } as const;
  return (
    <div className="space-y-6">
      <PageHeader title="Student verification" sub="Check transcripts and roll numbers before students can apply to drives." actions={<Btn onClick={() => setRows((a) => a.map((r) => (r.status === 'Pending' ? { ...r, status: 'Verified' } : r)))} className={pending ? '' : 'pointer-events-none opacity-40'}><Check className="size-4" /> Verify all pending ({pending})</Btn>} />
      <Toolbar q={q} setQ={setQ} placeholder="Search by name or roll number"><Select label="Status" value={st} onChange={setSt} options={['All', 'Pending', 'Verified', 'Rejected']} /></Toolbar>
      {list.length === 0 ? <Empty title="No students match" /> : (
        <Card><Table head={['Student', 'Roll no.', 'Branch', 'CGPA', 'Status', '']}>
          {list.map((r) => (
            <tr key={r.id}><Td><span className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><span className="font-medium">{r.name}</span></span></Td><Td>{r.roll}</Td><Td>{r.branch}</Td><Td>{r.cgpa}</Td><Td><Pill tone={tone[r.status]}>{r.status}</Pill></Td>
              <Td><span className="flex gap-2"><Btn variant="ghost" onClick={() => set(r.id, 'Verified')} className="!px-3"><Check className="size-4" /></Btn><Btn variant="ghost" onClick={() => set(r.id, 'Rejected')} className="!px-3"><X className="size-4" /></Btn></span></Td></tr>
          ))}
        </Table></Card>
      )}
    </div>
  );
}

/* ───────── Companies ───────── */
type Co = { id: string; name: string; sector: string; contact: string; status: 'Invited' | 'Confirmed' | 'Completed' };
const SEED_CO: Co[] = [{ id: 'k1', name: 'Amazon', sector: 'Product', contact: 'campus@amazon.example', status: 'Confirmed' }, { id: 'k2', name: 'Deloitte', sector: 'Consulting', contact: 'hire@deloitte.example', status: 'Invited' }, { id: 'k3', name: 'Infosys', sector: 'Services', contact: 'jobs@infosys.example', status: 'Completed' }];
export function Companies() {
  const [rows, setRows] = useStored<Co[]>('syllabus-po-companies', SEED_CO);
  const [f, setF] = useState({ name: '', sector: 'Product', contact: '' });
  const tone = { Invited: 'yellow', Confirmed: 'cyan', Completed: 'green' } as const;
  return (
    <div className="space-y-6">
      <PageHeader title="Companies" sub="Track every recruiter you have invited, confirmed or hosted this season." />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card><Table head={['Company', 'Sector', 'Contact', 'Status']}>{rows.map((r) => (
          <tr key={r.id}><Td><span className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><span className="font-medium">{r.name}</span></span></Td><Td>{r.sector}</Td><Td>{r.contact}</Td>
            <Td><select aria-label={`Status of ${r.name}`} value={r.status} onChange={(e) => setRows((a) => a.map((x) => (x.id === r.id ? { ...x, status: e.target.value as Co['status'] } : x)))} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-2 py-1">{['Invited', 'Confirmed', 'Completed'].map((s) => <option key={s}>{s}</option>)}</select> <Pill tone={tone[r.status]} className="ml-1">{r.status}</Pill></Td></tr>))}</Table></Card>
        <Card><CardHeader title="Add a company" /><div className="space-y-4">
          <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} /></Field>
          <Field label="Sector"><select value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} className={inputCls}>{['Product', 'Services', 'Consulting', 'Startup', 'Core'].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Contact email"><input type="email" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} className={inputCls} /></Field>
          <Btn className={f.name.trim() ? 'w-full' : 'pointer-events-none w-full opacity-40'} onClick={() => { setRows((a) => [{ id: uid(), name: f.name.trim(), sector: f.sector, contact: f.contact, status: 'Invited' }, ...a]); setF({ name: '', sector: 'Product', contact: '' }); }}><Plus className="size-4" /> Add</Btn>
        </div></Card>
      </div>
    </div>
  );
}

/* ───────── Create drive + War room share a drive store ───────── */
type Drive = { id: string; company: string; role: string; date: string; minCgpa: number; branches: string[]; ctc: string; candidates: number; round: number };
const ROUNDS = ['Registration', 'Online test', 'Technical interview', 'HR interview', 'Offers'];
const SEED_DRIVES: Drive[] = [{ id: 'd1', company: 'Amazon', role: 'SDE-1', date: '2026-11-11', minCgpa: 7.5, branches: ['CS', 'IT'], ctc: '32 LPA', candidates: 184, round: 1 }];
const useDrives = () => useStored<Drive[]>('syllabus-po-drives', SEED_DRIVES);

export function CreateDrive() {
  const [drives, setDrives] = useDrives();
  const [f, setF] = useState({ company: '', role: '', date: '', minCgpa: 7, ctc: '' });
  const [br, setBr] = useState<string[]>(['CS', 'IT']);
  const [msg, setMsg] = useState('');
  const create = () => {
    if (!f.company.trim() || !f.role.trim() || !f.date) {return setMsg('Add a company, a role and a date.');}
    setDrives((d) => [{ id: uid(), ...f, branches: br, candidates: 0, round: 0 }, ...d]);
    setF({ company: '', role: '', date: '', minCgpa: 7, ctc: '' }); setMsg('Drive created. Open the war room to run it.');
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Create a drive" sub="Set eligibility once. Only matching, verified students will see and apply to it." />
      <Card><div className="grid gap-5 md:grid-cols-2">
        <Field label="Company"><input value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} className={inputCls} /></Field>
        <Field label="Role"><input value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} className={inputCls} /></Field>
        <Field label="Drive date"><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className={inputCls} /></Field>
        <Field label="Package"><input value={f.ctc} onChange={(e) => setF({ ...f, ctc: e.target.value })} className={inputCls} placeholder="12 LPA" /></Field>
        <Field label={`Minimum CGPA: ${f.minCgpa.toFixed(1)}`}><input type="range" min={5} max={9.5} step={0.1} value={f.minCgpa} onChange={(e) => setF({ ...f, minCgpa: Number(e.target.value) })} className="accent-primary-500 mt-3 w-full" /></Field>
        <div className="space-y-1.5"><span className="text-tagline-3 text-secondary font-medium">Eligible branches</span>
          <div className="flex flex-wrap gap-2">{['CS', 'IT', 'ECE', 'Mech', 'Civil'].map((b) => <button key={b} onClick={() => setBr((x) => (x.includes(b) ? x.filter((y) => y !== b) : [...x, b]))} className={cx('text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium', br.includes(b) ? 'border-secondary bg-secondary text-white' : 'border-stroke-3')}>{b}</button>)}</div></div>
      </div>
        {msg && <p role="status" className="text-tagline-2 mt-4 rounded-xl bg-primary-50 px-3 py-2 !text-secondary">{msg}</p>}
        <Btn className="mt-5" onClick={create}><Plus className="size-4" /> Create drive</Btn></Card>
      <Card><CardHeader title={`Your drives (${drives.length})`} /><ul className="space-y-2.5">{drives.map((d) => <li key={d.id} className="bg-background-2 flex flex-wrap items-center gap-3 rounded-2xl p-3.5"><Avatar name={d.company} size="sm" /><div className="min-w-[160px] flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{d.company}: {d.role}</p><p className="text-[11px]">{d.date} · CGPA {d.minCgpa}+ · {d.branches.join(', ')}</p></div><Pill tone="violet">{ROUNDS[d.round]}</Pill></li>)}</ul></Card>
    </div>
  );
}

export function WarRoom() {
  const [drives, setDrives] = useDrives();
  const [sel, setSel] = useState(0);
  const d = drives[Math.min(sel, drives.length - 1)];
  const [live, setLive] = useState(0);
  useEffect(() => { const t = setInterval(() => setLive((n) => n + 1), 2000); return () => clearInterval(t); }, []);
  if (!d) {return <Empty title="No drives yet" sub="Create a drive first." />;}
  const pct = Math.min(100, Math.round(((d.round + 1) / ROUNDS.length) * 100));
  const active = Math.max(0, d.candidates - d.round * 28) + (live % 3);
  return (
    <div className="space-y-6">
      <PageHeader badge="Live" title="Drive war room" sub="Run a drive round by round and watch candidates move through it." />
      <Chips value={d.id} onChange={(id) => setSel(drives.findIndex((x) => x.id === id))} options={drives.map((x) => x.id)} />
      <Card><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Avatar name={d.company} size="lg" /><div><p className="text-heading-6 text-secondary font-medium">{d.company}: {d.role}</p><p className="text-tagline-3">{d.date} · {d.ctc || 'Package not set'}</p></div></div><Pill tone="red"><Radio className="size-3" /> Live</Pill></div>
        <div className="mt-6"><Progress value={pct} /><div className="text-tagline-3 mt-3 grid grid-cols-5 gap-2 text-center">{ROUNDS.map((r, i) => <span key={r} className={cx(i <= d.round && 'text-primary-700 font-medium')}>{r}</span>)}</div></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">{[['In this round', active], ['Registered', d.candidates], ['Round', `${d.round + 1}/${ROUNDS.length}`]].map(([l, v]) => <div key={l as string} className="bg-background-2 rounded-2xl p-4"><p className="text-heading-5 text-secondary font-medium">{v}</p><p className="text-tagline-3">{l}</p></div>)}</div>
        <div className="mt-6 flex gap-3"><Btn onClick={() => setDrives((a) => a.map((x) => (x.id === d.id ? { ...x, round: Math.min(ROUNDS.length - 1, x.round + 1), candidates: x.candidates || 120 } : x)))} className={d.round >= ROUNDS.length - 1 ? 'pointer-events-none opacity-40' : ''}>Advance to next round</Btn><Btn variant="ghost" onClick={() => setDrives((a) => a.map((x) => (x.id === d.id ? { ...x, round: 0 } : x)))}>Restart</Btn></div></Card>
    </div>
  );
}

/* ───────── Reports ───────── */
export function Reports() {
  const [rows] = useStored<Stu[]>('syllabus-po-students', SEED_STU);
  const reports = [
    { title: 'Student verification status', sub: 'Every student with roll number, branch, CGPA and status', build: () => rows.map((r) => ({ Name: r.name, Roll: r.roll, Branch: r.branch, CGPA: r.cgpa, Status: r.status })) },
    { title: 'Department placement summary', sub: 'Students, placed and rate per department', build: () => [{ Department: 'CS', Students: 240, Placed: 168, Rate: '70%' }, { Department: 'IT', Students: 180, Placed: 112, Rate: '62%' }, { Department: 'ECE', Students: 220, Placed: 84, Rate: '38%' }, { Department: 'Mech', Students: 200, Placed: 30, Rate: '15%' }] },
    { title: 'CTC distribution', sub: 'Offers per salary band', build: () => [{ Band: '<6 LPA', Offers: 64 }, { Band: '6-15 LPA', Offers: 212 }, { Band: '15-30 LPA', Offers: 96 }, { Band: '30+ LPA', Offers: 22 }] },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" sub="Download placement data as CSV for management and accreditation." />
      <div className="grid gap-4 md:grid-cols-3">{reports.map((r) => (
        <Card key={r.title} className="flex flex-col"><h4 className="!text-tagline-1 !font-medium">{r.title}</h4><p className="text-tagline-3 mt-1.5">{r.sub}</p><p className="text-tagline-3 mt-3">{r.build().length} rows</p>
          <Btn className="mt-auto w-full !mt-5" onClick={() => downloadCsv(`${r.title.toLowerCase().replace(/\s+/g, '-')}.csv`, r.build() as Record<string, string | number>[])}><Download className="size-4" /> Download CSV</Btn></Card>
      ))}</div>
    </div>
  );
}

/* ───────── Broadcast + announcements ───────── */
type Msg = { id: string; title: string; body: string; audience: string; channels: string[]; at: string; pinned?: boolean };
const CHANNELS = ['App', 'Email', 'WhatsApp'] as const;
export function Broadcast() {
  const [hist, setHist] = useStored<Msg[]>('syllabus-po-broadcasts', []);
  const [f, setF] = useState({ title: '', body: '', audience: 'All students' });
  const [ch, setCh] = useState<string[]>(['App']);
  const send = () => { if (!f.title.trim() || !f.body.trim() || !ch.length) {return;} setHist((h) => [{ id: uid(), ...f, channels: ch, at: new Date().toLocaleString() }, ...h]); setF({ title: '', body: '', audience: f.audience }); };
  return (
    <div className="space-y-6">
      <PageHeader title="Broadcast center" sub="Message students in the app, by email or on WhatsApp. This page logs what you send; delivery needs the messaging backend." />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card><div className="space-y-4">
          <Field label="Audience"><select value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })} className={inputCls}>{['All students', 'Verified students', 'Unplaced students', 'Final-year CS', 'Final-year ECE'].map((a) => <option key={a}>{a}</option>)}</select></Field>
          <div className="space-y-1.5"><span className="text-tagline-3 text-secondary font-medium">Channels</span><div className="flex gap-2">{CHANNELS.map((c) => <button key={c} onClick={() => setCh((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]))} className={cx('text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium', ch.includes(c) ? 'border-secondary bg-secondary text-white' : 'border-stroke-3')}>{c}</button>)}</div></div>
          <Field label="Title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={inputCls} /></Field>
          <Field label="Message"><textarea rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={inputCls} /></Field>
          <Btn onClick={send} className={f.title.trim() && f.body.trim() && ch.length ? '' : 'pointer-events-none opacity-40'}><Send className="size-4" /> Send broadcast</Btn>
        </div></Card>
        <Card><CardHeader title="Sent" sub={`${hist.length} message${hist.length === 1 ? '' : 's'}`} />{hist.length === 0 ? <p className="py-6 text-center">Nothing sent yet.</p> : <ul className="space-y-3">{hist.map((m) => <li key={m.id} className="bg-background-2 rounded-2xl p-3.5"><p className="text-tagline-2 text-secondary font-medium">{m.title}</p><p className="text-tagline-3 mt-1">{m.audience} · {m.channels.join(', ')}</p><p className="text-[11px]">{m.at}</p></li>)}</ul>}</Card>
      </div>
    </div>
  );
}

export function Announcements() {
  const [list, setList] = useStored<Msg[]>('syllabus-po-announcements', [{ id: 'a1', title: 'Amazon drive tomorrow', body: 'Report to the auditorium by 9:30 AM with your ID card.', audience: 'All students', channels: ['App'], at: 'Today', pinned: true }]);
  const [f, setF] = useState({ title: '', body: '' });
  const sorted = [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" sub="Notices every student sees at the top of their dashboard." />
      <Card><div className="grid gap-4 md:grid-cols-[1fr_2fr_auto] md:items-end"><Field label="Title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={inputCls} /></Field><Field label="Notice"><input value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={inputCls} /></Field>
        <Btn className={f.title.trim() && f.body.trim() ? '' : 'pointer-events-none opacity-40'} onClick={() => { setList((l) => [{ id: uid(), title: f.title.trim(), body: f.body.trim(), audience: 'All students', channels: ['App'], at: new Date().toLocaleDateString() }, ...l]); setF({ title: '', body: '' }); }}><Megaphone className="size-4" /> Post</Btn></div></Card>
      <div className="space-y-3">{sorted.map((a) => <Card key={a.id} pad={false} className="flex items-start gap-3 p-4"><div className="flex-1 leading-tight"><p className="text-tagline-1 text-secondary font-medium">{a.title}{a.pinned && <Pill tone="violet" className="ml-2">Pinned</Pill>}</p><p className="text-tagline-2 mt-1">{a.body}</p><p className="text-[11px] mt-1">{a.at}</p></div>
        <button aria-label="Pin" onClick={() => setList((l) => l.map((x) => (x.id === a.id ? { ...x, pinned: !x.pinned } : x)))} className="text-secondary/50 hover:text-primary-600 cursor-pointer"><Pin className="size-4" /></button>
        <button aria-label="Delete" onClick={() => setList((l) => l.filter((x) => x.id !== a.id))} className="text-secondary/50 cursor-pointer hover:text-[#b3361a]"><X className="size-4" /></button></Card>)}</div>
    </div>
  );
}

/* ───────── Accreditation ───────── */
const ACC_ITEMS = ['Placement records for the last 3 years', 'Median salary proof (offer letters)', 'Higher-study admissions data', 'Department-wise placement breakdown', 'Student progression to employment', 'Recruiter feedback summary', 'Skill development programmes held', 'Alumni outcome survey'];
export function Accreditation() {
  const [done, setDone] = useStored<number[]>('syllabus-po-accreditation', [0, 1, 3, 4]);
  const pct = Math.round((done.length / ACC_ITEMS.length) * 100);
  return (
    <div className="space-y-6">
      <PageHeader badge="NIRF / NAAC" title="Accreditation engine" sub="Tick off each required dataset. Export the checklist when every item is covered."
        actions={<Btn onClick={() => downloadCsv('accreditation-checklist.csv', ACC_ITEMS.map((t, i) => ({ Item: t, Status: done.includes(i) ? 'Complete' : 'Pending' })))}><Download className="size-4" /> Export checklist</Btn>} />
      <Card><div className="flex items-center gap-4"><div className="flex-1"><Progress value={pct} tone="green" /></div><span className="text-tagline-1 text-secondary font-medium">{pct}% ready</span></div></Card>
      <div className="grid gap-3 md:grid-cols-2">{ACC_ITEMS.map((t, i) => { const on = done.includes(i); return (
        <button key={t} onClick={() => setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]))} className={cx('text-tagline-2 flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-colors', on ? 'border-transparent bg-ns-green-light' : 'border-stroke-3 bg-white hover:border-primary-300')}>
          <span className={cx('flex size-6 shrink-0 items-center justify-center rounded-full', on ? 'bg-[#7bc31a] text-white' : 'bg-background-4')}>{on && <Check className="size-3.5" />}</span><span className="text-secondary">{t}</span></button>); })}</div>
    </div>
  );
}

const MAP: Record<string, () => React.JSX.Element> = { analytics: Analytics, students: Students, companies: Companies, 'drive-new': CreateDrive, 'war-room': WarRoom, reports: Reports, broadcast: Broadcast, announcements: Announcements, accreditation: Accreditation };
export default function PlacementPages({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
