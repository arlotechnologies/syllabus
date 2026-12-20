'use client';
import * as Ic from 'lucide-react';
import { FeaturedRail, Leaderboard, PromoBanner, QuickTiles } from './blocks';
import { BadgeCheck, Briefcase, Clock, IndianRupee, Send, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Funnel, Ring } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, StatCard, Table, Td, Tabs } from './ui';

type Risk = 'Low' | 'Moderate' | 'High';
type Watch = { id: number; name: string; college: string; role: string; offer: string; rivals: string; prob: number; risk: Risk };
const START: Watch[] = [
  { id: 1, name: 'Ananya Deshmukh', college: 'IIT Delhi', role: 'SWE Backend', offer: '28 LPA', rivals: 'Microsoft, Google', prob: 64, risk: 'High' },
  { id: 2, name: 'Karthik Raja', college: 'NIT Trichy', role: 'Cloud Platform Eng', offer: '22 LPA', rivals: 'Oracle', prob: 84, risk: 'Moderate' },
  { id: 3, name: 'Tanvi Saxena', college: 'BITS Pilani', role: 'Frontend Architect', offer: '24 LPA', rivals: 'Single offer held', prob: 95, risk: 'Low' },
];
const OFFERS = [
  { who: 'Ishaan Rao', role: 'SWE 1', ctc: '18 LPA', stage: 'Awaiting finance' },
  { who: 'Diya Menon', role: 'Data Engineer', ctc: '20 LPA', stage: 'Awaiting HRBP' },
  { who: 'Aman Jain', role: 'QA Automation', ctc: '12 LPA', stage: 'Ready to release' },
];
const tone = { Low: 'green', Moderate: 'yellow', High: 'red' } as const;

export default function HRDashboard() {
  const [list, setList] = useState(START);
  const [tier, setTier] = useState<'standard' | 'premium' | 'executive'>('premium');
  const [busy, setBusy] = useState<number | null>(null);
  const boost = { standard: 7, premium: 12, executive: 18 }[tier];

  const nudge = (id: number) => {
    setBusy(id);
    setTimeout(() => {
      setList((l) => l.map((c) => (c.id === id ? { ...c, prob: Math.min(100, c.prob + boost), risk: 'Low' } : c)));
      setBusy(null);
    }, 900);
  };

  return (
    <div className="space-y-6">
      <PageHeader badge="Season 2025-26 active" title="HR executive suite" sub="Campus pipeline, offer-collision telemetry and agency cost savings in one view."
        actions={<><Btn variant="ghost" href="/dashboard/hr/offer-integrity"><ShieldCheck className="size-4" /> Offer integrity</Btn><Btn variant="dark" href="/dashboard/hr/offers"><Briefcase className="size-4" /> Offer approvals</Btn></>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Open campus roles" value="45" delta="+12 this quarter" icon={Briefcase} spark={[20, 24, 30, 33, 38, 45]} />
        <StatCard label="Active pipeline" value="1,248" delta="+18% velocity" icon={Users} tone="cyan" color="#2cc4d0" spark={[800, 900, 980, 1100, 1180, 1248]} />
        <StatCard label="Time to hire" value="18 days" delta="-2 days" icon={Clock} tone="yellow" color="#d4b700" spark={[26, 24, 23, 21, 20, 18]} />
        <StatCard label="Cost per hire" value="₹14K" delta="-58% vs agency" icon={IndianRupee} tone="green" color="#7bc31a" spark={[34, 30, 26, 22, 18, 14]} />
      </div>

      <QuickTiles items={[{ label: 'Pipeline', href: '/dashboard/hr/pipeline', icon: Ic.Users, tone: 'violet' }, { label: 'Interviews', href: '/dashboard/hr/interviews', icon: Ic.Video, tone: 'cyan' }, { label: 'Approvals', href: '/dashboard/hr/offers', icon: Ic.CheckCircle2, tone: 'green' }, { label: 'Integrity', href: '/dashboard/hr/offer-integrity', icon: Ic.ShieldCheck, tone: 'yellow' }, { label: 'New offer', href: '/dashboard/hr/offers', icon: Ic.FilePlus2, tone: 'red' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PromoBanner image="/images/syllabus-phone-hands.jpg" badge="Offer integrity" title="3 offers are ready to release with sealed verification" text="Every offer letter carries a tamper-proof seal that candidates and colleges can verify instantly." cta="Review offers" href="/dashboard/hr/offers" />
        </div>
        <Leaderboard title="College acceptance rates" sub="Offers accepted this season" rows={[{ name: 'IIT Delhi', sub: '18 offers', value: 89 }, { name: 'NIT Trichy', sub: '22 offers', value: 86 }, { name: 'BITS Pilani', sub: '14 offers', value: 79 }, { name: 'VIT Vellore', sub: '30 offers', value: 74, me: true }]} unit="%" />
      </div>

      <FeaturedRail title="Interviews this week" sub="Proctored rounds on the calendar" items={[{ org: 'Ananya Deshmukh', title: 'Proctored HR round', meta: 'Mon · 10:30 AM', tag: 'Today' }, { org: 'Karthik Raja', title: 'Cloud platform panel', meta: 'Tue · 2:00 PM', tag: 'Tomorrow' }, { org: 'Tanvi Saxena', title: 'Frontend architecture', meta: 'Wed · 11:00 AM', tag: 'Scheduled' }, { org: 'Ishaan Rao', title: 'Final HR discussion', meta: 'Thu · 4:30 PM', tag: 'Scheduled' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Campus funnel" sub="Applied to accepted" />
          <Funnel stages={[{ label: 'Applied', value: 247, color: '#ece8ff' }, { label: 'Screened', value: 89, color: '#c3b1ff' }, { label: 'Proctored HR', value: 48, color: '#a585ff' }, { label: 'Offered', value: 18, color: '#864ffe' }, { label: 'Accepted', value: 15, color: '#c6f56f' }]} />
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Offer-collision watchlist" sub="Candidates likely to reject because of competing offers" action={
            <Tabs value={tier} onChange={setTier} tabs={[{ id: 'standard', label: 'Standard' }, { id: 'premium', label: 'Premium' }, { id: 'executive', label: 'Executive' }]} />
          } />
          <ul className="space-y-3">
            {list.map((c) => (
              <li key={c.id} className="border-stroke-4 flex flex-wrap items-center gap-4 rounded-2xl border p-4">
                <Avatar name={c.name} />
                <div className="min-w-[160px] flex-1 leading-tight">
                  <p className="text-tagline-1 text-secondary font-medium">{c.name}</p>
                  <p className="text-tagline-3">{c.college} · {c.role}</p>
                  <p className="text-tagline-3 mt-1">Our offer {c.offer} · vs {c.rivals}</p>
                </div>
                <Ring value={c.prob} size={60} stroke={7} label={`${c.prob}%`} sub="join" color={c.prob > 80 ? '#7bc31a' : c.prob > 70 ? '#d4b700' : '#e8590c'} />
                <Pill tone={tone[c.risk]}>{c.risk} risk</Pill>
                <Btn onClick={() => nudge(c.id)}><Send className="size-4" /> {busy === c.id ? 'Sending...' : 'Retention nudge'}</Btn>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Offers awaiting action" action={<Pill tone="cyan"><BadgeCheck className="size-3" /> SHA-256 sealed</Pill>} />
        <Table head={['Candidate', 'Role', 'CTC', 'Stage', '']}>
          {OFFERS.map((o) => (
            <tr key={o.who}>
              <Td className="font-medium">{o.who}</Td><Td>{o.role}</Td><Td>{o.ctc}</Td>
              <Td><Pill tone={o.stage.startsWith('Ready') ? 'green' : 'yellow'}>{o.stage}</Pill></Td>
              <Td className="text-right"><Btn variant="ghost">Review</Btn></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
