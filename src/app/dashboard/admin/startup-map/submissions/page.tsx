'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Submission = {
  id: string;
  company: string;
  website: string;
  area: string;
  venture_details: string;
  description: string;
  contact_email: string;
  latitude: number | null;
  longitude: number | null;
  status: 'new' | 'reviewed' | 'declined';
  version: number;
  published: number;
};

function ventureDetails(value: string): { founder?: string; stage?: string; office?: string } {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function StartupReviewPage() {
  const [items, setItems] = useState<Submission[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    fetch('/api/startup-map/admin/submissions', { cache: 'no-store', signal: request.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {throw new Error(data.error ?? 'Could not load submissions.');}
        setItems(data.items);
      })
      .catch((failure) => { if (!request.signal.aborted) {setError(String(failure.message));} });
    return () => request.abort();
  }, [revision]);

  async function review(item: Submission, status: 'reviewed' | 'declined' | 'publish' | 'withdraw') {
    setBusy(item.id);
    setError('');
    try {
      const response = await fetch('/api/startup-map/admin/submissions', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, version: item.version, status }),
      });
      const data = await response.json();
      if (!response.ok) {throw new Error(data.error ?? 'Could not save the decision.');}
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save the decision.');
    } finally { setBusy(''); }
  }

  return <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
    <Link href="/dashboard/admin" className="w-fit underline">Admin dashboard</Link>
    <h1 className="text-2xl font-semibold">Startup Map submissions</h1>
    <p>Verify the website, public description and office location before publishing. Mark corrections reviewed after updating the source profile.</p>
    {error && <p role="alert">{error} <button className="underline" onClick={() => { setError(''); setRevision((value) => value + 1); }}>Refresh queue</button></p>}
    {!items && !error && <p role="status">Loading the review queue…</p>}
    {items?.length === 0 && <p>No submissions to review.</p>}
    {items?.map((item) => <article className="rounded-lg border border-current/20 p-4" key={item.id}>
      <h2 className="text-lg font-semibold">{item.company}</h2>
      <p>{item.area} · {item.status}</p>
      <VentureFields details={ventureDetails(item.venture_details)} />
      <p className="break-all">{item.website}</p>
      <p className="whitespace-pre-wrap">{item.description}</p>
      <p>Private contact: {item.contact_email}</p>
      {item.latitude !== null && item.longitude !== null && <p>Proposed pin: {item.latitude}, {item.longitude}</p>}
      {item.published === 1 && <button disabled={Boolean(busy)} onClick={() => review(item, 'withdraw')}>Withdraw from directory</button>}
      {item.status === 'new' && <div className="mt-3 flex flex-wrap gap-3">
        <button className="rounded-md border px-3 py-2" disabled={Boolean(busy)} onClick={() => review(item, 'publish')}>Approve and publish</button>
        <button className="rounded-md border px-3 py-2" disabled={Boolean(busy)} onClick={() => review(item, 'reviewed')}>Mark reviewed</button>
        <button className="rounded-md border px-3 py-2" disabled={Boolean(busy)} onClick={() => review(item, 'declined')}>Decline</button>
      </div>}
    </article>)}
  </main>;
}

function VentureFields({ details }: { details: ReturnType<typeof ventureDetails> }) {
  return (
    <dl className="my-2 grid gap-x-5 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
      <dt className="font-semibold">Funding stage</dt><dd>{details.stage || 'Unspecified'}</dd>
      <dt className="font-semibold">Office status</dt><dd>{details.office === 'active' ? 'Active office in Hyderabad' : details.office === 'remote' ? 'Remote or elsewhere' : 'Unspecified'}</dd>
      {details.founder && <><dt className="font-semibold">Founder</dt><dd>{details.founder}</dd></>}
    </dl>
  );
}
