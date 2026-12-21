import { createHash, randomBytes } from 'node:crypto';
import { dbConfigured } from './db';
import { startupQuery } from './startup-submissions';
import { startups } from '@/components/startup-map/directory';
import type { StartupJob } from '@/components/startup-map/job-types';

export const alertReady = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM &&
  process.env.CRON_SECRET && process.env.STARTUP_PUBLIC_ORIGIN?.startsWith('https://') &&
  (dbConfigured || process.env.NODE_ENV !== 'production'));

type Preferences = { occupation?: string; discipline?: string; name: string; roles: string[]; experience: string; city: string };
type Subscription = { email: string; preferences: string; unsubscribe: string };
const token = () => randomBytes(32).toString('hex');
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

async function send(email: string, subject: string, text: string, key: string) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [email], subject, text }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok || !(await response.json()).id) { throw new Error('Email provider unavailable'); }
}

export async function requestAlerts(email: string, preferences: Preferences) {
  const confirmation = token();
  const now = Date.now();
  const rows = await startupQuery(`
    INSERT INTO startup_alerts (email, pending, confirmation, requested_at, expires)
    VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT(email) DO UPDATE SET pending=excluded.pending, confirmation=excluded.confirmation,
      requested_at=excluded.requested_at, expires=excluded.expires
    WHERE startup_alerts.requested_at < $6 RETURNING email`,
    [email, JSON.stringify(preferences), hash(confirmation), now, now + 86400000, now - 300000]);
  if (!rows.length) { return; }
  try {
    await send(email, 'Confirm your Syllabus job alerts',
      'Confirm daily startup job alerts within 24 hours. If you did not request this, ignore this email.\n\n' +
      process.env.STARTUP_PUBLIC_ORIGIN + '/startup-map/alerts#confirm=' + confirmation, hash(confirmation));
  } catch (error) {
    await startupQuery('UPDATE startup_alerts SET requested_at=0 WHERE confirmation=$1', [hash(confirmation)]);
    throw error;
  }
}

export async function changeAlerts(action: 'confirm' | 'unsubscribe', capability: string) {
  if (action === 'unsubscribe') {
    await startupQuery(`UPDATE startup_alerts SET preferences=NULL, confirmed_at=NULL, pending=NULL,
      confirmation=NULL, unsubscribe=NULL WHERE unsubscribe=$1`, [capability]);
    return true;
  }
  const rows = await startupQuery(`UPDATE startup_alerts SET preferences=pending, pending=NULL,
    confirmed_at=$1, consent_version='startup-v1', confirmation=NULL, unsubscribe=$2
    WHERE confirmation=$3 AND expires > $1 RETURNING email`, [Date.now(), token(), hash(capability)]);
  return rows.length > 0;
}

export async function dispatchAlerts(jobs: StartupJob[]) {
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const now = Date.now();
  const accounts = await startupQuery<Subscription>(`SELECT email, preferences, unsubscribe FROM startup_alerts
    WHERE confirmed_at IS NOT NULL AND (last_day IS NULL OR last_day <> $1) AND lease < $2
    ORDER BY confirmed_at LIMIT 20`, [day, now]);
  let accepted = 0;
  let failed = 0;
  for (const account of accounts) {
    const { email, unsubscribe } = account;
    const claimed = await startupQuery(`UPDATE startup_alerts SET lease=$1 WHERE email=$2 AND unsubscribe=$3
      AND lease < $4 AND (last_day IS NULL OR last_day <> $5) RETURNING email`,
      [Date.now() + 300000, email, unsubscribe, Date.now(), day]);
    if (!claimed.length) { continue; }
    try {
      const prefs: Preferences = JSON.parse(account.preferences);
      const sent = await startupQuery<{ job: string }>('SELECT job FROM startup_alert_sent WHERE email=$1', [email]);
      const seen = new Set(sent.map((item) => item.job));
      const matches = jobs.filter((job) => !seen.has(job.id) && prefs.roles.includes(job.category) &&
        (prefs.experience !== 'early' || job.earlyCareer) &&
        (!prefs.city || job.location.toLowerCase().replace('bangalore','bengaluru').replace('gurgaon','gurugram').includes(prefs.city))).slice(0, 15);
      if (matches.length) {
        const active = await startupQuery('SELECT email FROM startup_alerts WHERE email=$1 AND unsubscribe=$2', [email, unsubscribe]);
        if (!active.length) { continue; }
        const lines = matches.map((job) => {
          const employer = startups.find((item) => item.slug === job.company);
          return [employer?.name, job.title, job.location, job.applyUrl].join('\n');
        });
        const link = process.env.STARTUP_PUBLIC_ORIGIN + '/startup-map/alerts#unsubscribe=' + unsubscribe;
        await send(email, 'Your Hyderabad job openings', lines.join('\n\n') + '\n\nUnsubscribe: ' + link, hash(email + day));
        accepted++;
        const values = matches.map((_, index) => '($1,$' + (index + 2) + ')').join(',');
        await startupQuery('INSERT INTO startup_alert_sent (email,job) VALUES ' + values + ' ON CONFLICT DO NOTHING',
          [email, ...matches.map((job) => job.id)]);
      }
      await startupQuery('UPDATE startup_alerts SET last_day=$1, lease=0 WHERE email=$2', [day, email]);
    } catch {
      failed++;
    }
  }
  return { accepted, failed, processed: accounts.length };
}
