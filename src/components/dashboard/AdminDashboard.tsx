'use client';
import * as Ic from 'lucide-react';
import { FeaturedRail, Leaderboard, PromoBanner, QuickTiles } from './blocks';
import { Award, Briefcase, Building2, FileCode2, GraduationCap, RefreshCw, ShieldAlert, Users } from 'lucide-react';
import { useState } from 'react';
import { AreaChart, Donut } from './charts';
import { Btn, Card, CardHeader, PageHeader, Pill, StatCard, Table, Td, cx } from './ui';

type Mode = 'normal' | 'peak' | 'strict';
const MODES: Record<Mode, { label: string; text: string }> = {
  normal: { label: 'Standard', text: 'Balanced throughput and standard telemetry.' },
  peak: { label: 'Peak placement', text: 'Connection pool expanded and cache TTL doubled for high concurrency.' },
  strict: { label: 'Strict anti-cheat', text: 'Lower detection thresholds and instant window-blur lockout.' },
};
const FEED = [
  { type: 'PROCTOR_BLOCKED', text: 'Virtual camera loop blocked in technical HR round', college: 'IIT Delhi', time: '4 mins ago', sev: 'high' },
  { type: 'OFFER_VERIFIED', text: 'Google India offer seal verified for 22CS0142', college: 'IIT Bombay', time: '18 mins ago', sev: 'low' },
  { type: 'EXTENSION_BLOCKED', text: 'Unauthorised DOM-scraper extension blocked', college: 'NIT Trichy', time: '45 mins ago', sev: 'medium' },
  { type: 'WAR_ROOM_OPEN', text: 'Microsoft drive war room opened (184 candidates)', college: 'BITS Pilani', time: '1 hour ago', sev: 'low' },
] as const;
const sevTone = { high: 'red', medium: 'yellow', low: 'green' } as const;
const AUDIT = [
  { action: 'ROLE_CHANGED', by: 'admin@syllabus.ai', target: 'user #418 -> placement-officer', at: '10:42' },
  { action: 'USER_DEACTIVATED', by: 'admin@syllabus.ai', target: 'user #377', at: '09:58' },
  { action: 'DRIVE_CREATED', by: 'po@college.edu', target: 'Amazon SDE-1', at: '09:12' },
];

export default function AdminDashboard() {
  const [mode, setMode] = useState<Mode>('peak');
  const [flushed, setFlushed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="from-secondary to-background-9 flex flex-col justify-between gap-4 rounded-[28px] bg-gradient-to-r p-5 sm:flex-row sm:items-center md:p-6">
        <div className="flex items-center gap-3">
          <span className="relative flex size-3"><span className="bg-ns-green absolute inline-flex size-full animate-ping rounded-full opacity-60" /><span className="bg-ns-green relative inline-flex size-3 rounded-full" /></span>
          <div><p className="text-tagline-1 font-medium text-white">All systems operational</p><p className="text-tagline-3 !text-white/60">API · Database · Cache · Proctor gateway · Uptime 99.98%</p></div>
        </div>
        <Btn variant="ghost" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20" onClick={() => { setFlushed(true); setTimeout(() => setFlushed(false), 2200); }}>
          <RefreshCw className={cx('size-4', flushed && 'animate-spin')} /> {flushed ? 'Cache purged' : 'Purge cache'}
        </Btn>
      </div>

      <PageHeader title="Platform control" sub="Users, hiring activity and security signals across every campus." />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total users" value="1,247" delta="+8.4%" icon={Users} spark={[800, 950, 1050, 1120, 1190, 1247]} />
        <StatCard label="Active students" value="840" icon={GraduationCap} tone="cyan" color="#2cc4d0" spark={[560, 620, 700, 760, 810, 840]} />
        <StatCard label="Recruiters" value="89" icon={Briefcase} tone="yellow" color="#d4b700" spark={[40, 52, 60, 70, 80, 89]} />
        <StatCard label="Companies" value="34" icon={Building2} tone="violet" spark={[10, 16, 22, 26, 30, 34]} />
        <StatCard label="Jobs posted" value="156" icon={FileCode2} tone="red" color="#e8590c" spark={[60, 80, 100, 120, 140, 156]} />
        <StatCard label="Placements" value="394" icon={Award} tone="green" color="#7bc31a" spark={[100, 170, 240, 300, 350, 394]} />
      </div>

      <QuickTiles items={[{ label: 'Users', href: '/dashboard/admin/users', icon: Ic.Users, tone: 'violet' }, { label: 'Roles', href: '/dashboard/admin/roles', icon: Ic.UserCog, tone: 'cyan' }, { label: 'Audit logs', href: '/dashboard/admin/audit-logs', icon: Ic.ScrollText, tone: 'yellow' }, { label: 'Analytics', href: '/dashboard/admin/analytics', icon: Ic.BarChart3, tone: 'green' }, { label: 'Security', href: '/dashboard/admin/audit-logs', icon: Ic.ShieldAlert, tone: 'red' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PromoBanner image="/images/syllabus-stargazer.jpg" badge="Platform health" title="Peak placement mode is on: all services are healthy" text="Connection pool and cache TTL are scaled for the season. Switch to strict anti-cheat before large assessments." cta="View analytics" href="/dashboard/admin/analytics" />
        </div>
        <Leaderboard title="Most active campuses" sub="Weekly active users" rows={[{ name: 'IIT Delhi', sub: '212 users', value: 212 }, { name: 'NIT Trichy', sub: '188 users', value: 188 }, { name: 'BITS Pilani', sub: '164 users', value: 164 }, { name: 'VIT Vellore', sub: '151 users', value: 151 }]} />
      </div>

      <FeaturedRail title="Release and ops calendar" sub="What is coming up" items={[{ org: 'Platform', title: 'Proctoring engine v2', meta: 'Nov 12', tag: 'Release' }, { org: 'Database', title: 'Scheduled maintenance', meta: 'Nov 15 · 02:00 AM', tag: 'Ops' }, { org: 'Security', title: 'Quarterly access review', meta: 'Nov 20', tag: 'Audit' }, { org: 'Platform', title: 'Accreditation reports', meta: 'Nov 28', tag: 'Release' }]} />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="User growth" sub="Registered vs verified profiles" />
          <AreaChart labels={['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']} series={[
            { name: 'Users', color: '#864ffe', values: [800, 950, 1050, 1120, 1190, 1247] },
            { name: 'Verified', color: '#2cc4d0', values: [620, 740, 830, 910, 980, 1040] },
          ]} />
        </Card>
        <Card>
          <CardHeader title="Users by role" />
          <Donut parts={[{ label: 'Students', value: 840, color: '#864ffe' }, { label: 'Recruiters', value: 89, color: '#d4b700' }, { label: 'HR', value: 23, color: '#2cc4d0' }, { label: 'Officers', value: 12, color: '#7bc31a' }, { label: 'Admins', value: 3, color: '#e8590c' }]}
            center={<><span className="text-heading-6 text-secondary font-medium">967</span><span className="text-[10px]">accounts</span></>} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Security feed" action={<Pill tone="red"><ShieldAlert className="size-3" /> 1 high</Pill>} />
          <ul className="space-y-3">
            {FEED.map((f) => (
              <li key={f.text} className="bg-background-2 flex items-center gap-3 rounded-2xl p-3.5">
                <Pill tone={sevTone[f.sev]}>{f.type}</Pill>
                <p className="text-tagline-2 text-secondary flex-1">{f.text}</p>
                <span className="text-tagline-3 hidden shrink-0 sm:block">{f.college} · {f.time}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Operating mode" sub={MODES[mode].text} />
          <div className="space-y-2">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={cx('text-tagline-2 w-full cursor-pointer rounded-2xl border px-4 py-3 text-left font-medium transition-all', mode === m ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 text-secondary hover:border-primary-300')}>{MODES[m].label}</button>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Recent audit log" />
        <Table head={['Action', 'Performed by', 'Target', 'Time']}>
          {AUDIT.map((a) => (
            <tr key={a.action + a.at}><Td><Pill tone="violet">{a.action}</Pill></Td><Td>{a.by}</Td><Td>{a.target}</Td><Td>{a.at}</Td></tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
