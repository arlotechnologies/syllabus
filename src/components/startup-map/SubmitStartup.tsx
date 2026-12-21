'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { neighbourhoods } from './directory';

const PinPicker = dynamic(() => import('./OfficePinPicker'), { ssr: false });

export function SubmitStartup() {
  const requestId = useRef<string | null>(null);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const pin: [number, number] | undefined = latitude && longitude &&
    Number(latitude) >= 17.15 && Number(latitude) <= 17.72 &&
    Number(longitude) >= 78.05 && Number(longitude) <= 78.82
    ? [Number(latitude), Number(longitude)] : undefined;
  const [status, setStatus] = useState<{ kind: 'sending' | 'error' | 'success'; message: string }>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status?.kind === 'sending') {return;}
    const form = new FormData(event.currentTarget);
    requestId.current ??= crypto.randomUUID();
    setStatus({ kind: 'sending', message: 'Sending to the review queue…' });
    try {
      const payload = { ...Object.fromEntries(form.entries()), consent: form.get('consent') === 'on' };
      const response = await fetch('/api/startup-map/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId.current },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {throw new Error(typeof result.error === 'string' ? result.error : 'The submission could not be sent.');}
      setStatus({ kind: 'success', message: 'Sent for review. Reference ' + result.receipt });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'The submission could not be sent.' });
    }
  }
  if (status?.kind === 'success') {return <div className="startup-content-card" role="status">{status.message}</div>;}
  return <form className="startup-content-card startup-form" onSubmit={submit}>
    <h2>Company details</h2>
    <label>Company name<input name="company" autoComplete="organization" minLength={2} maxLength={120} required /></label>
    <label>Official website<input name="website" type="url" autoComplete="url" maxLength={300} placeholder="https://company.example" required /></label>
    <label>Hyderabad office area<input name="area" list="startup-areas" minLength={2} maxLength={120} required /></label>
    <datalist id="startup-areas">{neighbourhoods.map((label) => <option key={label} value={label} />)}</datalist>
    <label>Description or correction<textarea name="description" rows={5} maxLength={2000} /></label>
    <details className="startup-question startup-pin-picker">
      <summary>Add an approximate office pin (optional)</summary>
      <p>Click an office area on the map or enter coordinates. Share business locations only.</p>
      <PinPicker coordinates={pin} onPick={([lat, lng]) => {
        setLatitude(lat.toFixed(4));
        setLongitude(lng.toFixed(4));
      }} />
      <div className="startup-coordinate-fields">
        <label>Latitude<input name="latitude" type="number" step="any" min={17.15} max={17.72} value={latitude} onChange={(event) => setLatitude(event.target.value)} /></label>
        <label>Longitude<input name="longitude" type="number" step="any" min={78.05} max={78.82} value={longitude} onChange={(event) => setLongitude(event.target.value)} /></label>
      </div>
    </details>
    <h2>Private contact</h2>
    <label>Contact email<input name="email" type="email" autoComplete="email" maxLength={160} required /></label>
    <p>Reviewers may contact you to verify the listing. Your email is kept in the review queue.</p>
    <div hidden><label>Fax<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="startup-consent"><input name="consent" type="checkbox" required /> <span>I agree to share these details for review under the <Link href="/privacy-policy">Syllabus privacy policy</Link>.</span></label>
    {status && <p role={status.kind === 'error' ? 'alert' : 'status'}>{status.message}</p>}
    <button className="startup-action-button" type="submit" disabled={status?.kind === 'sending'}>Send for review</button>
  </form>;
}
