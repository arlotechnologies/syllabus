import Image from 'next/image';
import { Download } from 'lucide-react';

export default function CareerIdCard({username}: {username: string}) {
  const url = '/api/career-id/' + encodeURIComponent(username) + '/card';
  return <section aria-labelledby="career-card-label" className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5">
    <h2 id="career-card-label" className="mb-3 text-lg font-semibold text-slate-900">Shareable Career ID</h2>
    {/* The same first-party image doubles as the downloadable card. */}
    <Image unoptimized src={url} alt="Career ID card with a QR code linking to this public profile" width={790} height={390} className="h-auto w-full rounded-2xl" />
    <div className="mt-4 flex flex-wrap gap-2">
      <a href={url + '?download=1'} download className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#24365f] px-4 text-sm font-semibold text-white hover:bg-[#334e88]">
        <Download size={16} aria-hidden /> Download card
      </a>
    </div>
  </section>;
}
