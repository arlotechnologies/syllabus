import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { directorySlug, mapLink, neighbourhoods } from '@/components/startup-map/directory';
import { directory } from '@/lib/server/startup-directory';
import CompanyLogo from '@/components/startup-map/CompanyLogo';
import { LiveCompanyOpenings, OfficeMap } from '@/components/startup-map/CompanyDetails';

type Props = { params: Promise<{ slug: string }> };

const people: Record<string, Array<{ name: string; role: string }>> = {
  darwinbox: [{ name: 'Rohit Chennamaneni', role: 'Co-founder' }, { name: 'Chaitanya Peddi', role: 'Co-founder' }, { name: 'Jayant Paleti', role: 'Co-founder' }],
  'zeta-tech-hyderabad': [{ name: 'Bhavin Turakhia', role: 'Co-founder' }, { name: 'Ramki Gaddipati', role: 'Co-founder' }],
  'keka-hr': [{ name: 'Vijay Yalamanchili', role: 'Founder' }],
  zenoti: [{ name: 'Sudheer Koneru', role: 'Co-founder' }, { name: 'Dheeraj Koneru', role: 'Co-founder' }],
  highradius: [{ name: 'Sashi Narahari', role: 'Founder' }],
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = (await directory()).find((item) => item.slug === slug);
  return company ? {
    title: company.name + ' | Syllabus Startup Map',
    description: company.description,
    alternates: { canonical: '/startup-map/' + company.slug },
  } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const companies = await directory();
  const company = companies.find((item) => item.slug === slug);
  if (!company) {notFound();}
  const founders = people[slug] ?? (company.founder ? [{name:company.founder, role:'Founder'}] : []);

  return (
    <div className="startup-content">
      <header className="startup-profile">
        <CompanyLogo company={company} />
        <Link className="startup-eyebrow" href={company.city && company.city !== 'Hyderabad' ? mapLink('company', company.slug) : neighbourhoods.includes(company.area) ? '/startup-map/areas/' + directorySlug(company.area) : mapLink('area', company.area)}><MapPin size={15} aria-hidden="true" /> {company.area}</Link>
        <h1>{company.name}</h1>
        <div className="startup-tags">
          <span>{company.sector}</span>
          {company.stage && <span>{company.stage}</span>}
        </div>
        <div className="startup-profile-actions">
          {company.website && <a className="startup-primary" href={company.website} target="_blank" rel="noopener noreferrer">Company website <ArrowUpRight size={17} aria-hidden="true" /></a>}
          <Link href={mapLink('company', company.slug)}>Show on map <MapPin size={17} aria-hidden="true" /></Link>
        </div>
      </header>
      <div className="startup-profile-grid">
        <div className="startup-content">
          <section className="startup-content-card">
            <h2>Company details</h2>
            {company.description && <p>{company.description}</p>}
            <p>{company.sector} · {company.area}</p>
            {company.stage && <p>Reported stage · {company.stage}</p>}
            <a className="startup-text-button" href={company.source} target="_blank" rel="noopener noreferrer">Directory source <ArrowUpRight size={15} aria-hidden="true" /></a>
          </section>

        </div>
        <div className="startup-content">
          {founders.length > 0 && <section className="startup-content-card"><h2>Founders</h2>
            <ul className="startup-people">{founders.map(({ name, role }) => <li key={name}><strong>{name}</strong><span>{role}</span></li>)}</ul>
          </section>}
          <section className="startup-content-card">
            <h2>Office area</h2><p>{company.position ? [company.area,company.city].filter(Boolean).join(', ') + ' · Approximate location' : 'Local office coordinates unavailable.'}</p>
            {company.position && <OfficeMap company={company} />}
          </section>
        </div>
      </div>
      <section className="startup-content-card"><h2>Similar startups</h2>
        <div className="startup-category-links">{companies.filter(item => item.slug !== slug && item.sector === company.sector)
          .sort((a,b) => Number(b.city === company.city) - Number(a.city === company.city)).slice(0,6)
          .map(item => <Link key={item.slug} href={'/startup-map/' + item.slug}><CompanyLogo company={item} /> {item.name}</Link>)}</div>
        {!companies.some(item => item.slug !== slug && item.sector === company.sector) && <p>No other companies listed in this sector yet.</p>}
      </section>
          <section className="startup-content-card" aria-label="Open positions"><LiveCompanyOpenings company={company} /></section>
    </div>
  );
}
