'use client';
import * as Ic from 'lucide-react';
import { FeaturedRail, Leaderboard, PromoBanner, QuickTiles } from './blocks';
import { Briefcase, CalendarCheck, Mail, ShieldCheck, Sparkles, UserCheck, Users, Video, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AreaChart, Funnel, Ring } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, StatCard, Table, Td, Tabs } from './ui';

type Status = 'pending' | 'shortlisted' | 'invited' | 'rejected';
type Cand = { id: number; name: string; college: string; cgpa: string; job: string; match: number; integrity: number; risk: 'Low' | 'Moderate' | 'High'; status: Status };

const INITIAL: Cand[] = [
  { id: 1, name: 'Rahul Sharma', college: 'IIT Delhi', cgpa: '9.2', job: 'Frontend Developer', match: 94, integrity: 98, risk: 'Low', status: 'pending' },
  { id: 2, name: 'Sneha Patel', college: 'NIT Trichy', cgpa: '8.8', job: 'Backend Engineer', match: 88, integrity: 96, risk: 'Moderate', status: 'pending' },
  { id: 3, name: 'Vikram Singh', college: 'BITS Pilani', cgpa: '8.5', job: 'AI Systems', match: 91, integrity: 99, risk: 'Low', status: 'pending' },
  { id: 4, name: 'Anjali Desai', college: 'VIT Vellore', cgpa: '9.0', job: 'Frontend Developer', match: 92, integrity: 94, risk: 'High', status: 'pending' },
  { id: 5, name: 'Rohan Gupta', college: 'IIT Bombay', cgpa: '8.7', job: 'Backend Engineer', match: 89, integrity: 97, risk: 'Low', status: 'pending' },
];

const JOBS = [
  { title: 'Frontend Developer (React 19)', applicants: 124, shortlisted: 12, deadline: '24 Aug', status: 'Active', ctc: '18-24 LPA' },
  { title: 'Backend Cloud Engineer (Spring Boot)', applicants: 86, shortlisted: 8, deadline: '25 Aug', status: 'Active', ctc: '20-28 LPA' },
  { title: 'AI/ML Systems Specialist', applicants: 45, shortlisted: 5, deadline: '28 Aug', status: 'Closing soon', ctc: '26-36 LPA' },
];
const INTERVIEWS = [
  { name: 'Rahul Sharma', role: 'Frontend Developer', time: '10:30 AM', type: 'Proctored technical round', proctor: 'Clean 98%' },
  { name: 'Sneha Patel', role: 'Backend Engineer', time: '02:00 PM', type: 'HR and behavioural', proctor: 'Verified 96%' },
  { name: 'Vikram Singh', role: 'AI Systems', time: '04:30 PM', type: 'System architecture', proctor: 'Verified 99%' },
];
const riskTone = { Low: 'green', Moderate: 'yellow', High: 'red' } as const;

export default function RecruiterDashboard() {
  const [cands, setCands] = useState(INITIAL);
  const [filter, setFilter] = useState<'all' | '90' | 'low'>('all');
  const [picked, setPicked] = useState<number[]>([]);

  const shown = useMemo(() => cands
    .filter((c) => filter === 'all' || (filter === '90' ? c.match >= 90 : c.risk === 'Low'))
    .sort((a, b) => b.match - a.match), [cands, filter]);

  const set = (ids: number[], status: Status) => { setCands((c) => c.map((x) => (ids.includes(x.id) ? { ...x, status } : x))); setPicked([]); };
  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="space-y-6">
      <PageHeader badge="Hiring workspace" title="Welcome back, Neha" sub="3 interviews today and 11 new high-match applicants waiting for your review."
        actions={<><Btn variant="ghost"><Sparkles className="size-4" /> AI sourcing</Btn><Btn variant="dark"><Briefcase className="size-4" /> Post a job</Btn></>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Active jobs" value="5" delta="+2 this month" icon={Briefcase} spark={[1, 2, 2, 3, 3, 4, 5]} />
        <StatCard label="Total applicants" value="247" delta="+38 this week" icon={Users} tone="cyan" color="#2cc4d0" spark={[120, 140, 160, 175, 200, 220, 247]} />
        <StatCard label="Shortlisted" value="32" delta="84% match rate" icon={UserCheck} tone="green" color="#7bc31a" spark={[8, 12, 15, 20, 24, 28, 32]} />
        <StatCard label="Interviews" value="8" delta="3 today" icon={CalendarCheck} tone="yellow" color="#d4b700" spark={[2, 3, 5, 4, 6, 7, 8]} />
      </div>

      <QuickTiles items={[{ label: 'Post job', href: '/dashboard/recruiter/post-job', icon: Ic.FilePlus2, tone: 'violet' }, { label: 'AI sourcing', href: '/dashboard/recruiter/ai-sourcing', icon: Ic.Sparkles, tone: 'cyan' }, { label: 'Pipeline', href: '/dashboard/recruiter/pipeline', icon: Ic.Users, tone: 'green' }, { label: 'Search', href: '/dashboard/recruiter/candidates', icon: Ic.Search, tone: 'yellow' }, { label: 'Interviews', href: '/dashboard/recruiter/interviews', icon: Ic.Video, tone: 'red' }, { label: 'Listings', href: '/dashboard/recruiter/listings', icon: Ic.Briefcase, tone: 'violet' }, { label: 'Company', href: '/dashboard/recruiter/company', icon: Ic.Building2, tone: 'cyan' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PromoBanner image="/images/syllabus-cubes.jpg" badge="AI Deep Sourcing" title="142 students match React + Spring Boot with a CGPA of 8.5+" text="Semantic matching looks past keywords at projects, code and integrity scores. Invite the best fits in one click." cta="Open sourcing radar" href="/dashboard/recruiter/ai-sourcing" />
        </div>
        <Leaderboard title="Top colleges for your roles" sub="Average ATS match of applicants" rows={[{ name: 'IIT Delhi', sub: '31 applicants', value: 93 }, { name: 'BITS Pilani', sub: '24 applicants', value: 91 }, { name: 'NIT Trichy', sub: '28 applicants', value: 89 }, { name: 'VIT Vellore', sub: '40 applicants', value: 86, me: true }]} unit="%" />
      </div>

      <FeaturedRail title="Upcoming campus drives" sub="Slots you can still join" items={[{ org: 'IIT Bombay', title: 'Placement week: engineering', meta: 'Nov 18 · 320 students', tag: 'Open' }, { org: 'NIT Trichy', title: 'Pre-placement talks', meta: 'Nov 21 · 210 students', tag: 'Few slots' }, { org: 'BITS Pilani', title: 'AI and data hiring day', meta: 'Nov 25 · 180 students', tag: 'Open' }, { org: 'VIT Vellore', title: 'Frontend hiring sprint', meta: 'Dec 02 · 260 students', tag: 'New' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Applications this week" sub="Received vs AI-screened" />
          <AreaChart labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} series={[
            { name: 'Applications', color: '#864ffe', values: [24, 35, 18, 42, 38, 12, 28] },
            { name: 'Screened', color: '#2cc4d0', values: [18, 29, 15, 36, 31, 9, 24] },
          ]} />
        </Card>
        <Card>
          <CardHeader title="Hiring funnel" sub="All open roles" />
          <Funnel stages={[
            { label: 'Applied', value: 247, color: '#ece8ff' }, { label: 'AI screened', value: 120, color: '#c3b1ff' },
            { label: 'Shortlisted', value: 32, color: '#a585ff' }, { label: 'Interviewed', value: 14, color: '#864ffe' }, { label: 'Offered', value: 5, color: '#c6f56f' },
          ]} />
        </Card>
      </div>

      <Card>
        <CardHeader title="Top candidates" sub="Sorted by semantic ATS match and integrity score" action={
          <Tabs value={filter} onChange={setFilter} tabs={[{ id: 'all', label: 'All' }, { id: '90', label: '90%+ match' }, { id: 'low', label: 'Low risk' }]} />
        } />
        {picked.length > 0 && (
          <div className="bg-primary-50 mb-4 flex flex-wrap items-center gap-3 rounded-2xl p-3">
            <span className="text-tagline-2 text-primary-700 font-medium">{picked.length} selected</span>
            <Btn onClick={() => set(picked, 'shortlisted')}><UserCheck className="size-4" /> Shortlist</Btn>
            <Btn variant="ghost" onClick={() => set(picked, 'invited')}><Mail className="size-4" /> Invite to interview</Btn>
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((c) => (
            <div key={c.id} className={`rounded-2xl border p-4 transition-all ${picked.includes(c.id) ? 'border-primary-400 bg-primary-50' : 'border-stroke-4 hover:border-primary-300'}`}>
              <div className="flex items-start gap-3">
                <input type="checkbox" aria-label={`Select ${c.name}`} checked={picked.includes(c.id)} onChange={() => toggle(c.id)} className="accent-primary-500 mt-1 size-4" />
                <Avatar name={c.name} />
                <div className="flex-1 leading-tight"><p className="text-tagline-1 text-secondary font-medium">{c.name}</p><p className="text-tagline-3">{c.college} · CGPA {c.cgpa}</p></div>
                <Ring value={c.match} size={52} stroke={6} label={`${c.match}`} />
              </div>
              <div className="text-tagline-3 mt-3 flex flex-wrap items-center gap-2">
                <Pill tone="violet">{c.job}</Pill>
                <Pill tone="cyan"><ShieldCheck className="size-3" /> Integrity {c.integrity}</Pill>
                <Pill tone={riskTone[c.risk]}>{c.risk} drop-out risk</Pill>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Pill tone={c.status === 'pending' ? 'gray' : c.status === 'rejected' ? 'red' : 'green'}>{c.status}</Pill>
                <div className="flex gap-2">
                  <Btn variant="ghost" onClick={() => set([c.id], 'rejected')} className="!px-3"><X className="size-4" /></Btn>
                  <Btn onClick={() => set([c.id], c.status === 'shortlisted' ? 'invited' : 'shortlisted')}>{c.status === 'shortlisted' ? 'Invite' : 'Shortlist'}</Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Active listings" />
          <Table head={['Role', 'Applicants', 'Shortlisted', 'CTC', 'Deadline', 'Status']}>
            {JOBS.map((j) => (
              <tr key={j.title}>
                <Td className="font-medium">{j.title}</Td><Td>{j.applicants}</Td><Td>{j.shortlisted}</Td><Td>{j.ctc}</Td><Td>{j.deadline}</Td>
                <Td><Pill tone={j.status === 'Active' ? 'green' : 'yellow'}>{j.status}</Pill></Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card>
          <CardHeader title="Today's interviews" action={<Pill tone="cyan"><Video className="size-3" /> HD live hub</Pill>} />
          <ul className="space-y-3">
            {INTERVIEWS.map((i) => (
              <li key={i.name} className="bg-background-2 flex items-center gap-3 rounded-2xl p-3">
                <div className="text-center leading-tight"><p className="text-tagline-2 text-secondary font-medium">{i.time.split(' ')[0]}</p><p className="text-[10px]">{i.time.split(' ')[1]}</p></div>
                <div className="flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{i.name}</p><p className="text-[11px]">{i.type}</p></div>
                <Pill tone="green">{i.proctor}</Pill>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
