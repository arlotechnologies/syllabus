import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, Building2, MapPin } from 'lucide-react';
import { notFound } from 'next/navigation';
import { directorySlug, directoryValue, mapLink, neighbourhoods, sectors } from './directory';
import { directory } from '@/lib/server/startup-directory';
import CompanyLogo from './CompanyLogo';

export const startHere = [
  { href: '/startup-map', title: 'Explore the map', description: 'Find companies by neighbourhood, industry and hiring activity.', icon: MapPin },
  { href: '/startup-map/jobs', title: 'Find openings', description: 'Browse employer postings and take the next step on the company’s careers site.', icon: BriefcaseBusiness },
  { href: '/startup-map/submit', title: 'List a startup', description: 'Share a company or suggest a correction to its listing.', icon: Building2 },
];

export function SectionHeading({ label, title, children }: { label: string; title: string; children: string }) {
  return <header className="startup-hero"><div><p className="startup-eyebrow">{label}</p><h1>{title}</h1><p>{children}</p></div></header>;
}

export function DirectoryLinks({ labels, kind }: { labels: string[]; kind: 'areas' | 'sectors' }) {
  return <div className="startup-category-links">{labels.map((label) => (
    <Link key={label} href={'/startup-map/' + kind + '/' + directorySlug(label)}>{label}</Link>
  ))}</div>;
}

export function DiscoveryLinks() {
  return <div className="startup-discovery-grid">{startHere.map(({ href, title, description, icon: Icon }) => (
    <Link key={href} href={href} className="startup-content-card startup-discover-link">
      <span className="startup-feature-icon"><Icon size={24} aria-hidden="true" /></span>
      <h2>{title} <ArrowUpRight size={17} aria-hidden="true" /></h2>
      <p>{description}</p>
    </Link>
  ))}</div>;
}

export async function DirectoryCollection({ kind, slug }: { kind: 'areas' | 'sectors'; slug: string }) {
  const byArea = kind === 'areas';
  const label = directoryValue(byArea ? neighbourhoods : sectors, slug);
  if (!label) {notFound();}
  const key = byArea ? 'area' : 'sector';
  const listings = (await directory()).filter((company) => company[key] === label);
  return <>
    <SectionHeading label={byArea ? 'Hyderabad neighbourhoods' : 'Hyderabad sectors'} title={byArea ? 'Companies in ' + label : label + ' companies'}>
      {listings.length + (listings.length === 1 ? ' directory profile' : ' directory profiles') + ' with company and career links.'}
    </SectionHeading>
    <Link className="startup-text-button" href={mapLink(key, label)}>Open filtered map <ArrowUpRight size={16} aria-hidden="true" /></Link>
    <div className="startup-job-grid startup-collection">
      {listings.map((company) => <article key={company.slug} className="startup-content-card">
        <CompanyLogo company={company} />
        <h2><Link prefetch={false} href={'/startup-map/' + company.slug}>{company.name}</Link></h2>
        <p>{company.description}</p>
        <div className="startup-tags"><span>{company[byArea ? 'sector' : 'area']}</span>{company.stage && <span>{company.stage}</span>}</div>
      </article>)}
    </div>
  </>;
}
