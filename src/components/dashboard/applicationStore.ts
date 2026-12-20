'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/auth';
import { onTableChange, useSynced } from '@/lib/sync';
import type { AppStage, ApplicationItem } from './StudentApplications';
import type { LiveJob } from './StudentJobs';

/** Shape of the `job_details` column: a tracker entry minus the values that have their own column. */
export type JobDetails = Partial<Omit<ApplicationItem, 'id' | 'jobId' | 'stage'>> & { applyUrl?: string };
type ApplicationRow = { job_id: string; stage: string; applied_at: string; job_details: JobDetails | null };

const STAGE_IDS: readonly string[] = ['applied', 'review', 'assessment', 'interview', 'offer', 'rejected'];
const DEMO_KEY = 'syllabus_student_applications';

export const formatDay = (value: string | Date) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const jobLabel = (jobId: string, details: JobDetails | null | undefined) =>
  details?.company && details.title ? `${details.company} · ${details.title}` : `Job ${jobId}`;

/** What we keep about a live listing, so it can still be named after it leaves the feed. */
export function detailsFromJob(job: LiveJob): JobDetails {
  return {
    company: job.company,
    title: job.title,
    location: job.location,
    compensation: job.ctcLabel,
    source: job.source === 'greenhouse' ? 'Greenhouse' : job.source === 'himalayas' ? 'Himalayas' : 'External',
    applyUrl: job.applyUrl,
    timeline: [{ stage: 'applied', date: formatDay(new Date()), note: `Opened the application on ${job.sourceName}.` }],
  };
}

function rowToItem(row: ApplicationRow): ApplicationItem {
  const details = row.job_details ?? {};
  const appliedDate = formatDay(row.applied_at);
  return {
    ...details,
    id: row.job_id,
    jobId: row.job_id,
    stage: STAGE_IDS.includes(row.stage) ? (row.stage as AppStage) : 'applied',
    company: details.company || 'Company not recorded',
    title: details.title || `Job ${row.job_id}`,
    logoType: details.logoType ?? 'default',
    location: details.location || 'Location not recorded',
    compensation: details.compensation || 'Not disclosed',
    compensationNum: details.compensationNum ?? 0,
    appliedDate,
    lastUpdated: details.lastUpdated ?? appliedDate,
    source: details.source ?? 'External',
    timeline: details.timeline ?? [{ stage: 'applied', date: appliedDate, note: 'Added to your tracker.' }],
    notes: details.notes ?? '',
  };
}

function itemToDetails(item: ApplicationItem): JobDetails {
  const details: Partial<ApplicationItem> = { ...item };
  delete details.id;
  delete details.jobId;
  delete details.stage;
  return details;
}

/**
 * The application tracker's data. Signed-in students read and write the `applications` table and
 * see changes from other tabs live; signed-out visitors get the sample entries in their own synced demo copy.
 * Each write resolves to an error message, or an empty string when it worked.
 */
export function useApplications(samples: ApplicationItem[]) {
  const { status, profile } = useSession();
  const userId = profile?.id;
  const live = Boolean(userId);
  const [demo, setDemo, demoReady] = useSynced<ApplicationItem[]>(DEMO_KEY, samples);
  const [rows, setRows] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (status !== 'ready' || !userId) { setLoading(status !== 'ready' || !demoReady); return; }
    let disposed = false;
    const load = async () => {
      const { data, error } = await api.applications.list();
      if (disposed) { return; }
      if (!error && data) { setRows((data as ApplicationRow[]).map(rowToItem)); }
      setLoadError(error ? `Could not load your applications. ${error.message}` : '');
      setLoading(false);
    };
    void load();
    const off = onTableChange('applications', () => void load());
    return () => { disposed = true; off(); };
  }, [status, userId, demoReady]);

  const items = live ? rows : demo;
  const change = useCallback((fn: (list: ApplicationItem[]) => ApplicationItem[]) => {
    if (live) { setRows(fn); } else { setDemo(fn); }
  }, [live, setDemo]);

  const add = async (item: ApplicationItem) => {
    if (live) {
      const { error } = await api.applications.add({ job_id: item.jobId, stage: item.stage, source: 'manual', job_details: itemToDetails(item) });
      if (error) { return `Could not add this application. ${error.message}`; }
    }
    change((list) => [item, ...list.filter((x) => x.id !== item.id)]);
    return '';
  };

  const update = async (item: ApplicationItem) => {
    const previous = items.find((x) => x.id === item.id);
    change((list) => list.map((x) => (x.id === item.id ? item : x)));
    if (!live) { return ''; }
    const { error } = await api.applications.update(item.jobId, { stage: item.stage, job_details: itemToDetails(item) });
    if (!error) { return ''; }
    if (previous) { change((list) => list.map((x) => (x.id === item.id ? previous : x))); }
    return `Could not save your change. ${error.message}`;
  };

  const remove = async (item: ApplicationItem) => {
    if (live) {
      const { error } = await api.applications.remove(item.jobId);
      if (error) { return `Could not remove this application. ${error.message}`; }
    }
    change((list) => list.filter((x) => x.id !== item.id));
    return '';
  };

  return { items, live, loading, loadError, add, update, remove };
}
