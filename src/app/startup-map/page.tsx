import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Building2, MapPin } from 'lucide-react';
import StartupExplorer from '@/components/startup-map/StartupExplorer';
import { neighbourhoods, startups } from '@/components/startup-map/directory';
import './startup-map.css';

export const metadata: Metadata = {
  title: 'Hyderabad Startup Map | Syllabus',
  description: 'Explore Hyderabad startups by neighbourhood and sector, save companies, and visit official careers pages.',
};

export default function Page() {
  return (
    <main className="startup-page">
      <div className="startup-wrap">
        <header className="startup-hero">
          <div>
            <div className="startup-eyebrow"><MapPin size={15} /> Hyderabad, Telangana</div>
            <h1>Hyderabad Startup Map</h1>
            <p>Explore the teams building in Hyderabad. Find startups by neighbourhood or industry, then go straight to their careers pages.</p>
          </div>
          <div className="startup-hero-aside">
            <div><Building2 size={17} aria-hidden="true" /> <strong>{startups.length}</strong> companies <span>·</span> <strong>{neighbourhoods.length}</strong> neighbourhoods</div>
            <Link href="/dashboard/student/jobs">Browse Syllabus jobs <ArrowUpRight size={17} /></Link>
          </div>
        </header>
        <StartupExplorer />
      </div>
    </main>
  );
}
