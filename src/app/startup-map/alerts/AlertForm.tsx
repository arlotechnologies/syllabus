'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { RoleIcon } from '@/components/startup-map/RoleIcon';
import { categories } from '@/components/startup-map/job-types';

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export default function AlertForm({ enabled }: { enabled: boolean }) {
  const fragment = useSyncExternalStore(subscribe, () => location.hash, () => '');
  const params = new URLSearchParams(fragment.slice(1));
  const action = params.has('confirm') ? 'confirm' : params.has('unsubscribe') ? 'unsubscribe' : 'subscribe';
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/startup-map/alerts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(form), roles: form.getAll('roles'), consent: form.has('consent'), action, token: params.get(action) }),
      });
      const data = await response.json();
      if (!response.ok) { setError(data.error); return; }
      setResult(action === 'unsubscribe' ? 'You’ve unsubscribed.' : action === 'confirm' ? 'Your alerts are active.' : 'Check your email to confirm your preferences within 24 hours.');
    } catch { setError('Unable to reach the alert service. Please retry.'); }
    finally { setBusy(false); }
  }

  if (result) { return <p role="status" className="startup-content-card">{result}</p>; }

  return <form className="startup-content-card startup-form" onSubmit={submit}>
    {action === 'subscribe' && <>
      <label>Name<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>Email<input type="email" name="email" required maxLength={160} autoComplete="email" /></label>
      <label>Current role or course<input name="occupation" maxLength={120} autoComplete="organization-title" /></label>
      <label>Engineering discipline or specialisation<input name="discipline" maxLength={120} /></label>
      <fieldset><legend>Roles of interest</legend>
        <div className="startup-filters">{Object.entries(categories).map(([key, label]) =>
          <label key={key} className="startup-consent"><input type="checkbox" name="roles" value={key} /><RoleIcon role={key} />{label}</label>)}</div>
      </fieldset>
      <label>Experience<select name="experience"><option value="any">Any experience</option><option value="early">Internships and early careers</option></select></label>
      <label>City (optional)<select name="city"><option value="">All local openings</option><option>Hyderabad</option><option>Secunderabad</option>{['Bengaluru','Mumbai','Chennai','Pune','Noida','Delhi','Gurugram','Kolkata','Ahmedabad','Coimbatore'].map(city => <option key={city}>{city}</option>)}</select></label>
      <label className="startup-consent"><input type="checkbox" name="consent" required /><span>I agree to daily job alerts from Syllabus. Each email includes an unsubscribe link. <Link href="/privacy-policy">Privacy policy</Link></span></label>
    </>}
    {!enabled && action === "subscribe" && <p role="status">Email signups will open when delivery is configured.</p>}
    <Link href="/signup">Join the Syllabus community</Link>
    {error && <p role="alert">{error}</p>}
    <button className="startup-action-button" disabled={busy || (!enabled && action === "subscribe")}>{busy ? 'Please wait…' : action === 'confirm' ? 'Confirm alerts' : action === 'unsubscribe' ? 'Unsubscribe' : 'Send confirmation email'}</button>
  </form>;
}
