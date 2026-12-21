'use client';

import {
  Bookmark,
  BookmarkCheck,
  Check,
  Clock,
  ExternalLink,
  Landmark,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { startups } from '@/components/startup-map/directory';
import { categories, type JobSnapshot } from '@/components/startup-map/job-types';
import { api } from '@/lib/api';
import { useSession } from '@/lib/auth';
import { onTableChange, useSynced } from '@/lib/sync';
import { detailsFromJob } from './applicationStore';
import { Avatar, Btn, Card, PageHeader, Pill, Tabs, cx } from './ui';

export interface LiveJob {
  id: string;
  title: string;
  company: string;
  companyLogo: string | null;
  location: string;
  type: string;
  category: string;
  ctcLabel: string;
  skills: string[];
  about: string;
  applyUrl: string;
  source: string;
  sourceName: string;
  postedAt: string;
  isGovt: boolean;
  tags: string[];
}

interface MetaInfo {
  totalInEngine: number;
  lastFetchedAt: string;
  nextRefreshAt: string;
  refreshInterval: string;
  sources: { source: string; label: string; count: number; fetchedAt: string }[];
}

const PROFILE = {
  cgpa: 8.4,
  skills: ['React', 'TypeScript', 'Java', 'Python', 'SQL', 'Spring Boot', 'Docker', 'AWS', 'Node.js', 'DSA', 'REST'],
};

function matchScore(job: LiveJob): number {
  if (!job.skills || job.skills.length === 0) {return 75;}
  const match = job.skills.filter(s =>
    PROFILE.skills.some(p => p.toLowerCase() === s.toLowerCase() || s.toLowerCase().includes(p.toLowerCase()))
  );
  return Math.min(98, Math.max(55, Math.round((match.length / job.skills.length) * 100)));
}


function useSupabaseStore() {
  const { profile } = useSession();
  const [saved, setSaved] = useState<string[]>([]);
  const [applied, setApplied] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!profile) {return;}
      const [savedRes, appsRes] = await Promise.all([api.savedJobs.list(), api.applications.list()]);
      if (!mounted) {return;}
      if (savedRes.data) {setSaved(savedRes.data.map((r) => r.job_id));}
      if (appsRes.data) {setApplied(appsRes.data.map((r) => r.job_id));}
      const failure = savedRes.error ?? appsRes.error;
      setError(failure ? `Could not load your saved and applied jobs. ${failure.message}` : '');
    };
    void load();
    const offSaved = onTableChange('saved_jobs', () => void load());
    const offApps = onTableChange('applications', () => void load());
    return () => { mounted = false; offSaved(); offApps(); };
  }, [profile]);

  const toggleSave = useCallback(async (job: LiveJob) => {
    if (!profile) { setError('Sign in to save jobs.'); return; }
    const currentlySaved = saved.includes(job.id);
    const add = (list: string[]) => (list.includes(job.id) ? list : [...list, job.id]);
    const drop = (list: string[]) => list.filter(x => x !== job.id);
    setError('');
    setSaved(currentlySaved ? drop : add);
    const result = currentlySaved ? await api.savedJobs.remove(job.id) : await api.savedJobs.add(job.id, detailsFromJob(job));
    if (result.error) {
      setSaved(currentlySaved ? add : drop);
      setError(`Could not ${currentlySaved ? 'remove' : 'save'} this job. ${result.error.message}`);
    }
  }, [profile, saved]);

  const markApplied = useCallback(async (job: LiveJob) => {
    if (!profile) { setError('Sign in to track this application.'); return; }
    if (applied.includes(job.id)) {return;}
    setError('');
    setApplied(list => [...list, job.id]);
    const result = await api.applications.add({ job_id: job.id, stage: 'applied', source: 'portal', job_details: detailsFromJob(job) });
    if (result.error) {
      setApplied(list => list.filter(x => x !== job.id));
      setError(`Could not add this to your applications. ${result.error.message}`);
    }
  }, [profile, applied]);

  return { saved, applied, error, toggleSave, markApplied };
}

export function JobsBoard() {
  const router = useRouter();
  const [, setAtsTarget] = useSynced<{ role: string; jd: string }>('syllabus-ats-target', { role: '', jd: '' });
  const { saved, applied, error: storeError, toggleSave, markApplied } = useSupabaseStore();
  const [openings, setOpenings] = useState<LiveJob[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/startup-map/jobs', { signal: controller.signal })
      .then(response => response.json())
      .then(({jobs}: JobSnapshot) => {
        setOpenings(jobs.map(job => {
          const employer = startups.find(item => item.slug === job.company);
          return {
            id: 'startup-' + job.id, title: job.title, company: employer?.name ?? job.company,
            companyLogo: employer?.website ? 'https://www.google.com/s2/favicons?sz=128&domain=' + new URL(employer.website).hostname : null,
            location: job.location, category: categories[job.category], type: job.remote ? 'Remote' : job.earlyCareer ? 'Early careers' : 'See posting',
            ctcLabel: 'See posting', skills: [], about: employer?.description ?? '', applyUrl: job.applyUrl,
            source: job.source.toLowerCase(), sourceName: 'Startup Map · ' + job.source,
            postedAt: '', isGovt: false, tags: ['Startup Map', categories[job.category]],
          };
        }));
      })
      .catch(() => { /* The dashboard can still show the main job feed. */ });
    return () => controller.abort();
  }, []);
  const [jobs, setJobs] = useState<LiveJob[]>([]);
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [q, setQ] = useState('');
  const [sector, setSector] = useState<'all' | 'govt' | 'tech' | 'remote'>('all');
  const [sort, setSort] = useState<'new' | 'az'>('new');
  const [view, setView] = useState<'all' | 'saved' | 'applied'>('all');
  const [openJob, setOpenJob] = useState<LiveJob | null>(null);
  const [shown, setShown] = useState(12);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/jobs?sector=${sector}&sort=${sort}&limit=100`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs || []);
        setMeta(data.meta || null);
      }
    } catch (err) {
      console.error('Failed to load live jobs:', err);
    } finally {
      setLoading(false);
    }
  }, [sector, sort]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleManualRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchJobs();
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleApplyRedirect = (job: LiveJob) => {
    void markApplied(job);
    // Direct redirect to the REAL external application portal
    if (job.applyUrl) {
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const filteredJobs = useMemo(() => {
    const startupJobs = openings.filter(item => sector !== 'govt' && (sector !== 'remote' || item.type === 'Remote'));
    const seen = new Set(jobs.map(item => item.applyUrl));
    const extra = startupJobs.filter(item => !seen.has(item.applyUrl));
    const combined = [...extra.slice(0,4), ...jobs, ...extra.slice(4)];
    if (sort === 'az') {combined.sort((a,b) => a.title.localeCompare(b.title));}
    return combined.filter(j => {
      if (view === 'saved' && !saved.includes(j.id)) {return false;}
      if (view === 'applied' && !applied.includes(j.id)) {return false;}
      if (!q) {return true;}
      const hay = `${j.title} ${j.company} ${j.location} ${j.category} ${j.skills.join(' ')} ${j.about}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [jobs, view, saved, applied, q, openings, sector, sort]);

  // Compute time ago for last sync
  const timeAgo = useMemo(() => {
    if (!meta?.lastFetchedAt) {return 'Syncing...';}
    const mins = Math.max(0, Math.floor((Date.now() - new Date(meta.lastFetchedAt).getTime()) / 60000));
    if (mins < 1) {return 'Just now';}
    if (mins < 60) {return `${mins}m ago`;}
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m ago`;
  }, [meta?.lastFetchedAt]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Live Employment Engine"
        title="Browse Jobs & Opportunities"
        sub="Real-time live job postings aggregated from top government portals, enterprise ATS (Greenhouse), Himalayas, RemoteOK, and Arbeitnow. Direct redirect to official application portals."
        actions={
          <div className="flex items-center gap-2">
            <Btn
              variant="outline"
              size="sm"
              onClick={handleManualRefresh}
              className={cx(refreshing && 'pointer-events-none opacity-60')}
            >
              <RefreshCw className={cx('mr-1.5 size-4', refreshing && 'animate-spin')} />
              {refreshing ? 'Scanning Portals...' : 'Sync Now'}
            </Btn>
          </div>
        }
      />

      {/* Engine Status Banner */}
      <Card className="border-primary-200 bg-gradient-to-r from-primary-50/70 via-white to-primary-50/30 p-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
              <Sparkles className="size-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-secondary text-sm">Background Engine Active</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <span className="size-1.5 rounded-full bg-emerald-600 animate-pulse" /> Auto-Refreshes Every 12 Hours
                </span>
              </div>
              <p className="mt-0.5 text-tagline-3 text-secondary/60">
                Last updated {timeAgo} • {meta?.totalInEngine || jobs.length} live opportunities verified from 5 public portals
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Pill tone="emerald">Govt & PSUs</Pill>
            <Pill tone="violet">Greenhouse Enterprise</Pill>
            <Pill tone="cyan">Himalayas Remote</Pill>
            <Pill tone="amber">Arbeitnow</Pill>
            <Pill tone="green">RemoteOK</Pill>
          </div>
        </div>
      </Card>

      {/* Sector Tabs & Search Controls */}
      <Card pad={false} className="space-y-4 p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-secondary/40" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search by job title, organization, skill (e.g. Python, Razorpay, Bank)..."
              className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pl-11 pr-4 outline-none focus:border-primary-400"
            />
          </div>

          {/* Sector Selector */}
          <div className="flex rounded-full border border-stroke-3 bg-white p-1">
            {[
              { id: 'all', label: 'All Portals' },
              { id: 'govt', label: '🏛️ Govt / PSU' },
              { id: 'tech', label: '🏢 Enterprise Tech' },
              { id: 'remote', label: '🌐 Global Remote' },
            ].map(s => (
              <button
                key={s.id}
                onClick={() => setSector(s.id as any)}
                className={cx(
                  'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  sector === s.id ? 'bg-primary-600 text-white shadow-sm' : 'text-secondary/70 hover:text-secondary'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={e => setSort(e.target.value as 'new' | 'az')}
            className="cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-2 text-xs font-medium text-secondary outline-none focus:border-primary-400"
          >
            <option value="new">Sort: Newest First</option>
            <option value="az">Sort: Alphabetical (A-Z)</option>
          </select>
        </div>
      </Card>

      {/* View Tabs & Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={view}
          onChange={setView}
          tabs={[
            { id: 'all', label: `All Live Jobs (${jobs.length})` },
            { id: 'saved', label: `Saved (${saved.length})` },
            { id: 'applied', label: `Applied (${applied.length})` },
          ]}
        />
        <p className="text-tagline-3 text-secondary/60">
          Showing {filteredJobs.slice(0, shown).length} of {filteredJobs.length} active opportunities
        </p>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="animate-pulse space-y-4 p-6">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
            </Card>
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <Card className="py-14 text-center">
          <p className="text-tagline-1 font-medium text-secondary">No live jobs match your filters</p>
          <p className="mt-1 text-tagline-3 text-secondary/60">Try clearing the search query or switching sector tabs.</p>
          <Btn variant="ghost" className="mt-4" onClick={() => { setQ(''); setSector('all'); }}>
            Reset Filters
          </Btn>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredJobs.slice(0, shown).map(j => {
            const match = matchScore(j);
            const isApplied = applied.includes(j.id);
            const isSaved = saved.includes(j.id);

            return (
              <Card key={j.id} className="flex flex-col justify-between hover:border-primary-300 transition-all">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Avatar name={j.company} />
                      <div>
                        <h4
                          onClick={() => setOpenJob(j)}
                          className="cursor-pointer font-semibold text-secondary hover:text-primary-600 line-clamp-1"
                        >
                          {j.title}
                        </h4>
                        <p className="text-tagline-3 font-medium text-secondary/70 mt-0.5">
                          {j.company} • <span className="text-primary-700">{j.sourceName}</span>
                        </p>
                      </div>
                    </div>
                    {j.isGovt ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-900 border border-blue-200">
                        <Landmark className="size-3" /> Govt
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700">
                        {match}% Match
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-tagline-3">
                    <Pill tone={j.isGovt ? 'yellow' : 'cyan'}>{j.type}</Pill>
                    <Pill tone={match >= 60 ? 'green' : match >= 35 ? 'cyan' : 'gray'}>
                      {match >= 60 ? 'Eligible · Strong fit' : match >= 35 ? 'Eligible · Partial fit' : 'Upskill recommended'}
                    </Pill>
                    <span className="flex items-center gap-1 text-secondary/70">
                      <MapPin className="size-3.5" /> {j.location}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      {j.ctcLabel}
                    </span>
                  </div>

                  {/* Skills Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {j.skills.slice(0, 4).map(s => (
                      <span
                        key={s}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-secondary/80"
                      >
                        {s}
                      </span>
                    ))}
                    {j.skills.length > 4 && (
                      <span className="text-[11px] text-secondary/50 self-center">
                        +{j.skills.length - 4} more
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-tagline-3 text-secondary/60">
                    {j.about}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stroke-4 pt-3.5 text-tagline-3">
                  <span className="flex items-center gap-1 text-secondary/50">
                    <Clock className="size-3.5" /> {j.postedAt ? new Date(j.postedAt).toLocaleDateString() : 'Employer feed'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setAtsTarget({ role: j.title, jd: `${j.title} at ${j.company}\nSkills: ${j.skills.join(', ')}\n${j.about}` });
                        router.push('/dashboard/student/resume-builder?tab=ai');
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                      title="Tailor your resume to this job"
                    >
                      <Sparkles className="size-3" /> Tailor
                    </button>
                    <button
                      onClick={() => void toggleSave(j)}
                      className="rounded-xl border border-stroke-4 p-2 text-secondary/60 hover:text-primary-600 hover:bg-primary-50"
                      title={isSaved ? 'Unsave' : 'Save'}
                    >
                      {isSaved ? <BookmarkCheck className="size-4 text-primary-600" /> : <Bookmark className="size-4" />}
                    </button>

                    <Btn
                      variant={isApplied ? 'ghost' : 'primary'}
                      size="sm"
                      onClick={() => handleApplyRedirect(j)}
                    >
                      {isApplied ? (
                        <>
                          <Check className="mr-1.5 size-4" /> Applied
                        </>
                      ) : (
                        <>
                          Apply on Official Portal <ExternalLink className="ml-1.5 size-3.5" />
                        </>
                      )}
                    </Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination Load More */}
      {filteredJobs.length > shown && (
        <div className="text-center pt-2">
          <Btn variant="outline" onClick={() => setShown(s => s + 12)}>
            Load More Opportunities ({filteredJobs.length - shown} remaining)
          </Btn>
        </div>
      )}

      {/* Detailed Modal Drawer */}
      {openJob && (
        <JobModalDrawer
          job={openJob}
          isSaved={saved.includes(openJob.id)}
          onClose={() => setOpenJob(null)}
          onApply={() => handleApplyRedirect(openJob)}
          onSave={() => void toggleSave(openJob)}
        />
      )}

      {storeError && (
        <p role="alert" className="text-tagline-2 shadow-3 fixed right-6 bottom-6 z-[70] max-w-sm rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{storeError}</p>
      )}
    </div>
  );
}

function JobModalDrawer({
  job,
  isSaved,
  onClose,
  onApply,
  onSave,
}: {
  job: LiveJob;
  isSaved: boolean;
  onClose: () => void;
  onApply: () => void;
  onSave: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 w-full max-w-[520px] space-y-5 overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-stroke-4 pb-4">
          <div className="flex items-start gap-3">
            <Avatar name={job.company} size="lg" />
            <div>
              <h3 className="text-heading-6 font-semibold text-secondary">{job.title}</h3>
              <p className="text-tagline-2 text-primary-700 font-medium">{job.company}</p>
              <p className="text-tagline-3 text-secondary/60">{job.location} • {job.sourceName}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1 text-secondary/40 hover:text-secondary">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Pill tone={job.isGovt ? 'yellow' : 'cyan'}>{job.type}</Pill>
          <Pill tone="emerald">{job.ctcLabel}</Pill>
          <Pill tone="violet">{job.category}</Pill>
          {job.isGovt && <Pill tone="amber">🏛️ Official Government Notification</Pill>}
        </div>

        {/* Real Apply Warning Card */}
        <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-4 text-tagline-3">
          <div className="flex items-center gap-2 font-semibold text-primary-900">
            <ShieldCheck className="size-4 text-primary-700" />
            Direct Application Portal
          </div>
          <p className="mt-1 text-secondary/80">
            This opportunity is actively published on <strong className="text-secondary">{job.sourceName}</strong>. Clicking &quot;Apply on Official Portal&quot; will redirect you directly to the official recruitment portal with no intermediary.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-secondary text-sm mb-2">Required Skills & Competencies</h4>
          <div className="flex flex-wrap gap-1.5">
            {job.skills.map(s => (
              <span key={s} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-secondary">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-secondary text-sm mb-2">Detailed Job Description & Requirements</h4>
          <div className="rounded-2xl border border-stroke-4 bg-slate-50/50 p-4 text-tagline-2 text-secondary/80 whitespace-pre-line leading-relaxed max-h-[300px] overflow-y-auto">
            {job.about}
          </div>
        </div>

        <div className="border-t border-stroke-4 pt-4 flex gap-3">
          <Btn variant="ghost" onClick={onSave} className="flex-1">
            {isSaved ? <><BookmarkCheck className="mr-1.5 size-4" /> Saved</> : <><Bookmark className="mr-1.5 size-4" /> Save Role</>}
          </Btn>
          <Btn variant="primary" onClick={onApply} className="flex-1">
            Apply on Official Portal <ExternalLink className="ml-1.5 size-4" />
          </Btn>
        </div>
      </aside>
    </div>
  );
}

import StudentApplications from './StudentApplications';

export function MyApplications() {
  return <StudentApplications />;
}

export default function StudentJobs({ slug }: { slug: string }) {
  return slug === 'applications' ? <StudentApplications /> : <JobsBoard />;
}
