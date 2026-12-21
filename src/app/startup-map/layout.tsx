import Link from 'next/link';
import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import './startup-map.css';

const links = [
  ['Discover', '/startup-map/discover'], ['Map', '/startup-map'], ['Jobs', '/startup-map/jobs'],
  ['Ecosystem', '/startup-map/ecosystem'], ['Stats', '/startup-map/stats'],
  ['Job alerts', '/startup-map/alerts'], ['List a startup', '/startup-map/submit'],
];

export default function StartupLayout({ children }: { children: ReactNode }) {
  return (
    <main className="startup-page">
      <div className="startup-wrap">
        <nav className="startup-section-nav" aria-label="Startup Map">
          <Link href="/startup-map/discover" className="startup-section-brand"><MapPin size={18} aria-hidden="true" /> Startup Map</Link>
          <div>{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div>
        </nav>
        {children}
        <nav className="startup-section-footer" aria-label="Startup Map information">
          <Link href="/startup-map/faq">FAQ</Link>
          <Link href="/startup-map/about">About the directory</Link>
          <Link href="/changelog">Changelog</Link>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/terms-conditions">Terms</Link>
          <Link href="/refund-policy">Refund policy</Link>
        </nav>
      </div>
    </main>
  );
}
