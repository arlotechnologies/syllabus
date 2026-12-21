import { createRateLimiter } from '@/lib/server/ai';

import { fail, json, readJson } from '@/lib/server/http';
import { startupQuery as query, canAcceptStartupSubmissions, isSameOrigin } from '@/lib/server/startup-submissions';

const limited = createRateLimiter(5);
type Body = Record<string, unknown>;

export async function POST(request: Request) {
  if (!canAcceptStartupSubmissions()) {return fail('Startup submissions are currently unavailable.', 503);}
  if (!isSameOrigin(request)) {return fail('Origin could not be verified.', 403);}
  if (limited(request)) {return fail('Please wait a minute before trying again.', 429);}

  const body = await readJson<Body>(request);
  const cleaned = (key: string) => typeof body?.[key] === 'string' ? body[key].trim() : '';
  const company = cleaned('company');
  const website = cleaned('website');
  const email = cleaned('email').toLowerCase();
  const area = cleaned('area');
  const description = cleaned('description');
  const founder = cleaned('founder');
  const stage = cleaned('stage');
  const office = cleaned('office');
  if (!['Pre-Seed','Seed','Series A','Series B','Series C','Series D+','Series E+','Growth','Bootstrapped','Acquired','Public / IPO','Other'].includes(stage)) {
    return fail('Select a funding stage.', 400);
  }
  if (!['active','remote'].includes(office)) {return fail('Select an office status.', 400);}
  if (founder.length > 100) {return fail('Founder name must be 100 characters or fewer.', 400);}
  const details = JSON.stringify({founder, stage, office});
  const latitude = cleaned('latitude');
  const longitude = cleaned('longitude');

  if ((latitude || longitude) && (office === 'remote' || !latitude || !longitude ||
      !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)) ||
      Number(latitude) < 17.15 || Number(latitude) > 17.72 || Number(longitude) < 78.05 || Number(longitude) > 78.82)) {
    return fail('Place the optional pin in the Hyderabad area or clear both coordinates.', 400);
  }

  if (cleaned('fax')) {return fail('Could not validate this submission.', 400);}
  if (company.length < 2 || company.length > 120 || area.length < 2 || area.length > 120 || description.length > 2000) {
    return fail('Check the company name, office area and description lengths.', 400);
  }
  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail('Enter a valid contact email.', 400);
  }
  if (body?.consent !== true) {return fail('Review the privacy notice before submitting.', 400);}
  try {
    const url = new URL(website);
    if (website.length > 300 || url.protocol !== 'https:' || url.username || url.password || !url.hostname.includes('.')) {throw new Error();}
  } catch { return fail('Enter the company’s public HTTPS website.', 400); }

  const id = request.headers.get('idempotency-key');
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return fail('Reload the form before submitting.', 400);
  }
  try {
    const inserted = await query(
      'INSERT INTO startup_map_submissions (id, company, website, area, description, contact_email, consent_version, latitude, longitude, venture_details) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING RETURNING id',
      [id, company, website, area, description, email, 'startup-map-v1', latitude ? Number(latitude) : null, longitude ? Number(longitude) : null, details]
    );
    if (!inserted.length) {
      const existing = await query(
        'SELECT id FROM startup_map_submissions WHERE id = $1 AND company = $2 AND website = $3 AND area = $4 AND description = $5 AND contact_email = $6 AND latitude IS NOT DISTINCT FROM $7::double precision AND longitude IS NOT DISTINCT FROM $8::double precision AND venture_details = $9',
        [id, company, website, area, description, email, latitude ? Number(latitude) : null, longitude ? Number(longitude) : null, details]
      );
      if (!existing.length) { return fail('This form already has a submission. Open a new form to make a separate request.', 409); }
    }
    return json({ receipt: id }, 202);
  } catch {
    return fail('The review queue is unavailable. Your submission was not saved.', 503);
  }
}
