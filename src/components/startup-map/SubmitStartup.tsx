'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Building2, LocateFixed, Mail, MapPin, Send, WandSparkles } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { neighbourhoods } from './directory';

const PinPicker = dynamic(() => import('./OfficePinPicker'), { ssr: false });

export function SubmitStartup({ enabled = true }: { enabled?: boolean }) {
  const [website, setWebsite] = useState('');
  const [company, setCompany] = useState('');
  const [office, setOffice] = useState('');
  let domain = '';
  try { domain = new URL(website).hostname.replace(/^www\./,''); } catch { /* Waiting for a complete URL. */ }
  const [address, setAddress] = useState('');
  const [lookup, setLookup] = useState('');
  function findOffice() {
    const pair = address.trim().split(',').map(Number);
    if (pair.length === 2 && pair[0] >= 17.15 && pair[0] <= 17.72 && pair[1] >= 78.05 && pair[1] <= 78.82) {
      setLatitude(pair[0].toFixed(5));
      setLongitude(pair[1].toFixed(5));
      setLookup('Coordinates located. Confirm the marker before submitting.');
      return;
    }
    setLookup('Enter a Hyderabad latitude and longitude separated by a comma.');
  }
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
    <p>Fields marked <span className="startup-required">*</span> are required.</p>
    <h2><Building2 size={20} aria-hidden />Venture details</h2>
    <label><span>Company name <span className="startup-required" aria-hidden="true">*</span></span><input name="company" value={company} onChange={e => setCompany(e.target.value)} autoComplete="organization" minLength={2} maxLength={120} required /></label>
    <label><span>Official website <span className="startup-required" aria-hidden="true">*</span></span><input name="website" value={website} onChange={e => setWebsite(e.target.value)} type="url" autoComplete="url" maxLength={300} placeholder="https://company.example" required /></label>
    {domain && <img alt="" width={48} height={48} src={'https://www.google.com/s2/favicons?sz=128&domain='+encodeURIComponent(domain)} />}
    <small>{domain || 'Enter a website URL to preview its logo'}</small>
    <button type="button" disabled={!domain} onClick={() => setCompany(domain.split('.')[0])}><WandSparkles size={16} aria-hidden />Auto-fill name from domain</button>
    <label>Founder name (optional)<input name="founder" maxLength={100} /></label>
    <label><span>Funding stage <span className="startup-required" aria-hidden="true">*</span></span><select name="stage" required><option value="">Select stage</option>{['Pre-Seed','Seed','Series A','Series B','Series C','Series D+','Series E+','Growth','Bootstrapped','Acquired','Public / IPO','Other'].map(stage => <option key={stage}>{stage}</option>)}</select></label>
    <h2><MapPin size={20} aria-hidden />Office &amp; map pin</h2>
    <label><span>Physical office in Hyderabad? <span className="startup-required" aria-hidden="true">*</span></span><select name="office" required value={office} onChange={e => setOffice(e.target.value)}><option value="">Select office status</option><option value="active">Yes, active office</option><option value="remote">Remote / elsewhere</option></select></label>
    <label><span>Office address or area <span className="startup-required" aria-hidden="true">*</span></span><input name="area" list="startup-areas" minLength={2} maxLength={120} required /></label>
    <datalist id="startup-areas">{neighbourhoods.map((label) => <option key={label} value={label} />)}</datalist>
    <label>One-line description (optional)<textarea name="description" rows={2} maxLength={2000} /></label>
    {office === "active" && <details open className="startup-question startup-pin-picker">
      <summary>Pin the exact office location (optional)</summary>
      <p>Click an office area on the map or enter coordinates. Share business locations only.</p>
      <label>Find coordinates<input value={address} placeholder="17.4483, 78.3742" onChange={event => setAddress(event.target.value)} /></label>
      <button type="button" onClick={findOffice}><LocateFixed size={16} aria-hidden />Find</button>
      <p role="status">{lookup || 'HITEC City default · select a pin to confirm the location.'}</p>
      <PinPicker coordinates={pin} onPick={([lat, lng]) => {
        setLatitude(lat.toFixed(5));
        setLongitude(lng.toFixed(5));
      }} />
      <div className="startup-coordinate-fields">
        <label>Latitude<input name="latitude" type="number" step="any" min={17.15} max={17.72} value={latitude} onChange={(event) => setLatitude(event.target.value)} /></label>
        <label>Longitude<input name="longitude" type="number" step="any" min={78.05} max={78.82} value={longitude} onChange={(event) => setLongitude(event.target.value)} /></label>
      </div>
    </details>}
    <h2><Mail size={20} aria-hidden />Private contact</h2>
    <label><span>Contact email (never published) <span className="startup-required" aria-hidden="true">*</span></span><input name="email" type="email" autoComplete="email" maxLength={160} required /></label>
    <p>Reviewers may contact you to verify the listing. Your email is kept in the review queue.</p>
    <div hidden><label>Fax<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="startup-consent"><input name="consent" type="checkbox" required /> <span><span className="startup-required" aria-hidden="true">* </span>I agree to share these details for review under the <Link href="/terms-conditions">Terms</Link> and <Link href="/privacy-policy">Syllabus privacy policy</Link>.</span></label>
    {status && <p role={status.kind === 'error' ? 'alert' : 'status'}>{status.message}</p>}
    {!enabled && <p role="status">Online review is currently unavailable. <Link href="/contact-us">Contact Syllabus</Link></p>}
    <button className="startup-action-button" type="submit" disabled={!enabled || status?.kind === 'sending'}><Send size={16} aria-hidden />Submit for review</button>
  </form>;
}
