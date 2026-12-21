import { cache } from 'react';
import type { JobCategory, JobSnapshot, StartupJob } from '@/components/startup-map/job-types';

type Board = {
  company: string;
  name: string;
  provider: 'Lever' | 'Greenhouse';
};

const boards: Board[] = [
  { company: 'dozee', name: 'dozee', provider: 'Lever' },
  { company: 'zeta-tech-hyderabad', name: 'zeta', provider: 'Lever' },
  { company: 'paytm', name: 'paytm', provider: 'Lever' },
  { company: 'cenna', name: 'cenna-systems', provider: 'Lever' },
  { company: 'deliveroo-tech', name: 'deliveroo', provider: 'Greenhouse' },
  { company: 'truveta-india', name: 'truveta', provider: 'Greenhouse' },
  { company: 'zenoti', name: 'zenoti', provider: 'Greenhouse' },
];

const indianLocations = /\b(bengaluru|bangalore|mumbai|chennai|pune|noida|delhi|gurgaon|gurugram|kolkata|ahmedabad|coimbatore|hyderabad|secunderabad|gachibowli|madhapur|hitec city|raidurg|nanakramguda)\b/i;

function text(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 300) : '';
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function classify(title: string, department: string): JobCategory {
  if (/biotech|biomedical|bioinformatics|bioprocess|clinical|life scien/i.test(title)) {return 'biomedical';}
  if (/chemical|process engineer|petrochemical/i.test(title)) {return 'chemical';}
  if (/electronics|embedded|firmware|vlsi|rf engineer|semiconductor|pcb/i.test(title)) {return 'electronics';}
  if (/electrical|power systems|power engineer/i.test(title)) {return 'electrical';}
  if (/mechanical|manufacturing|mechatronics|thermal engineer/i.test(title)) {return 'mechanical';}
  if (/civil engineer|structural engineer/i.test(title)) {return 'civil';}
  if (/\b(devops|sre|site reliability|platform engineer|infrastructure engineer)\b/i.test(title)) {return 'devops';}
  if (/\b(data|machine learning|ai|analytics)\b/i.test(title)) {return 'ai-data';}
  if (/\b(design|designer|ux|ui)\b/i.test(title)) {return 'design';}
  if (/\b(product manager|product owner|product management)\b/i.test(title)) {return 'product';}
  if (/\b(engineer|developer|software|engineering|qa|sdet)\b/i.test(title)) {return 'engineering';}
  if (/\b(sales|marketing|business development|account executive|customer success)\b/i.test(title + ' ' + department)) {return 'sales-marketing';}
  if (/\b(operations|hr|human resources|recruiting|recruiter|talent|finance|analyst)\b/i.test(title + ' ' + department)) {return 'operations-hr';}
  return 'other';
}

function normalize(board: Board, value: unknown): StartupJob | null {
  const row = record(value);
  const lever = board.provider === 'Lever';
  const fields = record(row.categories);
  const locations = lever
    ? [fields.location, ...(Array.isArray(fields.allLocations) ? fields.allLocations : [])].map(text).filter(Boolean)
    : [text(record(row.location).name)];
  const location = [...new Set(locations.filter((item) => indianLocations.test(item)))].join(' · ');
  const title = text(lever ? row.text : row.title);
  const id = (typeof row.id === 'string' || typeof row.id === 'number') ? String(row.id) : '';
  if (!location || !title || !/^[\w-]{1,100}$/.test(id) || (!lever && row.internal_job_id === null)) {return null;}

  // Derive destinations from the configured board and public listing ID, rather than trusting feed URLs.
  const applyUrl = lever
    ? 'https://jobs.lever.co/' + board.name + '/' + id + '/apply'
    : 'https://job-boards.greenhouse.io/' + board.name + '/jobs/' + id;

  return {
    id: board.company + ':' + id,
    company: board.company,
    title,
    location,
    applyUrl,
    category: classify(title, text(fields.department || fields.team)),
    earlyCareer: /\b(intern|internship|graduate|fresher|apprentice|trainee)\b/i.test(title),
    remote: lever ? row.workplaceType === 'remote' : /\bremote\b/i.test(location),
    source: board.provider,
  };
}

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    next: { revalidate: 900 },
    signal,
    redirect: 'error',
    headers: { accept: 'application/json' },
  });
  if (!response.ok) {throw new Error('Employer feed unavailable');}
  return response.json();
}

async function readBoard(board: Board) {
  const signal = AbortSignal.timeout(9000);
  const rows: unknown[] = [];
  if (board.provider === 'Lever') {
    const size = 100;
    for (let page = 0; page < 20; page++) {
      const batch = await getJson('https://api.lever.co/v0/postings/' + board.name + '?mode=json&limit=' + size + '&skip=' + (page * size), signal);
      if (!Array.isArray(batch) || (batch.length && !text(record(batch[0]).id))) {throw new Error('Invalid Lever response');}
      rows.push(...batch);
      if (batch.length < size) {break;}
      if (page === 19) {throw new Error('Lever feed exceeded pagination limit');}
    }
  } else {
    const data = record(await getJson('https://boards-api.greenhouse.io/v1/boards/' + board.name + '/jobs', signal));
    if (!Array.isArray(data.jobs)) {throw new Error('Invalid Greenhouse response');}
    rows.push(...data.jobs);
  }
  return rows.map((row) => normalize(board, row)).filter((job): job is StartupJob => job !== null);
}

export const getStartupJobs = cache(async (): Promise<JobSnapshot> => {
  const outcomes = await Promise.allSettled(boards.map(readBoard));
  const feeds: JobSnapshot['feeds'] = {};
  const jobs = new Map<string, StartupJob>();
  outcomes.forEach((outcome, index) => {
    feeds[boards[index].company] = outcome.status === 'fulfilled' ? 'available' : 'unavailable';
    if (outcome.status === 'fulfilled') {outcome.value.forEach((job) => jobs.set(job.id, job));}
  });
  return { jobs: [...jobs.values()].sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id)), feeds };
});
