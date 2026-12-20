'use client';
import * as Ic from 'lucide-react';
import { FeaturedRail, Leaderboard, PromoBanner, QuickTiles } from './blocks';
import { Award, Briefcase, Building2, CheckCircle2, GraduationCap, Megaphone, Radio, TrendingUp, Users } from 'lucide-react';
import { useState } from 'react';
import { AreaChart, BarChart, Donut, HBars } from './charts';
import { Btn, Card, CardHeader, IconChip, PageHeader, Pill, Progress, StatCard, Tabs } from './ui';

const BRANCHES = ['all', 'CS', 'IT', 'ECE', 'Mech'] as const;
type Branch = (typeof BRANCHES)[number];
const BRANCH_DATA: Record<Branch, { students: number; placed: number }> = {
  all: { students: 840, placed: 394 }, CS: { students: 240, placed: 168 }, IT: { students: 180, placed: 112 }, ECE: { students: 220, placed: 84 }, Mech: { students: 200, placed: 30 },
};
const TIERS = [
  { tier: 'Dream (30 LPA+)', count: 22, color: '#864ffe' }, { tier: 'Super dream (15-30 LPA)', count: 96, color: '#2cc4d0' },
  { tier: 'Core (6-15 LPA)', count: 212, color: '#7bc31a' }, { tier: 'Mass recruiters (<6 LPA)', count: 64, color: '#d4b700' },
];
const FEED = [
  { title: 'Google India released 8 software engineer offers', time: '1 hour ago', icon: Building2 },
  { title: 'Approved 32 verified student transcripts', time: '3 hours ago', icon: CheckCircle2 },
  { title: 'Atlassian concluded final technical interviews', time: 'Yesterday', icon: Award },
  { title: 'TCS National Qualifier: 142 candidates shortlisted', time: 'Yesterday', icon: Users },
];

export default function PlacementDashboard() {
  const [branch, setBranch] = useState<Branch>('all');
  const [sent, setSent] = useState(false);
  const [minCgpa, setMinCgpa] = useState(7.5);
  const b = BRANCH_DATA[branch];
  const pct = Math.round((b.placed / b.students) * 100);

  return (
    <div className="space-y-6">
      <PageHeader badge="Season 2025-26" title="Placement cell overview" sub="Live view of verification, drives, offers and accreditation readiness for your campus."
        actions={<><Btn variant="ghost"><Megaphone className="size-4" /> Broadcast</Btn><Btn variant="dark"><Briefcase className="size-4" /> Create drive</Btn></>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total students" value="840" icon={Users} tone="cyan" color="#2cc4d0" spark={[700, 740, 780, 800, 820, 840]} />
        <StatCard label="Verified" value="712" delta="85%" icon={CheckCircle2} tone="green" color="#7bc31a" spark={[400, 480, 560, 620, 680, 712]} />
        <StatCard label="Placed" value="394" delta="+32" icon={Award} spark={[120, 180, 240, 300, 350, 394]} />
        <StatCard label="Placement rate" value="46.9%" delta="+4.2%" icon={TrendingUp} tone="yellow" color="#d4b700" spark={[20, 28, 34, 40, 44, 47]} />
        <StatCard label="Companies visited" value="34" icon={Building2} tone="cyan" color="#2cc4d0" spark={[8, 14, 20, 26, 30, 34]} />
        <StatCard label="Offers made" value="421" delta="+18" icon={Briefcase} tone="red" color="#e8590c" spark={[150, 220, 280, 340, 390, 421]} />
      </div>

      <QuickTiles items={[{ label: 'Create drive', href: '/dashboard/placement-officer/drive-new', icon: Ic.CalendarPlus, tone: 'violet' }, { label: 'War room', href: '/dashboard/placement-officer/war-room', icon: Ic.Radio, tone: 'red' }, { label: 'Broadcast', href: '/dashboard/placement-officer/broadcast', icon: Ic.Megaphone, tone: 'yellow' }, { label: 'Verification', href: '/dashboard/placement-officer/students', icon: Ic.BadgeCheck, tone: 'green' }, { label: 'Companies', href: '/dashboard/placement-officer/companies', icon: Ic.Building2, tone: 'cyan' }, { label: 'Reports', href: '/dashboard/placement-officer/reports', icon: Ic.FileBarChart, tone: 'violet' }, { label: 'NIRF / NAAC', href: '/dashboard/placement-officer/accreditation', icon: Ic.Award, tone: 'yellow' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PromoBanner image="/images/syllabus-earth-night.jpg" badge="Accreditation" title="NIRF and NAAC data is 91% complete" text="Fill the remaining higher-study records and export a verified placement report in one click." cta="Open NIRF engine" href="/dashboard/placement-officer/accreditation" tone="violet" />
        </div>
        <Leaderboard title="Department leaderboard" sub="Placement rate this season" rows={[{ name: 'Computer Science', sub: '240 students', value: 70 }, { name: 'Information Tech', sub: '180 students', value: 62 }, { name: 'Electronics', sub: '220 students', value: 38 }, { name: 'Mechanical', sub: '200 students', value: 15 }]} unit="%" />
      </div>

      <FeaturedRail title="Upcoming drives" sub="Next 3 weeks on your campus" items={[{ org: 'Amazon', title: 'SDE-1 campus drive', meta: 'Tomorrow · Auditorium', tag: 'Tomorrow' }, { org: 'Deloitte', title: 'Technology Analyst', meta: 'Nov 18 · Lab 3', tag: 'Next week' }, { org: 'Infosys', title: 'Systems Engineer', meta: 'Nov 22 · Online', tag: 'Open' }, { org: 'TCS', title: 'National Qualifier', meta: 'Nov 28 · Online', tag: 'Rated' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Placement trajectory" sub="Cumulative offers across the season" />
          <AreaChart labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[
            { name: 'Offers', color: '#864ffe', values: [40, 120, 210, 320, 380, 421] },
            { name: 'Placed students', color: '#7bc31a', values: [32, 98, 170, 280, 350, 394] },
          ]} />
        </Card>
        <Card>
          <CardHeader title="Branch conversion" sub="Pick a department" />
          <Tabs value={branch} onChange={setBranch} tabs={BRANCHES.map((x) => ({ id: x, label: x === 'all' ? 'All' : x }))} />
          <div className="mt-5">
            <Donut size={140} parts={[{ label: 'Placed', value: b.placed, color: '#864ffe' }, { label: 'Unplaced', value: b.students - b.placed, color: '#dcd4ff' }]}
              center={<><span className="text-heading-5 text-secondary font-medium">{pct}%</span><span className="text-[10px]">placed</span></>} />
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Offers by CTC tier" />
          <BarChart items={TIERS.map((t) => ({ label: t.tier.split(' (')[0], value: t.count, color: t.color }))} />
          <ul className="mt-4 space-y-1.5">{TIERS.map((t) => <li key={t.tier} className="text-tagline-3 flex justify-between"><span>{t.tier}</span><b className="text-secondary font-medium">{t.count}</b></li>)}</ul>
        </Card>

        <Card>
          <CardHeader title="Policy controls" sub="Applied to every new drive" />
          <label className="text-tagline-2 text-secondary mb-2 flex justify-between"><span>Minimum CGPA</span><b className="font-medium">{minCgpa.toFixed(1)}</b></label>
          <input type="range" min={5} max={9.5} step={0.1} value={minCgpa} onChange={(e) => setMinCgpa(Number(e.target.value))} className="accent-primary-500 w-full" />
          <p className="text-tagline-3 mt-2">About {Math.round(840 - (minCgpa - 5) * 140)} students are eligible.</p>
          <div className="bg-primary-50 mt-5 rounded-2xl p-4">
            <div className="flex items-center gap-3"><IconChip icon={GraduationCap} size="sm" /><p className="text-tagline-2 text-secondary font-medium">146 students still unplaced</p></div>
            <Btn className="mt-3 w-full" onClick={() => { setSent(true); setTimeout(() => setSent(false), 2500); }}>{sent ? 'Nudge sent to 146 students' : 'Send placement nudge'}</Btn>
          </div>
        </Card>

        <Card>
          <CardHeader title="NIRF / NAAC readiness" sub="Data completeness" />
          <HBars items={[{ label: 'Placement records', value: 96, color: '#7bc31a', suffix: '%' }, { label: 'Higher-study data', value: 72, color: '#2cc4d0', suffix: '%' }, { label: 'Median CTC proof', value: 88, suffix: '%' }, { label: 'Department breakdown', value: 100, color: '#7bc31a', suffix: '%' }]} />
          <Btn variant="ghost" className="mt-5 w-full">Generate report</Btn>
        </Card>
      </div>

      <Card>
        <CardHeader title="Live campus drive feed" action={<Pill tone="red"><Radio className="size-3" /> Live</Pill>} />
        <ul className="grid gap-3 md:grid-cols-2">
          {FEED.map((f) => (
            <li key={f.title} className="bg-background-2 flex items-center gap-3 rounded-2xl p-3.5">
              <IconChip icon={f.icon} size="sm" tone="violet" />
              <div className="flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{f.title}</p><p className="text-[11px]">{f.time}</p></div>
            </li>
          ))}
        </ul>
        <div className="mt-5"><Progress value={pct} /><p className="text-tagline-3 mt-2">Season target: 60% placement. You are at {pct}% for this selection.</p></div>
      </Card>
    </div>
  );
}
