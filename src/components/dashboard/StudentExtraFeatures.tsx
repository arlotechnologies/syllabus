'use client';

import {
  ArrowRight,
  Bell,
  Check,
  Code2,
  Edit,
  FileCheck,
  Layers,
  Plus,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from '@/lib/auth';
import { api } from '@/lib/api';
import { onTableChange } from '@/lib/sync';
import { HBars, Ring } from './charts';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Progress, cx } from './ui';

/* ───────────────────────── 1. Career Hub ───────────────────────── */
export function CareerHub() {
  const [track, setTrack] = useState<'swe' | 'ai' | 'cloud' | 'core'>('swe');
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Solve 2 Graph Dynamic Programming problems (Striver SDE Sheet)', done: true, tag: 'DSA' },
    { id: 2, text: 'Review Kafka consumer group partition rebalancing architecture', done: true, tag: 'System Design' },
    { id: 3, text: 'Implement Redis distributed lock with redlock algorithm', done: false, tag: 'Backend' },
    { id: 4, text: 'Quantify metrics in Google XYZ format for Project 2 in Resume Builder', done: false, tag: 'Resume' },
  ]);

  const tracks = [
    { id: 'swe', label: 'Full-Stack SDE', icon: Code2, ready: 92, sprint: 'Sprint 4: Distributed Systems' },
    { id: 'ai', label: 'AI & Machine Learning', icon: Sparkles, ready: 84, sprint: 'Sprint 3: Vector Embeddings & RAG' },
    { id: 'cloud', label: 'Cloud & DevOps', icon: Layers, ready: 78, sprint: 'Sprint 2: Kubernetes & Terraform' },
    { id: 'core', label: 'Systems & Embedded', icon: Terminal, ready: 80, sprint: 'Sprint 3: RTOS & Memory Management' },
  ] as const;

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const activeTrack = tracks.find(t => t.id === track) || tracks[0];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Career Acceleration"
        title="Career Hub"
        sub="Your centralized command center for placement prep, sprint objectives, and active opportunities."
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost">Placement Guidelines</Btn>
            <Btn variant="primary">Download Roadmap PDF</Btn>
          </div>
        }
      />

      {/* Track Selector & Readiness */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tracks.map(t => {
          const Icon = t.icon;
          const isSel = t.id === track;
          return (
            <button
              key={t.id}
              onClick={() => setTrack(t.id)}
              className={cx(
                'group relative rounded-3xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5',
                isSel ? 'border-primary-500 bg-primary-50/50 shadow-md ring-1 ring-primary-500' : 'border-stroke-4 bg-white hover:border-primary-200'
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cx('flex size-11 items-center justify-center rounded-2xl', isSel ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600')}>
                  <Icon className="size-5" />
                </span>
                <span className="text-tagline-2 font-semibold text-primary-700">{t.ready}% Ready</span>
              </div>
              <p className="mt-3 font-semibold text-secondary">{t.label}</p>
              <p className="mt-1 text-tagline-3 text-secondary/60">{t.sprint}</p>
              <div className="mt-3">
                <Progress value={t.ready} tone="violet" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Daily Sprint Checklist */}
        <div className="space-y-6 xl:col-span-7">
          <Card>
            <CardHeader
              title="Daily Sprint Tasks"
              sub={`Tailored specifically for ${activeTrack.label} placement season readiness.`}
              action={<Pill tone="emerald">Streak: 14 Days 🔥</Pill>}
            />
            <div className="space-y-3">
              {tasks.map(t => (
                <div
                  key={t.id}
                  onClick={() => toggleTask(t.id)}
                  className={cx(
                    'flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all',
                    t.done ? 'border-emerald-200 bg-emerald-50/40 text-secondary/60' : 'border-stroke-4 bg-white hover:border-primary-300'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cx('flex size-6 items-center justify-center rounded-lg border', t.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stroke-4 bg-white')}>
                      {t.done && <Check className="size-4" />}
                    </span>
                    <span className={cx('text-tagline-2 font-medium', t.done && 'line-through')}>{t.text}</span>
                  </div>
                  <Pill tone={t.done ? 'emerald' : 'violet'}>{t.tag}</Pill>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between pt-2">
              <span className="text-tagline-3 text-secondary/60">
                {tasks.filter(t => t.done).length} of {tasks.length} completed today
              </span>
              <Btn variant="ghost" size="sm" onClick={() => setTasks(prev => [...prev, { id: Date.now(), text: 'New custom task', done: false, tag: 'Prep' }])}>
                <Plus className="mr-1 size-4" /> Add Custom Task
              </Btn>
            </div>
          </Card>

          {/* Hiring Drive Radar */}
          <Card>
            <CardHeader title="Campus Placement Pipeline" sub="Real-time status of university registered enterprise drives." />
            <div className="space-y-4">
              {[
                { company: 'Google India', role: 'Software Engineer (SWE-1)', ctc: '₹34.5 LPA', date: 'Nov 18, 2026', status: 'OA Cleared · Round 1 Live' },
                { company: 'Microsoft', role: 'Cloud Solution Associate', ctc: '₹28.0 LPA', date: 'Nov 22, 2026', status: 'Application Shortlisted' },
                { company: 'Atlassian', role: 'Frontend Engineer', ctc: '₹32.0 LPA', date: 'Nov 26, 2026', status: 'Technical Screening' },
              ].map(d => (
                <div key={d.company} className="flex flex-col justify-between gap-3 rounded-2xl border border-stroke-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <Avatar name={d.company} />
                    <div>
                      <p className="font-semibold text-secondary">{d.company}</p>
                      <p className="text-tagline-3 text-secondary/70">{d.role} • <span className="font-semibold text-emerald-600">{d.ctc}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="text-right">
                      <p className="text-tagline-3 font-medium text-secondary">{d.date}</p>
                      <span className="inline-block rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-700">{d.status}</span>
                    </div>
                    <Btn variant="outline" size="sm">Details</Btn>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Readiness Overview & SDE Competencies */}
        <div className="space-y-6 xl:col-span-5">
          <Card className="flex flex-col items-center justify-center p-6 text-center">
            <Ring value={activeTrack.ready} size={150} stroke={13} color="#864ffe" />
            <p className="mt-4 font-semibold text-secondary text-lg">Overall Placement Readiness</p>
            <p className="mt-1 text-tagline-3 text-secondary/60 max-w-xs">
              Based on ATS score, mock assessments, LeetCode problems solved, and campus placement benchmarks.
            </p>
            <div className="mt-5 w-full border-t border-stroke-4 pt-4">
              <Btn variant="primary" className="w-full">
                Schedule AI Mock Interview <ArrowRight className="ml-1.5 size-4" />
              </Btn>
            </div>
          </Card>

          <Card>
            <CardHeader title="Core Competency Matrix" sub="SDE Track Target Benchmarks" />
            <HBars
              items={[
                { label: 'Data Structures & Algorithms', value: 92, max: 100, suffix: '%' },
                { label: 'System Design & Distributed Arch', value: 78, max: 100, suffix: '%', color: '#2cc4d0' },
                { label: 'Database & Caching (SQL/Redis)', value: 85, max: 100, suffix: '%', color: '#7bc31a' },
                { label: 'Problem Solving Speed (HackerRank)', value: 88, max: 100, suffix: '%', color: '#d4b700' },
              ]}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 7. Notifications ───────────────────────── */
type Notification = {
  id: string;
  type: string;
  title: string;
  sub: string;
  read: boolean;
  created_at: string;
};

export function Notifications() {
  const { profile } = useSession();
  const [filter, setFilter] = useState<'all' | 'drives' | 'interviews' | 'alerts'>('all');
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        if (profile) {
          const { data, error } = await api.notifications.list();
          if (!mounted) {return;}
          setError(error ? `Could not load your notifications. ${error.message}` : '');
          if (!error && data) { setItems(data); }
        }
      } finally {
        if (mounted) {setLoading(false);}
      }
    };
    void load();
    // Live: new or updated notifications arrive through the sync stream.
    const off = onTableChange('notifications', () => void load());
    return () => { mounted = false; off(); };
  }, [profile]);

  const markAsRead = async (id: string) => {
    if (!profile) {return;}
    setItems(prev => prev.map(i => i.id === id ? { ...i, read: true } : i));
    const result = await api.notifications.markRead(id);
    if (result.error) { setError(`Could not mark this as read. ${result.error.message}`); return; }
    setError('');
  };

  const markAllRead = async () => {
    if (!profile) {return;}
    const result = await api.notifications.markAllRead();
    if (result.error) { setError(`Could not mark all as read. ${result.error.message}`); return; }
    setError('');
    setItems(prev => prev.map(i => ({ ...i, read: true })));
  };

  const filtered = items.filter(i => filter === 'all' || i.type === filter);
  const unreadCount = items.filter(i => !i.read).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader badge="Activity Stream" title="Notifications" sub="Loading your notifications..." />
        <div className="flex items-center justify-center py-20 text-secondary/60">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Activity Stream"
        title="Notifications"
        sub={`Real-time alerts on drive schedules, interview calls, test evaluations, and mentor messages.${unreadCount > 0 ? ` ${unreadCount} unread.` : ''}`}
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost" size="sm" onClick={markAllRead} disabled={items.length === 0 || items.every(i => i.read)}>
              <Check className="mr-1.5 size-4" /> Mark All as Read
            </Btn>
          </div>
        }
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', 'drives', 'interviews', 'alerts'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cx(
              'rounded-xl px-4 py-2 text-tagline-2 font-semibold capitalize transition-all',
              filter === tab ? 'bg-primary-600 text-white shadow-sm' : 'bg-white border border-stroke-4 text-secondary hover:bg-primary-50'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{error}</p>}

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-14 text-center">
          <Bell className="size-8 text-primary-400" />
          <p className="text-tagline-1 font-medium text-secondary">No notifications yet</p>
          <p className="text-tagline-3 text-secondary/60">Alerts will appear here when drives, interviews, or score updates happen.</p>
        </Card>
      ) : (
        <Card>
          <div className="divide-y divide-stroke-4">
            {filtered.map(item => (
              <div key={item.id} onClick={() => !item.read && markAsRead(item.id)} className={cx('flex items-start gap-4 p-4 cursor-pointer hover:bg-primary-50/30 transition-colors', !item.read && 'bg-primary-50/30 border-l-2 border-primary-500')}>
                <span className={cx('mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl', !item.read ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700')}>
                  <Bell className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className={cx('font-semibold text-secondary', !item.read && 'text-primary-900')}>{item.title}</p>
                    <span className="text-tagline-3 text-secondary/50">{new Date(item.created_at).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-tagline-3 text-secondary/70">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ───────────────────────── 8. Profile ───────────────────────── */
type ProfileForm = {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  rollNumber: string;
  cgpa: string;
};

export function Profile() {
  const { status, profile } = useSession();
  const [data, setData] = useState<ProfileForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    fullName: '', email: '', phone: '', college: '', rollNumber: '', cgpa: '',
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        if (profile) {
          const { data: row, error } = await api.profile.get();
          if (!error && row) {
            setData({
              fullName: row.full_name ?? profile.fullName,
              email: row.email ?? profile.email,
              phone: row.phone ?? '',
              college: row.college ?? '',
              rollNumber: row.roll_number ?? '',
              cgpa: row.cgpa ? String(row.cgpa) : '',
            });
          }
        }
      } catch {
        /* fall back to session profile */
      } finally {
        if (mounted) {setLoading(false);}
      }
    };
    void load();
    return () => { mounted = false; };
  }, [profile]);

  const initials = (profile?.fullName ?? '').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'DP';

  const handleSave = async () => {
    if (!profile) {return;}
    const cgpa = form.cgpa.trim() ? Number(form.cgpa) : null;
    if (cgpa !== null && !(cgpa >= 0 && cgpa <= 10)) {
      setSaveError('CGPA must be a number from 0 to 10.');
      return;
    }
    setSaveError('');
    setSaveStatus('saving');
    // Email and role belong to sign-in and admins, so only these fields are sent.
    const { data: row, error } = await api.profile.update({
      full_name: form.fullName.trim() || profile.fullName,
      phone: form.phone.trim() || null,
      college: form.college.trim() || null,
      roll_number: form.rollNumber.trim() || null,
      cgpa,
    });
    if (error || !row) {
      setSaveError(`Could not save your profile. ${error?.message ?? 'Your profile was not found.'}`);
      setSaveStatus('idle');
      return;
    }
    setData({
      fullName: row.full_name ?? profile.fullName,
      email: row.email ?? profile.email,
      phone: row.phone ?? '',
      college: row.college ?? '',
      rollNumber: row.roll_number ?? '',
      cgpa: row.cgpa === null ? '' : String(row.cgpa),
    });
    setSaveStatus('saved');
    setEditing(false);
    setTimeout(() => setSaveStatus('idle'), 1500);
  };

  const cgpaDisplay = data?.cgpa ? `${data.cgpa} / 10` : '—';
  const tier = (data?.cgpa && parseFloat(data.cgpa) >= 8.5) ? 'Tier-1 Eligible' : 'Building Profile';

  if (status === 'loading' || loading) {
    return (
      <div className="space-y-6">
        <PageHeader badge="Student Dossier" title="Student Profile" sub="Loading your profile..." />
        <div className="flex items-center justify-center py-20 text-secondary/60">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader badge="Student Dossier" title="Student Profile" sub="Sign in to view your profile." />
        <Card className="flex flex-col items-center gap-4 py-16 text-center">
          <Btn variant="primary" onClick={() => window.location.assign('/login')}>Sign In</Btn>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Student Dossier"
        title="Student Profile"
        sub="Your verified academic credentials, verified skills, and institutional placement enrollment details."
        actions={
          <div className="flex gap-2">
            <Btn variant="outline" size="sm" onClick={() => { setForm(data ?? { fullName: profile.fullName, email: profile.email, phone: '', college: '', rollNumber: '', cgpa: '' }); setEditing(true); }}>
              <Edit className="mr-1.5 size-4" /> Edit
            </Btn>
            {saveStatus === 'saved' && <Btn variant="ghost" size="sm" className="text-[#3f8a00]">Saved</Btn>}
          </div>
        }
      />

      {editing && (
        <Card className="bg-primary-50 border-primary-200">
          <CardHeader title="Edit Profile" sub="Changes are saved to your Supabase profile." />
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">Full Name</label>
                <input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-stroke-4 bg-white px-3 py-2 text-tagline-2 text-secondary focus:border-primary-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">Email</label>
                <input value={form.email} readOnly aria-label="Email" title="Your sign-in email can't be changed here" className="w-full rounded-xl border border-stroke-4 bg-background-3 px-3 py-2 text-tagline-2 text-secondary/60 focus:outline-none" />
              </div>
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-stroke-4 bg-white px-3 py-2 text-tagline-2 text-secondary focus:border-primary-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">College / University</label>
                <input value={form.college} onChange={e => setForm({ ...form, college: e.target.value })} className="w-full rounded-xl border border-stroke-4 bg-white px-3 py-2 text-tagline-2 text-secondary focus:border-primary-400 focus:outline-none" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">Roll Number</label>
                <input value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} className="w-full rounded-xl border border-stroke-4 bg-white px-3 py-2 text-tagline-2 text-secondary focus:border-primary-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-tagline-3 font-semibold text-secondary block mb-1">CGPA</label>
                <input value={form.cgpa} onChange={e => setForm({ ...form, cgpa: e.target.value })} className="w-full rounded-xl border border-stroke-4 bg-white px-3 py-2 text-tagline-2 text-secondary focus:border-primary-400 focus:outline-none" />
              </div>
            </div>
            {saveError && <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{saveError}</p>}
            <div className="flex gap-3 pt-4">
              <Btn variant="primary" onClick={handleSave} disabled={saveStatus === 'saving'}>{saveStatus === 'saving' ? 'Saving...' : 'Save Changes'}</Btn>
              <Btn variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Column: Avatar & Basic Info */}
        <div className="space-y-6 xl:col-span-4">
          <Card className="flex flex-col items-center p-6 text-center">
            <div className="relative">
              <span className={cx('flex size-24 items-center justify-center rounded-3xl shadow-md', initials.length > 0 ? 'bg-gradient-to-tr from-primary-600 to-violet-400 text-white' : 'bg-background-4 text-secondary/30')}>
                {initials || '?'}
              </span>
              <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-emerald-500 text-white ring-4 ring-white">
                <Check className="size-4" />
              </span>
            </div>
            <p className="mt-4 font-semibold text-secondary text-xl">{profile.fullName}</p>
            <p className="text-tagline-2 text-primary-700 font-medium">{data?.college || 'B.Tech Computer Science & Engineering'}</p>
            <p className="text-tagline-3 text-secondary/60">Class of 2026 • {data?.rollNumber ? `Roll #${data.rollNumber}` : 'Roll #—'}</p>

            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              <Pill tone="emerald">CGPA {cgpaDisplay}</Pill>
              <Pill tone="violet">{tier}</Pill>
              <Pill tone="amber">Supabase Verified</Pill>
            </div>

            <div className="mt-6 w-full space-y-2 border-t border-stroke-4 pt-4 text-left text-tagline-3">
              <div className="flex items-center justify-between">
                <span className="text-secondary/60">Email</span>
                <span className="font-semibold text-secondary truncate max-w-xs">{data?.email || profile.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary/60">Phone</span>
                <span className="font-semibold text-secondary">{data?.phone || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary/60">University</span>
                <span className="font-semibold text-secondary">{data?.college || '—'}</span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Verified Coding Handles" />
            <div className="space-y-3">
              {[
                { label: 'LeetCode', val: 'Rating 1,980 (Top 4%)', icon: Code2 },
                { label: 'GitHub', val: '480 Contributions this year', icon: Terminal },
                { label: 'HackerRank', val: '6-Star Problem Solving', icon: Trophy },
              ].map(h => {
                const Icon = h.icon;
                return (
                  <div key={h.label} className="flex items-center justify-between rounded-xl border border-stroke-4 p-3">
                    <div className="flex items-center gap-2.5">
                      <Icon className="size-4 text-primary-600" />
                      <span className="font-semibold text-secondary text-sm">{h.label}</span>
                    </div>
                    <span className="text-tagline-3 text-secondary/70">{h.val}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column: Academic Details & Verified Certs */}
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <CardHeader title="Institutional Academic Records" sub="Verified by the University Placement Cell" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-stroke-4 p-4">
                <p className="text-tagline-3 text-secondary/60">Semester CGPA Progression</p>
                <p className="text-heading-5 font-bold text-secondary mt-1">{cgpaDisplay} Cumulative</p>
                <p className="text-tagline-3 text-emerald-600 font-medium mt-1">Zero backlogs • 100% attendance eligibility</p>
              </div>
              <div className="rounded-2xl border border-stroke-4 p-4">
                <p className="text-tagline-3 text-secondary/60">Active Placement Status</p>
                <p className="text-heading-5 font-bold text-primary-600 mt-1">{tier}</p>
                <p className="text-tagline-3 text-secondary/70 mt-1">Eligible for &gt;₹20 LPA super-dream drives</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Verified Professional Certifications" sub="Blockchain & cryptographically stamped credentials" />
            <div className="space-y-3">
              {[
                { title: 'AWS Certified Cloud Practitioner (CLF-C02)', org: 'Amazon Web Services', date: 'Valid thru 2028', id: 'AWS-991204' },
                { title: 'Meta Certified Front-End Developer', org: 'Coursera / Meta', date: 'Issued Aug 2026', id: 'META-771829' },
                { title: 'Algorithms Specialization (Stanford)', org: 'Stanford Online', date: 'Issued May 2026', id: 'STAN-449102' },
              ].map(c => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-stroke-4 p-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <FileCheck className="size-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-secondary">{c.title}</p>
                      <p className="text-tagline-3 text-secondary/60">{c.org} • {c.date}</p>
                    </div>
                  </div>
                  <Btn variant="outline" size="sm">Verify</Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

