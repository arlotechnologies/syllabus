'use client';
import { Check, Download, ShieldCheck, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AreaChart, BarChart, Donut, HBars } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Table, Td, cx } from './ui';
import { Empty, Select, Toolbar, downloadCsv } from './pageKit';
import { api } from '@/lib/api';
import { QuestionBankAdmin } from './AdminQuestionBank';
import { onTableChange } from '@/lib/sync';
import { ROLES_LIST, type Role } from '@/lib/auth';

/* ───────── Users: live accounts from the database (admins can read and edit all) ───────── */
type Prof = { id: string; email: string; full_name: string; role: Role; requested_role: Role | null; created_at: string };
const SAMPLE: Prof[] = [
  { id: 'x1', email: 'student@college.edu', full_name: 'Arjun Mehta', role: 'student', requested_role: null, created_at: '2026-10-01' },
  { id: 'x2', email: 'recruiter@techvision.io', full_name: 'Neha Kapoor', role: 'recruiter', requested_role: null, created_at: '2026-10-03' },
  { id: 'x3', email: 'new.recruiter@acme.example', full_name: 'Sam Rivera', role: 'student', requested_role: 'recruiter', created_at: '2026-11-08' },
];

function useProfiles() {
  const [rows, setRows] = useState<Prof[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'sample'>('loading');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await api.admin.users();
    // No database, or not signed in as an admin: show the sample accounts instead.
    if (error && (error.status === 503 || error.status === 401 || error.status === 0)) { setRows((r) => (r.length ? r : SAMPLE)); setState('sample'); return; }
    if (error) { setMsg(error.message); setState('error'); return; }
    setRows((data ?? []) as Prof[]); setState('ready');
  }, []);
  useEffect(() => {
    void load();
    return onTableChange('users', () => void load());
  }, [load]);
  const update = async (id: string, patch: Partial<Pick<Prof, 'role' | 'requested_role'>>) => {
    if (state === 'sample') { setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x))); return; }
    const before = rows;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const { error } = await api.admin.updateUser(id, patch);
    if (error) { setRows(before); setMsg(error.message); return; }
    setMsg('');
  };
  return { rows, state, msg, update, reload: load };
}

export function Users() {
  const { rows, state, msg, update } = useProfiles();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('All');
  const list = rows.filter((r) => (role === 'All' || r.role === role) && `${r.full_name} ${r.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="User management" sub={state === 'sample' ? 'Sample users shown. Sign in as an admin with the database connected to manage real accounts.' : 'Live accounts from the database. A role change applies on that user\'s next request.'} actions={<Pill tone={state === 'ready' ? 'green' : 'yellow'}>{state === 'ready' ? `${rows.length} users` : state}</Pill>} />
      {msg && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{msg}</p>}
      <Toolbar q={q} setQ={setQ} placeholder="Search by name or email"><Select label="Role" value={role} onChange={setRole} options={['All', ...ROLES_LIST]} /></Toolbar>
      {state === 'loading' ? <Empty title="Loading users..." /> : list.length === 0 ? <Empty title="No users match" /> : (
        <Card><Table head={['User', 'Role', 'Requested', 'Joined']}>{list.map((r) => (
          <tr key={r.id}><Td><span className="flex items-center gap-3"><Avatar name={r.full_name || r.email} size="sm" /><span className="leading-tight"><span className="block font-medium">{r.full_name || '(no name)'}</span><span className="text-tagline-3">{r.email}</span></span></span></Td>
            <Td><select aria-label={`Role of ${r.email}`} value={r.role} onChange={(e) => void update(r.id, { role: e.target.value as Role })} className="text-tagline-3 cursor-pointer rounded-full border border-stroke-3 bg-white px-2 py-1">{ROLES_LIST.map((x) => <option key={x}>{x}</option>)}</select></Td>
            <Td>{r.requested_role ? <Pill tone="yellow">{r.requested_role}</Pill> : '-'}</Td><Td>{r.created_at.slice(0, 10)}</Td></tr>))}</Table></Card>
      )}
    </div>
  );
}

/* ───────── Roles: approve access requests + permission matrix ───────── */
const PERMS: [string, Record<Role, boolean>][] = [
  ['View own dashboard', { student: true, recruiter: true, 'placement-officer': true, hr: true, admin: true }],
  ['Apply to jobs and drives', { student: true, recruiter: false, 'placement-officer': false, hr: false, admin: true }],
  ['Post jobs and manage pipeline', { student: false, recruiter: true, 'placement-officer': false, hr: true, admin: true }],
  ['Create and run campus drives', { student: false, recruiter: false, 'placement-officer': true, hr: false, admin: true }],
  ['Approve offers', { student: false, recruiter: false, 'placement-officer': false, hr: true, admin: true }],
  ['Manage users and roles', { student: false, recruiter: false, 'placement-officer': false, hr: false, admin: true }],
];
export function RoleAssignment() {
  const { rows, state, msg, update } = useProfiles();
  const pending = rows.filter((r) => r.requested_role);
  return (
    <div className="space-y-6">
      <PageHeader title="Role assignment" sub="People who sign up start as students. Approve the role they asked for, or decline it." />
      {msg && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{msg}</p>}
      <Card><CardHeader title="Pending requests" sub={`${pending.length} waiting`} />
        {state === 'loading' ? <p className="py-6 text-center">Loading...</p> : pending.length === 0 ? <p className="py-6 text-center">No pending role requests.</p> : (
          <ul className="space-y-3">{pending.map((r) => (
            <li key={r.id} className="bg-background-2 flex flex-wrap items-center gap-3 rounded-2xl p-3.5"><Avatar name={r.full_name || r.email} size="sm" /><div className="min-w-[160px] flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{r.full_name || r.email}</p><p className="text-tagline-3">{r.email}</p></div>
              <Pill tone="yellow">wants {r.requested_role}</Pill>
              <Btn onClick={() => void update(r.id, { role: r.requested_role as Role, requested_role: null })}><Check className="size-4" /> Approve</Btn>
              <Btn variant="ghost" onClick={() => void update(r.id, { requested_role: null })}><X className="size-4" /> Decline</Btn></li>))}</ul>
        )}</Card>
      <Card><CardHeader title="What each role can do" /><Table head={['Permission', ...ROLES_LIST]}>{PERMS.map(([p, m]) => <tr key={p}><Td className="font-medium">{p}</Td>{ROLES_LIST.map((r) => <Td key={r}>{m[r] ? <Check className="size-4 text-[#3f8a00]" /> : <span className="text-secondary/25">-</span>}</Td>)}</tr>)}</Table></Card>
    </div>
  );
}

/* ───────── Audit logs: the audit_log table for admins, sample events otherwise ───────── */
type AuditEvent = { at: string; action: string; by: string; target: string; sev: string };
const AUDIT: AuditEvent[] = [
  { at: '2026-11-10 10:42', action: 'ROLE_CHANGED', by: 'admin', target: 'user 418 to placement-officer', sev: 'medium' }, { at: '2026-11-10 09:58', action: 'USER_DEACTIVATED', by: 'admin', target: 'user 377', sev: 'medium' },
  { at: '2026-11-10 09:12', action: 'DRIVE_CREATED', by: 'po@college.edu', target: 'Amazon SDE-1', sev: 'low' }, { at: '2026-11-09 18:30', action: 'OFFER_VERIFIED', by: 'hr@tcs.com', target: 'SYL-OFFER-22CS0142', sev: 'low' },
  { at: '2026-11-09 16:05', action: 'PROCTOR_BLOCKED', by: 'system', target: 'Virtual camera, IIT Delhi', sev: 'high' }, { at: '2026-11-09 11:20', action: 'LOGIN_FAILED', by: 'unknown', target: '5 attempts from one address', sev: 'high' },
];
function useAudit() {
  const [events, setEvents] = useState<AuditEvent[] | null>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const { data, error } = await api.admin.audit();
      if (!mounted) { return; }
      if (error || !data) { setEvents((e) => e ?? AUDIT); setLive(false); return; }
      setLive(true);
      setEvents(data.map((a) => ({ at: new Date(a.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }), action: a.action, by: a.actor, target: a.target, sev: a.severity })));
    };
    void load();
    const off = onTableChange('audit_log', () => void load());
    return () => { mounted = false; off(); };
  }, []);
  return { events, live };
}

export function AuditLogs() {
  const [q, setQ] = useState('');
  const [sev, setSev] = useState('All');
  const { events, live } = useAudit();
  const list = (events ?? []).filter((a) => (sev === 'All' || a.sev === sev) && `${a.action} ${a.by} ${a.target}`.toLowerCase().includes(q.toLowerCase()));
  const tone = { low: 'green', medium: 'yellow', high: 'red' } as const;
  return (
    <div className="space-y-6">
      <PageHeader title="Audit logs" sub={live ? 'Live events from the database: role changes and edits to shared college data.' : 'Sample events. Sign in as an admin with the database connected to see the real log.'} actions={<Btn variant="ghost" onClick={() => downloadCsv('audit-log.csv', list.map((a) => ({ Time: a.at, Action: a.action, By: a.by, Target: a.target, Severity: a.sev })))}><Download className="size-4" /> Export CSV</Btn>} />
      <Toolbar q={q} setQ={setQ} placeholder="Search events"><Select label="Severity" value={sev} onChange={setSev} options={['All', 'low', 'medium', 'high']} /></Toolbar>
      {events === null ? <Empty title="Loading events..." /> : list.length === 0 ? <Empty title="No events" /> : <Card><Table head={['Time', 'Action', 'By', 'Target', 'Severity']}>{list.map((a, i) => <tr key={`${a.at}${a.action}${i}`}><Td>{a.at}</Td><Td><Pill tone="violet">{a.action}</Pill></Td><Td>{a.by}</Td><Td>{a.target}</Td><Td><Pill tone={tone[a.sev as keyof typeof tone]}>{a.sev}</Pill></Td></tr>)}</Table></Card>}
    </div>
  );
}

/* ───────── System analytics ───────── */
export function SystemAnalytics() {
  return (
    <div className="space-y-6">
      <PageHeader title="System analytics" sub="Traffic, sign-ups and platform health (sample data)." />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Daily active users" /><AreaChart labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} series={[{ name: 'Students', color: '#864ffe', values: [520, 610, 580, 690, 640, 310, 280] }, { name: 'Recruiters', color: '#2cc4d0', values: [60, 72, 70, 85, 80, 22, 18] }]} /></Card>
        <Card><CardHeader title="Feature usage" /><HBars items={[{ label: 'ATS score', value: 82, color: '#864ffe', suffix: '%' }, { label: 'Mock interviews', value: 64, color: '#2cc4d0', suffix: '%' }, { label: 'Job applications', value: 71, color: '#7bc31a', suffix: '%' }, { label: 'Courses', value: 48, color: '#d4b700', suffix: '%' }]} /></Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="Sign-ups per month" /><BarChart items={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m, i) => ({ label: m, value: [90, 140, 210, 320, 260, 180][i] }))} /></Card>
        <Card><CardHeader title="Users by role" /><Donut parts={[{ label: 'Students', value: 840, color: '#864ffe' }, { label: 'Recruiters', value: 89, color: '#d4b700' }, { label: 'HR', value: 23, color: '#2cc4d0' }, { label: 'Officers', value: 12, color: '#7bc31a' }]} center={<ShieldCheck className="text-primary-500 size-6" />} /></Card>
      </div>
    </div>
  );
}

const MAP: Record<string, () => React.JSX.Element> = { 'question-bank': QuestionBankAdmin, users: Users, roles: RoleAssignment, 'audit-logs': AuditLogs, analytics: SystemAnalytics };
export default function AdminPages({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
export { cx };
