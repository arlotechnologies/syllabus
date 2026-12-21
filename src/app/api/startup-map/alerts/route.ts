import { fail, json, readJson } from '@/lib/server/http';
import { createRateLimiter } from '@/lib/server/ai';
import { alertReady, requestAlerts, changeAlerts } from '@/lib/server/startup-alerts';
import { isSameOrigin } from '@/lib/server/startup-submissions';
import { categories } from '@/components/startup-map/job-types';

const limited = createRateLimiter(8);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) { return fail('Invalid origin.', 403); }
  const data = await readJson<Record<string, unknown>>(request);
  if (!data) { return fail('Invalid request.', 400); }
  const { action, token, experience, roles } = data;
  try {
    if (action === 'confirm' || action === 'unsubscribe') {
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) { return fail('Invalid link.', 400); }
      if (!await changeAlerts(action, token)) { return fail('Link expired or used. Request a new confirmation.', 410); }
      return json({ ok: true });
    }
    if (!alertReady()) { return fail('Email alerts are not configured.', 503); }
    if (limited(request)) { return fail('Please wait before trying again.', 429); }
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const city = typeof data.city === 'string' ? data.city.trim().toLowerCase() : '';
    if (!name || name.length > 100 || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !Array.isArray(roles) || !roles.length || roles.length > Object.keys(categories).length ||
        !roles.every((role) => typeof role === 'string' && Object.hasOwn(categories, role)) ||
        (experience !== 'any' && experience !== 'early') || !['','hyderabad','secunderabad','bengaluru','mumbai','chennai','pune','noida','delhi','gurugram','kolkata','ahmedabad','coimbatore'].includes(city) || data.consent !== true) {
      return fail('Check your details, select at least one role and agree to receive alerts.', 422);
    }
    const occupation = typeof data.occupation === 'string' ? data.occupation.trim() : '';
    const discipline = typeof data.discipline === 'string' ? data.discipline.trim() : '';
    if (occupation.length > 120 || discipline.length > 120) {return fail('Professional information is too long.',422);}
    await requestAlerts(email, { name, roles, city, experience, occupation, discipline });
    return json({ ok: true }, 202);
  } catch {
    return fail('Alerts are temporarily unavailable. Please retry later.', 503);
  }
}
