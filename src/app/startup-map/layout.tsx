import Link from 'next/link';
import { MapPin, Compass, Map as MapIcon, BriefcaseBusiness, Network, ChartColumn, Bell, Building2, CircleHelp, Info, History, ShieldCheck, ScrollText, Receipt } from 'lucide-react';
import type { ReactNode } from 'react';
import './startup-map.css';

const links = [
  [Compass, 'Discover', '/startup-map/discover'], [MapIcon, 'Map', '/startup-map'], [BriefcaseBusiness, 'Jobs', '/startup-map/jobs'], [BriefcaseBusiness, 'All jobs', '/jobs'],
  [Network, 'Ecosystem', '/startup-map/ecosystem'], [ChartColumn, 'Stats', '/startup-map/stats'],
  [Bell, 'Job alerts', '/startup-map/alerts'], [Building2, 'List a startup', '/startup-map/submit'],
] as const;

export default function StartupLayout({ children }: { children: ReactNode }) {
  return (
    <main className="startup-page">
      <div className="startup-wrap">
        <nav className="startup-section-nav" aria-label="Startup Map">
          <Link href="/startup-map/discover" className="startup-section-brand"><MapPin size={18} aria-hidden="true" /> Startup Map</Link>
          <div>{links.map(([Icon, label, href]) => <Link key={href} href={href}><Icon size={16} aria-hidden />{label}</Link>)}</div>
        </nav>
        {children}
        <nav className="startup-section-footer" aria-label="Startup Map information">
          <Link href="/startup-map/faq"><CircleHelp size={15} aria-hidden />FAQ</Link>
          <Link href="/startup-map/about"><Info size={15} aria-hidden />About the directory</Link>
          <Link href="/changelog"><History size={15} aria-hidden />Changelog</Link>
          <Link href="/privacy-policy"><ShieldCheck size={15} aria-hidden />Privacy</Link>
          <Link href="/terms-conditions"><ScrollText size={15} aria-hidden />Terms</Link>
          <Link href="/refund-policy"><Receipt size={15} aria-hidden />Refund policy</Link>
        </nav>
      </div>
    </main>
  );
}
