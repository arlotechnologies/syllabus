'use client';
import { Bell, Camera, Check, Download, Lock, LogOut, Plus, Save, Trash2, User, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { signOut, useSession } from '@/lib/auth';
import { useSynced } from '@/lib/sync';
import { EVENTS_KEY, RSVP_KEY, defaults as defaultEvents, type EventsDoc, type Rsvps } from './EventsEngine';
import { TALENT_KEY, type TalentDoc } from './talent';
import { Field, downloadText, inputCls } from './pageKit';
import { Avatar, Btn, Card, CardHeader, PageHeader, Pill, Progress, Tabs, cx } from './ui';

/* ───────────────────────── Data ───────────────────────── */
export type ProfileDoc = {
  fullName: string; headline: string; bio: string; phone: string; location: string;
  linkedin: string; github: string; portfolio: string;
  avatar: string; skills: string[]; targetRole: string; availability: string;
  college: string; branch: string; gradYear: string; rollNumber: string; cgpa: string;
  organisation: string; jobTitle: string;
};
const EMPTY_PROFILE: ProfileDoc = {
  fullName: '', headline: '', bio: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', avatar: '', skills: [], targetRole: '', availability: 'Open to opportunities',
  college: '', branch: '', gradYear: '', rollNumber: '', cgpa: '', organisation: '', jobTitle: '',
};
export type SettingsDoc = {
  notify: { jobs: boolean; applications: boolean; interviews: boolean; events: boolean; digest: boolean; browser: boolean };
  privacy: { recruiters: boolean; leaderboard: boolean; resume: boolean };
  prefs: { compilerLang: string; aiPersonalise: boolean; digestDay: string };
  a11y: { largeText: boolean; reduceMotion: boolean; highContrast: boolean };
};
export const DEFAULT_SETTINGS: SettingsDoc = {
  notify: { jobs: true, applications: true, interviews: true, events: true, digest: false, browser: false },
  privacy: { recruiters: true, leaderboard: true, resume: true },
  prefs: { compilerLang: 'python', aiPersonalise: true, digestDay: 'Monday' },
  a11y: { largeText: false, reduceMotion: false, highContrast: false },
};
export const SETTINGS_KEY = 'syllabus-settings';
export const PROFILE_KEY = 'syllabus-profile';

/** Settings with any missing field filled in, so data saved by an older version still works. */
export function withDefaults(s: Partial<SettingsDoc> | null | undefined): SettingsDoc {
  return {
    notify: { ...DEFAULT_SETTINGS.notify, ...(s?.notify ?? {}) },
    privacy: { ...DEFAULT_SETTINGS.privacy, ...(s?.privacy ?? {}) },
    prefs: { ...DEFAULT_SETTINGS.prefs, ...(s?.prefs ?? {}) },
    a11y: { ...DEFAULT_SETTINGS.a11y, ...(s?.a11y ?? {}) },
  };
}

/** Applies accessibility settings to the whole app. Mounted once in the dashboard shell. */
export function SettingsApplier() {
  const [raw] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const { a11y } = withDefaults(raw);
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = a11y.largeText ? '112.5%' : '';
    root.toggleAttribute('data-reduce-motion', a11y.reduceMotion);
    root.toggleAttribute('data-high-contrast', a11y.highContrast);
    let el = document.getElementById('syllabus-a11y');
    if (!el) { el = document.createElement('style'); el.id = 'syllabus-a11y'; document.head.appendChild(el); }
    el.textContent = 'html[data-reduce-motion] *,html[data-reduce-motion] *::before,html[data-reduce-motion] *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}html[data-high-contrast]{filter:contrast(1.18)}';
  }, [a11y.largeText, a11y.reduceMotion, a11y.highContrast]);
  return null;
}

/**
 * Keeps a student's card in the recruiter directory in step with their profile and privacy choice.
 * The card appears only when "Let recruiters find my profile" is on and the profile has a name and a skill.
 */
export function TalentPublisher() {
  const { status, profile } = useSession();
  const [raw] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const [p] = useSynced<ProfileDoc>(PROFILE_KEY, EMPTY_PROFILE);
  const [, setDoc] = useSynced<TalentDoc>(TALENT_KEY, { people: {} });
  const id = profile?.id ?? 'me';
  const visible = withDefaults(raw).privacy.recruiters;
  const name = (p?.fullName || profile?.fullName || '').trim();
  const skills = p?.skills ?? [];
  const sig = JSON.stringify([visible, name, p?.headline, p?.college, p?.branch, p?.cgpa, skills, p?.location, p?.targetRole, p?.availability]);
  useEffect(() => {
    if (status !== 'ready') { return; }
    const t = setTimeout(() => {
      setDoc((d) => {
        const people = { ...(d?.people ?? {}) };
        if (!visible || !name || skills.length === 0) {
          if (!(id in people)) { return d ?? { people }; }
          delete people[id]; return { people };
        }
        const card = { id, name, headline: p?.headline ?? '', college: p?.college ?? '', branch: p?.branch ?? '', cgpa: Number(p?.cgpa) || 0, skills, city: p?.location ?? '', target: p?.targetRole ?? '', availability: p?.availability ?? '' };
        const prev = people[id];
        if (prev && JSON.stringify({ ...prev, at: '' }) === JSON.stringify({ ...card, at: '' })) { return d ?? { people }; }
        people[id] = { ...card, at: new Date().toISOString() };
        return { people };
      });
    }, 1500);
    return () => clearTimeout(t);
    // sig captures every field the card is built from
  }, [status, id, sig, setDoc]); // eslint-disable-line
  return null;
}

/**
 * Browser reminders for events you RSVP'd to: one when it starts within a day and one within the hour.
 * Only runs while a dashboard tab is open, and only when "Events I RSVP to" and browser notifications are on.
 */
export function EventReminders() {
  const { profile } = useSession();
  const [raw] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const [doc] = useSynced<EventsDoc>(EVENTS_KEY, { events: null });
  const [rsvps] = useSynced<Rsvps>(RSVP_KEY, {});
  const me = profile?.id ?? 'me';
  const n = withDefaults(raw).notify;
  useEffect(() => {
    if (!n.events || !n.browser || typeof Notification === 'undefined' || Notification.permission !== 'granted') { return; }
    const check = () => {
      const events = doc?.events ?? defaultEvents();
      const sent: string[] = JSON.parse(localStorage.getItem('syllabus-reminders-sent') ?? '[]');
      let changed = false;
      for (const e of events) {
        if (!(rsvps?.[e.id] ?? []).includes(me)) { continue; }
        const mins = (new Date(e.start).getTime() - Date.now()) / 60_000;
        for (const [tag, limit] of [['1h', 60], ['1d', 1440]] as const) {
          const key = `${e.id}:${tag}:${e.start}`;
          if (mins > 0 && mins <= limit && !sent.includes(key)) {
            // Fire only the tightest window that applies, and mark the wider one as sent too.
            sent.push(key); changed = true;
            if (tag === '1h' || mins > 60) { new Notification(`${e.title}`, { body: tag === '1h' ? 'Starts within the hour.' : 'Starts within a day.' }); }
          }
        }
      }
      if (changed) { localStorage.setItem('syllabus-reminders-sent', JSON.stringify(sent.slice(-200))); }
    };
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, [n.events, n.browser, doc, rsvps, me]);
  return null;
}

/* ───────────────────────── Helpers ───────────────────────── */
async function squarePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) { throw new Error('Choose an image file.'); }
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas'); c.width = 192; c.height = 192;
  const g = c.getContext('2d'); if (!g) { throw new Error('Could not read the image.'); }
  g.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 192, 192);
  return c.toDataURL('image/jpeg', 0.85);
}

function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1"><p className="text-tagline-2 text-secondary font-medium">{label}</p>{hint && <p className="text-tagline-3">{hint}</p>}</div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors', on ? 'bg-primary-500' : 'bg-stroke-3')}>
        <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', on ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}

/* ───────────────────────── Profile ───────────────────────── */
export function ProfilePage({ role }: { role: string }) {
  const { profile } = useSession();
  const [saved, setSaved] = useSynced<ProfileDoc>(PROFILE_KEY, EMPTY_PROFILE);
  const [form, setForm] = useState<ProfileDoc>(EMPTY_PROFILE);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [skill, setSkill] = useState('');
  const [busy, setBusy] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const student = role === 'student';

  // Load the saved profile once it arrives, unless the user has already started typing.
  useEffect(() => {
    if (dirty) { return; }
    setForm({ ...EMPTY_PROFILE, ...saved, fullName: saved?.fullName || profile?.fullName || '' });
  }, [saved, profile, dirty]);

  const set = <K extends keyof ProfileDoc>(k: K, v: ProfileDoc[K]) => { setForm((f) => ({ ...f, [k]: v })); setDirty(true); setMsg(null); };
  const text = (k: keyof ProfileDoc, label: string, ph = '', type = 'text') => (
    <Field label={label}><input type={type} className={inputCls} value={String(form[k] ?? '')} placeholder={ph} onChange={(e) => set(k, e.target.value as never)} /></Field>
  );

  const checks = useMemo(() => {
    const base: [string, boolean][] = [
      ['Name', Boolean(form.fullName.trim())], ['Headline', Boolean(form.headline.trim())], ['About you', form.bio.trim().length >= 40],
      ['Phone', form.phone.replace(/\D/g, '').length >= 10], ['Location', Boolean(form.location.trim())], ['Photo', Boolean(form.avatar)],
      ['5 or more skills', form.skills.length >= 5], ['LinkedIn or GitHub', Boolean(form.linkedin.trim() || form.github.trim())],
    ];
    const extra: [string, boolean][] = student
      ? [['College', Boolean(form.college.trim())], ['Branch and year', Boolean(form.branch.trim() && form.gradYear.trim())], ['CGPA', Boolean(form.cgpa.trim())], ['Target role', Boolean(form.targetRole.trim())]]
      : [['Organisation', Boolean(form.organisation.trim())], ['Job title', Boolean(form.jobTitle.trim())]];
    return [...base, ...extra];
  }, [form, student]);
  const pct = Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 100);

  const addSkill = () => {
    const parts = skill.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) { return; }
    set('skills', [...new Set([...form.skills, ...parts])].slice(0, 40)); setSkill('');
  };

  const save = async () => {
    const cgpa = form.cgpa.trim() ? Number(form.cgpa) : null;
    if (cgpa !== null && !(cgpa >= 0 && cgpa <= 10)) { setMsg({ tone: 'err', text: 'CGPA must be a number from 0 to 10.' }); return; }
    if (form.phone.trim() && form.phone.replace(/\D/g, '').length < 10) { setMsg({ tone: 'err', text: 'Enter a phone number with at least 10 digits.' }); return; }
    if (!form.fullName.trim()) { setMsg({ tone: 'err', text: 'Your name cannot be empty.' }); return; }
    setBusy(true);
    setSaved({ ...form, fullName: form.fullName.trim() });
    let note = 'Profile saved.';
    if (profile) {
      // Name, phone and academic details also live on the account record that recruiters and staff see.
      const { error } = await api.profile.update({ full_name: form.fullName.trim(), phone: form.phone.trim() || null, ...(student ? { college: form.college.trim() || null, roll_number: form.rollNumber.trim() || null, cgpa } : {}) });
      if (error) { note = `Saved here, but the account record was not updated: ${error.message}`; }
    }
    setDirty(false); setBusy(false); setMsg({ tone: 'ok', text: note });
  };

  const initialsName = form.fullName || profile?.fullName || 'Your name';
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" badge="Your details" sub="Keep this current. Recruiters, mentors and Syllabus AI use it to match you with the right opportunities."
        actions={<div className="flex gap-2">
          {dirty && <Btn variant="ghost" onClick={() => { setDirty(false); setMsg(null); }}><X className="size-4" /> Discard</Btn>}
          <Btn onClick={() => void save()} disabled={!dirty || busy}><Save className="size-4" /> {busy ? 'Saving...' : 'Save profile'}</Btn></div>} />
      {msg && <Card><p role="status" className={cx('text-tagline-2 font-medium', msg.tone === 'ok' ? 'text-[#3f8a00]' : 'text-red-600')}>{msg.text}</p></Card>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative">
                {form.avatar ? /* eslint-disable-next-line */ <img src={form.avatar} alt="Profile photo" className="size-24 rounded-full object-cover ring-4 ring-primary-100" /> : <Avatar name={initialsName} size="lg" className="!size-24 !text-2xl" />}
                <button type="button" aria-label="Change photo" onClick={() => pick.current?.click()} className="absolute -right-1 -bottom-1 grid size-8 cursor-pointer place-items-center rounded-full bg-primary-500 text-white shadow"><Camera className="size-4" /></button>
                <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { squarePhoto(f).then((d) => set('avatar', d)).catch((x: Error) => setMsg({ tone: 'err', text: x.message })); } }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-heading-6 text-secondary truncate font-medium">{initialsName}</p>
                <p className="text-tagline-2">{form.headline || (student ? 'Add a headline such as "Final-year CSE student"' : 'Add your role')}</p>
                <p className="text-tagline-3 mt-1">{profile?.email ?? 'Demo mode: sign in to attach this profile to your account'}</p>
                {form.avatar && <button type="button" onClick={() => set('avatar', '')} className="text-tagline-3 mt-2 cursor-pointer text-red-600 underline">Remove photo</button>}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="About you" />
            <div className="grid gap-4 sm:grid-cols-2">
              {text('fullName', 'Full name')}{text('headline', 'Headline', student ? 'Final-year CSE student, backend and cloud' : 'Talent acquisition lead')}
              {text('phone', 'Phone', '+91 98765 43210', 'tel')}{text('location', 'Location', 'Hyderabad, India')}
              <div className="sm:col-span-2"><Field label="Bio" hint={`${form.bio.trim().length} characters. 40 or more counts toward completeness.`}>
                <textarea rows={4} className={inputCls} maxLength={600} value={form.bio} placeholder="What you are good at, what you are looking for." onChange={(e) => set('bio', e.target.value)} /></Field></div>
            </div>
          </Card>

          {student ? (
            <Card>
              <CardHeader title="Education and goals" />
              <div className="grid gap-4 sm:grid-cols-2">
                {text('college', 'College or university')}{text('branch', 'Branch', 'Computer Science')}
                {text('gradYear', 'Graduation year', '2026', 'number')}{text('rollNumber', 'Roll number')}
                {text('cgpa', 'CGPA (0 to 10)', '8.4')}{text('targetRole', 'Target role', 'Backend developer')}
                <Field label="Availability"><select className={inputCls} value={form.availability} onChange={(e) => set('availability', e.target.value)}>
                  {['Open to opportunities', 'Actively looking', 'Interning now', 'Not looking'].map((o) => <option key={o}>{o}</option>)}</select></Field>
              </div>
            </Card>
          ) : (
            <Card><CardHeader title="Work" /><div className="grid gap-4 sm:grid-cols-2">{text('organisation', 'Organisation')}{text('jobTitle', 'Job title')}</div></Card>
          )}

          <Card>
            <CardHeader title="Links" />
            <div className="grid gap-4 sm:grid-cols-3">{text('linkedin', 'LinkedIn', 'linkedin.com/in/you')}{text('github', 'GitHub', 'github.com/you')}{text('portfolio', 'Portfolio', 'yoursite.dev')}</div>
          </Card>

          <Card>
            <CardHeader title="Skills" sub="Press Enter or comma to add. These feed job matching and Syllabus AI." />
            <div className="flex flex-wrap gap-2">
              {form.skills.map((s) => (
                <span key={s} className="text-tagline-3 inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 py-0.5 pr-1 pl-3 font-medium text-primary-800">{s}
                  <button type="button" aria-label={`Remove ${s}`} onClick={() => set('skills', form.skills.filter((x) => x !== s))} className="cursor-pointer rounded-full p-0.5 hover:bg-primary-100"><X className="size-3.5" /></button></span>
              ))}
              {form.skills.length === 0 && <p className="text-tagline-3">No skills yet.</p>}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); addSkill(); }}>
              <input className={inputCls} value={skill} placeholder="React, Python, SQL" onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === ',') { e.preventDefault(); addSkill(); } }} />
              <Btn type="submit" size="sm" disabled={!skill.trim()}><Plus className="size-4" /> Add</Btn>
            </form>
          </Card>
        </div>

        <div className="space-y-6 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="Profile strength" sub={pct === 100 ? 'Complete' : `${checks.length - checks.filter(([, ok]) => ok).length} more to go`} />
            <p className="text-heading-5 text-secondary mb-2 font-semibold">{pct}%</p>
            <Progress value={pct} tone={pct >= 80 ? 'green' : 'amber'} />
            <ul className="mt-4 space-y-1.5">{checks.map(([label, ok]) => (
              <li key={label} className="text-tagline-2 flex items-center gap-2">{ok ? <Check className="size-4 text-[#3f8a00]" /> : <span className="size-4 rounded-full border border-stroke-3" />}<span className={cx(!ok && 'opacity-70')}>{label}</span></li>))}</ul>
          </Card>
          {student && (
            <Card>
              <p className="text-tagline-3 font-semibold tracking-wide text-secondary uppercase">Status</p>
              <Pill tone={Number(form.cgpa) >= 8.5 ? 'green' : 'violet'} className="mt-2">{Number(form.cgpa) >= 8.5 ? 'Tier-1 eligible' : 'Building profile'}</Pill>
              <p className="text-tagline-3 mt-3">{form.availability}</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Settings ───────────────────────── */
type Tab = 'account' | 'notifications' | 'privacy' | 'preferences' | 'accessibility' | 'data';
const LANGS = ['python', 'javascript', 'java', 'cpp', 'c', 'typescript', 'go', 'rust', 'kotlin', 'csharp'];

export function SettingsPage({ role }: { role: string }) {
  const { profile } = useSession();
  const [raw, setRaw] = useSynced<SettingsDoc>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const s = withDefaults(raw);
  const [, setChats] = useSynced<{ chats: unknown[] }>('syllabus-ai-chats', { chats: [] });
  const [, setSrs] = useSynced<Record<string, unknown>>('syllabus-prep-srs', {});
  const [tab, setTab] = useState<Tab>('account');
  const [note, setNote] = useState('');
  const [perm, setPerm] = useState<string>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const accountName = (profile?.fullName || profile?.email?.split('@')[0] || 'Demo user').trim();
  const requiredDeletePhrase = `delete account ${accountName}`;
  const canDelete = deleteConfirm.trim().replace(/\s+/g, ' ').toLowerCase() === requiredDeletePhrase.toLowerCase();

  const handlePermanentDelete = async () => {
    if (!canDelete || deleting) { return; }
    setDeleting(true);
    setDeleteError('');
    try {
      if (profile) {
        const res = await fetch('/api/account/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirmation: deleteConfirm }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setDeleteError(data.error ?? 'Could not delete account right now.');
          setDeleting(false);
          return;
        }
      }
      // Remove local Syllabus data from this browser
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.includes('syllabus')) { keysToRemove.push(k); }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      window.location.assign('/login?notice=deleted');
    } catch {
      setDeleteError('Network error while deleting account.');
      setDeleting(false);
    }
  };

  const upd = <G extends keyof SettingsDoc>(g: G, k: keyof SettingsDoc[G], v: boolean | string) =>
    setRaw((cur) => { const c = withDefaults(cur); return { ...c, [g]: { ...c[g], [k]: v } }; });

  const enableBrowser = async (on: boolean) => {
    if (!on) { upd('notify', 'browser', false); return; }
    if (typeof Notification === 'undefined') { setNote('This browser does not support notifications.'); return; }
    const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    setPerm(p);
    if (p === 'granted') { upd('notify', 'browser', true); new Notification('Syllabus', { body: 'Browser notifications are on.' }); setNote('Browser notifications are on.'); }
    else { setNote('Notifications are blocked. Allow them in your browser site settings, then try again.'); }
  };

  const exportData = () => {
    const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), account: profile ? { email: profile.email, name: profile.fullName, role: profile.role } : 'demo' };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k || !k.includes('syllabus')) { continue; }
      const v = localStorage.getItem(k); if (!v) { continue; }
      try { out[k] = JSON.parse(v); } catch { out[k] = v; }
    }
    downloadText('syllabus-my-data.json', JSON.stringify(out, null, 2));
    setNote('Your data was downloaded as syllabus-my-data.json.');
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'account', label: 'Account' }, { id: 'notifications', label: 'Notifications' }, { id: 'privacy', label: 'Privacy' },
    { id: 'preferences', label: 'Preferences' }, { id: 'accessibility', label: 'Accessibility' }, { id: 'data', label: 'Your data' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" badge="Account" sub="Notifications, privacy, preferences and your data. Changes save automatically and follow you across devices." />
      {note && <Card><p role="status" className="text-tagline-2 text-secondary">{note}</p></Card>}
      <Tabs<Tab> tabs={tabs} value={tab} onChange={(t) => { setTab(t); setNote(''); }} />

      {tab === 'account' && (
        <Card>
          <CardHeader title="Account" />
          <dl className="text-tagline-2 divide-y divide-stroke-4">
            {[['Name', profile?.fullName ?? 'Demo user'], ['Email', profile?.email ?? 'Not signed in'], ['Role', profile?.role ?? role], ['Sign-in', profile ? 'Arlo Auth' : 'Demo mode']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3"><dt className="opacity-70">{k}</dt><dd className="text-secondary font-medium capitalize">{v}</dd></div>))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn variant="outline" href={`/dashboard/${role}/profile`}><User className="size-4" /> Edit profile</Btn>
            {profile ? <Btn variant="ghost" onClick={async () => { await signOut(); window.location.assign('/login'); }}><LogOut className="size-4" /> Sign out</Btn> : <Btn href="/login">Sign in</Btn>}
          </div>
          <p className="text-tagline-3 mt-3 flex items-center gap-1.5"><Lock className="size-3.5" /> Your email and password are managed by Arlo Auth, so they are changed there.</p>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card>
          <CardHeader title="Notifications" sub="Choose what reaches you." />
          <div className="divide-y divide-stroke-4">
            <Switch on={s.notify.jobs} onChange={(v) => upd('notify', 'jobs', v)} label="New jobs that match my skills" />
            <Switch on={s.notify.applications} onChange={(v) => upd('notify', 'applications', v)} label="Application status changes" />
            <Switch on={s.notify.interviews} onChange={(v) => upd('notify', 'interviews', v)} label="Interview reminders" hint="One day and one hour before." />
            <Switch on={s.notify.events} onChange={(v) => upd('notify', 'events', v)} label="Events I RSVP to" />
            <Switch on={s.notify.digest} onChange={(v) => upd('notify', 'digest', v)} label="Weekly summary" hint="Progress, rank and what to do next." />
            {s.notify.digest && (
              <div className="py-3"><Field label="Send it on"><select className={inputCls} value={s.prefs.digestDay} onChange={(e) => upd('prefs', 'digestDay', e.target.value)}>
                {['Monday', 'Wednesday', 'Friday', 'Sunday'].map((d) => <option key={d}>{d}</option>)}</select></Field></div>)}
            <Switch on={s.notify.browser} onChange={(v) => void enableBrowser(v)} label="Browser notifications" hint={perm === 'denied' ? 'Blocked in your browser settings.' : perm === 'unsupported' ? 'Not supported in this browser.' : 'Pop-ups while Syllabus is open.'} />
          </div>
          <p className="text-tagline-3 mt-3 flex items-center gap-1.5"><Bell className="size-3.5" /> Your choices are saved now. Email delivery starts when the mail service is connected.</p>
        </Card>
      )}

      {tab === 'privacy' && (
        <Card>
          <CardHeader title="Privacy" sub="You decide who can see what." />
          <div className="divide-y divide-stroke-4">
            <Switch on={s.privacy.recruiters} onChange={(v) => upd('privacy', 'recruiters', v)} label="Let recruiters find my profile" hint="Turn off to hide your profile from candidate search." />
            <Switch on={s.privacy.resume} onChange={(v) => upd('privacy', 'resume', v)} label="Share my resume with recruiters I apply to" />
            <Switch on={s.privacy.leaderboard} onChange={(v) => upd('privacy', 'leaderboard', v)} label="Show me on the leaderboard" hint="Off means you still earn XP but do not appear by name." />
          </div>
        </Card>
      )}

      {tab === 'preferences' && (
        <Card>
          <CardHeader title="Preferences" />
          <div className="divide-y divide-stroke-4">
            <Switch on={s.prefs.aiPersonalise} onChange={(v) => upd('prefs', 'aiPersonalise', v)} label="Personalise Syllabus AI with my data" hint="Shares a short summary of your resume, scores and skill gap with the AI so advice fits you. Never leaves your account." />
            <div className="py-3"><Field label="Default language in the online compiler"><select className={inputCls} value={s.prefs.compilerLang} onChange={(e) => upd('prefs', 'compilerLang', e.target.value)}>{LANGS.map((l) => <option key={l} value={l}>{l}</option>)}</select></Field></div>
          </div>
        </Card>
      )}

      {tab === 'accessibility' && (
        <Card>
          <CardHeader title="Accessibility" sub="Applied everywhere in your dashboard straight away." />
          <div className="divide-y divide-stroke-4">
            <Switch on={s.a11y.largeText} onChange={(v) => upd('a11y', 'largeText', v)} label="Larger text" hint="Scales text by about 12 percent." />
            <Switch on={s.a11y.reduceMotion} onChange={(v) => upd('a11y', 'reduceMotion', v)} label="Reduce motion" hint="Turns off animations and transitions." />
            <Switch on={s.a11y.highContrast} onChange={(v) => upd('a11y', 'highContrast', v)} label="Higher contrast" />
          </div>
        </Card>
      )}

      {tab === 'data' && (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Your data" sub="Download it or clear parts of it." />
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3"><Btn variant="outline" onClick={exportData}><Download className="size-4" /> Download my data</Btn><span className="text-tagline-3">Resume, scores, progress, settings and saved items as JSON.</span></div>
              <div className="flex flex-wrap items-center gap-3"><Btn variant="ghost" onClick={() => { if (window.confirm('Delete all Syllabus AI chats? This cannot be undone.')) { setChats({ chats: [] }); setNote('AI chats deleted.'); } }}><Trash2 className="size-4" /> Delete AI chats</Btn></div>
              <div className="flex flex-wrap items-center gap-3"><Btn variant="ghost" onClick={() => { if (window.confirm('Reset your interview practice progress?')) { setSrs({}); setNote('Interview practice progress was reset.'); } }}><Trash2 className="size-4" /> Reset interview practice</Btn></div>
              <div className="flex flex-wrap items-center gap-3"><Btn variant="ghost" onClick={() => { if (window.confirm('Restore every setting on this page to its default?')) { setRaw(DEFAULT_SETTINGS); setNote('Settings restored to defaults.'); } }}>Restore default settings</Btn></div>
            </div>
          </Card>

          <Card className="border-red-200 bg-red-50/40">
            <CardHeader
              title="Danger zone — Delete account permanently"
              sub="This permanently deletes your account, Career ID profile, saved items, and database records. This action cannot be undone."
            />
            {!deleteOpen ? (
              <button
                type="button"
                onClick={() => { setDeleteOpen(true); setDeleteConfirm(''); setDeleteError(''); }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <Trash2 className="size-4" /> Delete my account
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-tagline-2 text-red-900">
                  To confirm permanent deletion, type{' '}
                  <code className="rounded bg-red-100 px-1.5 py-0.5 font-mono font-bold text-red-800">{requiredDeletePhrase}</code>{' '}
                  below:
                </p>
                <input
                  type="text"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder={requiredDeletePhrase}
                  className={cx(inputCls, 'border-red-300 focus:border-red-500')}
                />
                {deleteError && <p role="alert" className="text-tagline-3 font-medium text-red-700">{deleteError}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!canDelete || deleting}
                    onClick={() => void handlePermanentDelete()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Trash2 className="size-4" />
                    {deleting ? 'Deleting permanently...' : 'Permanently delete account'}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => { setDeleteOpen(false); setDeleteConfirm(''); setDeleteError(''); }}
                    className="cursor-pointer rounded-full border border-stroke-3 bg-white px-5 py-2.5 text-sm font-medium text-secondary hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
