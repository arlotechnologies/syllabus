import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Building2, MapPin } from 'lucide-react';
import StartupExplorer from '@/components/startup-map/StartupExplorer';
import { directory } from '@/lib/server/startup-directory';

export const metadata: Metadata = {
  title: 'Hyderabad Startup Map | Syllabus',
  description: 'Search Hyderabad companies by neighbourhood, sector, and hiring activity.',
  alternates: { canonical: '/startup-map' },
};

export const dynamic = 'force-dynamic';

export default async function Page() {
  const startups = await directory();
  const neighbourhoods = [...new Set(startups.map((item) => item.area))];
  return (
    <>
      <header className="startup-hero">
        <div>
          <div className="startup-eyebrow"><MapPin size={15} aria-hidden="true" /> Hyderabad, Telangana</div>
          <h1>Hyderabad Startup Map</h1>
          <p>Explore the teams building in Hyderabad, from early-stage startups to established engineering hubs.</p>
        </div>
        <div className="startup-hero-aside">
          <div><Building2 size={17} aria-hidden="true" /> <strong>{startups.length}</strong> companies <span>·</span> <strong>{neighbourhoods.length}</strong> neighbourhoods</div>
          <Link href="/startup-map/jobs">Browse Hyderabad openings <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </header>
      <Suspense fallback={<div className="startup-content-card" role="status">Loading the directory…</div>}><StartupExplorer companies={startups} /></Suspense>
    </>
  );
}
