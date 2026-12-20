'use client';
import { Bell, ChevronDown, Coins, Flame, Zap, ChevronsLeft, ChevronsRight, CircleHelp, LogOut, Menu, MessageSquare, Plus, Search, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from '@/lib/auth';
import { EventReminders, SettingsApplier, TalentPublisher } from './ProfileSettings';
import { useSyncStatus } from '@/lib/sync';
import { XpPublisher } from './LeaderboardEngine';
import { ReactNode, type CSSProperties, useEffect, useState } from 'react';
import { isBuilt } from './pageSlugs';
import StudentDock from './StudentDock';
import { ROLES, ROLE_ORDER, RoleSlug } from './roles';
import { Avatar, cx } from './ui';


const PRIMARY_ACTION: Record<RoleSlug, { label: string; slug: string }> = {
  student: { label: 'Apply', slug: 'jobs' },
  recruiter: { label: 'Post job', slug: 'post-job' },
  'placement-officer': { label: 'Create drive', slug: 'drive-new' },
  hr: { label: 'New offer', slug: 'offers' },
  admin: { label: 'Add user', slug: 'users' },
};

const SYNC_LABEL = {
  local: { text: 'Saved on this device', dot: 'bg-[#3b82f6]' },
  connecting: { text: 'Connecting...', dot: 'bg-[#3b82f6]' },
  live: { text: 'Synced', dot: 'bg-[#3f8a00]' },
  saving: { text: 'Saving...', dot: 'bg-primary-500' },
  offline: { text: 'Offline, will retry', dot: 'bg-[#e8590c]' },
} as const;

function SyncBadge() {
  const { state: sync, error } = useSyncStatus();
  const { text, dot } = SYNC_LABEL[sync];
  return (
    <span role="status" aria-live="polite" title={error || 'Your data is stored in the database and synced across tabs and devices.'} className="text-tagline-3 text-secondary shadow-1 hidden items-center gap-1.5 rounded-full bg-white px-2.5 py-1 md:inline-flex">
      <span className={cx('size-2 rounded-full', dot, sync === 'saving' || sync === 'connecting' ? 'animate-pulse' : '')} />{text}
    </span>
  );
}

export default function DashboardShell({ role, children }: { role: RoleSlug; children: ReactNode }) {
  const cfg = ROLES[role];
  const pathname = usePathname();
  const router = useRouter();
  const { status, profile } = useSession();
  const isDemo = status === 'ready' && !profile;
  const isProd = process.env.NODE_ENV === 'production';
  const canSwitch = profile?.role === 'admin' || (!isProd && isDemo);
  const user = { name: profile?.fullName ?? cfg.user.name, email: profile?.email ?? cfg.user.email };
  const [open, setOpen] = useState(false);
  const [switcher, setSwitcher] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setOpen(false);
    setSwitcher(false);
    try { localStorage.setItem('syllabus-role', role); } catch { /* storage unavailable */ }
  }, [pathname, role]);

  useEffect(() => {
    if (status !== 'ready') { return; }
    if (!profile) {
      if (isProd && role !== 'student') { router.replace('/login'); }
      return;
    }
    if (profile.role !== role && !canSwitch) { router.replace(`/dashboard/${profile.role}`); }
  }, [status, profile, role, canSwitch, isProd, router]);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem('syllabus-sidebar') === '1'); } catch { /* storage unavailable */ }
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try { localStorage.setItem('syllabus-sidebar', c ? '0' : '1'); } catch { /* storage unavailable */ }
      return !c;
    });
  };

  const allowed = status === 'ready' && ((isDemo && (!isProd || role === 'student')) || (!!profile && (profile.role === role || canSwitch)));
  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef1fd]">
        <p className="text-tagline-2">Checking your session...</p>
      </div>
    );
  }

  const base = `/dashboard/${role}`;
  const act = PRIMARY_ACTION[role];

  const renderSidebar = (compact: boolean) => (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden" data-lenis-prevent>
      <div className={cx('flex items-center pb-4 shrink-0', compact ? 'justify-center' : 'justify-between px-1')}>
        <Link href="/" className="flex items-center gap-2.5">
          <span className="bg-secondary flex size-9 items-center justify-center rounded-xl text-white"><Sparkles className="size-4" /></span>
          {!compact && <span className="text-heading-6 text-secondary font-medium">Syllabus</span>}
        </Link>
      </div>

      {/* Unstop-style "viewing as" switcher */}
      <div className="relative mb-3 shrink-0">
        <button onClick={() => canSwitch && setSwitcher((s) => !s)} className={cx('from-primary-50 to-ns-cyan-light w-full cursor-pointer rounded-2xl bg-gradient-to-br text-left transition-shadow hover:shadow-1', compact ? 'flex justify-center p-2.5' : 'p-3')} aria-label="Switch portal">
          {compact ? <cfg.icon className="text-primary-700 size-5" /> : (
            <>
              <p className="text-secondary/50 text-[10px]">You&apos;re viewing as</p>
              <span className="mt-0.5 flex items-center gap-2">
                <cfg.icon className="text-primary-700 size-4" />
                <span className="text-tagline-2 text-secondary flex-1 font-medium">{cfg.label}</span>
                {canSwitch && <ChevronDown className="size-4" />}
              </span>
            </>
          )}
        </button>
        {switcher && canSwitch && (
          <div className="shadow-3 absolute top-full left-0 z-50 mt-2 w-56 rounded-2xl border border-stroke-4 bg-white p-2">
            <p className="text-secondary/40 px-3 py-1.5 text-[11px] tracking-wider uppercase">Switch portal</p>
            {ROLE_ORDER.map((r) => {
              const I = ROLES[r].icon;
              return (
                <Link key={r} href={`/dashboard/${r}`} className={cx('text-tagline-2 flex items-center gap-3 rounded-xl px-3 py-2', r === role ? 'bg-primary-50 text-primary-700' : 'text-secondary/80 hover:bg-background-3')}>
                  <I className="size-4" /> {ROLES[r].label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Link href={`${base}/${act.slug}`} className={cx('bg-primary-500 hover:bg-primary-600 text-tagline-2 mb-4 flex items-center justify-center gap-1.5 rounded-full font-medium text-white shadow-[0_8px_20px_-8px_rgba(134,79,254,.7)] transition-colors shrink-0', compact ? 'size-11 self-center' : 'py-2.5')} aria-label={act.label}>
        <Plus className="size-4" />{!compact && act.label}
      </Link>

      <nav data-lenis-prevent className="flex-1 min-h-0 space-y-5 overflow-y-auto overflow-x-hidden pr-1.5 overscroll-contain" aria-label="Dashboard">
        {cfg.nav.map((g) => (
          <div key={g.title}>
            {!compact && <p className="text-secondary/40 mb-1.5 px-3 text-[11px] font-medium tracking-wider uppercase">{g.title}</p>}
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const href = it.slug ? `${base}/${it.slug}` : base;
                const active = it.slug ? pathname === href : pathname === base;
                return (
                  <li key={it.label}>
                    <Link href={href} title={it.label} className={cx('text-tagline-2 flex items-center rounded-xl py-2 transition-colors', compact ? 'justify-center px-0' : 'gap-3 px-3', active ? 'bg-primary-500/10 text-primary-700 font-medium' : 'text-secondary/70 hover:bg-white hover:text-secondary')}>
                      <it.icon className="size-[18px] shrink-0" />
                      {!compact && <span className="flex-1 truncate">{it.label}</span>}
                      {!compact && it.badge && <span className="bg-primary-500 rounded-full px-1.5 text-[10px] text-white">{it.badge}</span>}
                      {!compact && !isBuilt(role, it.slug) && !active && <span className="text-secondary/30 text-[9px] tracking-wide uppercase">soon</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cx('border-stroke-3 mt-4 flex items-center border-t pt-4 shrink-0', compact ? 'flex-col gap-3' : 'gap-3')}>
        <Avatar name={user.name} />
        {!compact && (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-tagline-2 text-secondary truncate !font-medium">{user.name}</p>
            <p className="truncate text-[11px]">{user.email}</p>
          </div>
        )}
        <button type="button" aria-label="Sign out" onClick={async () => { await signOut(); window.location.assign('/login'); }} className="text-secondary/50 hover:text-secondary cursor-pointer rounded-lg p-1.5"><LogOut className="size-4" /></button>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen bg-[#eef1fd] text-[15px]"
      style={{ '--text-tagline-3': '0.84rem', '--text-tagline-2': '0.94rem', '--text-tagline-1': '1.05rem' } as CSSProperties}>
      {/* Desktop sidebar: full-height, flat, collapsible */}
      <aside data-lenis-prevent className={cx('fixed inset-y-0 left-0 z-40 hidden h-screen max-h-screen border-r border-primary-100 bg-[#f6f7fe] p-4 transition-[width] duration-300 lg:flex lg:flex-col overflow-hidden', collapsed ? 'w-[88px]' : 'w-[268px]')}>
        {renderSidebar(collapsed)}
        <button onClick={toggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="text-secondary/60 hover:text-primary-600 absolute top-5 -right-3.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-stroke-3 bg-white shadow-1">
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
        </button>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside data-lenis-prevent className="absolute inset-y-0 left-0 w-[284px] h-full max-h-screen flex flex-col bg-[#f6f7fe] p-4 shadow-3 overflow-hidden">
            <button aria-label="Close" onClick={() => setOpen(false)} className="text-secondary/60 absolute top-4 right-4 z-10"><X className="size-5" /></button>
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      <div className={cx('transition-[padding] duration-300', collapsed ? 'lg:pl-[88px]' : 'lg:pl-[268px]')}>
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-[#eef1fd]/85 px-4 py-3 backdrop-blur-md md:px-8">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-xl border border-stroke-3 bg-white p-2 lg:hidden"><Menu className="size-5" /></button>

          <label className="relative mx-auto hidden w-full max-w-[520px] sm:block">
            <Search className="text-secondary/50 absolute top-1/2 left-4 size-4 -translate-y-1/2" />
            <input placeholder="Search jobs, drives, candidates, skills..." className="text-tagline-2 shadow-1 w-full rounded-full border border-primary-100 bg-white py-2.5 pr-4 pl-11 outline-none transition-colors focus:border-primary-400" />
          </label>

          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <SyncBadge />
            {isDemo && (
              <Link href="/login" className="border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors sm:inline-flex">
                Guest Preview · Sign in
              </Link>
            )}
            {role === 'student' && (
              <div className="text-tagline-3 text-secondary hidden items-center gap-2 md:flex">
                <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-1"><Flame className="size-3.5 text-[#e8590c]" />12</span>
                <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-1"><Zap className="text-primary-500 size-3.5" />4,480</span>
                <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-1"><Coins className="size-3.5 text-[#2563eb]" />480</span>
              </div>
            )}
            <button aria-label="Help" className="text-secondary/70 hover:text-primary-600 hidden rounded-full p-2 sm:block"><CircleHelp className="size-5" /></button>
            <button aria-label="Notifications" className="text-secondary/70 hover:text-primary-600 relative rounded-full p-2">
              <Bell className="size-5" />
              <span className="bg-primary-500 absolute top-1.5 right-2 size-2 rounded-full ring-2 ring-[#eef1fd]" />
            </button>
            <button aria-label="Messages" className="text-secondary/70 hover:text-primary-600 rounded-full p-2"><MessageSquare className="size-5" /></button>
            <Avatar name={user.name} size="sm" />
          </div>
        </header>

        {role === 'student' && <XpPublisher />}
        <SettingsApplier />
        <EventReminders />
        {role === 'student' && <TalentPublisher />}
        <main className={cx('mx-auto max-w-[1280px] px-4 pt-2 md:px-8', role === 'student' ? 'pb-32' : 'pb-12')}>{children}</main>
        {role === 'student' && <StudentDock />}
      </div>
    </div>
  );
}
