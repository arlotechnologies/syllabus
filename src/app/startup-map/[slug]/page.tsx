import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, MapPin } from 'lucide-react';
import { startups } from '@/components/startup-map/directory';
import '../startup-map.css';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => startups.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = startups.find((item) => item.slug === slug);
  return company ? { title: company.name + ' | Syllabus Startup Map', description: company.description } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const company = startups.find((item) => item.slug === slug);
  if (!company) { notFound(); }

  return (
    <main className="startup-page">
      <div className="startup-wrap">
        <Link className="startup-back" href="/startup-map"><ArrowLeft size={17} /> Startup map</Link>
        <section className="startup-profile">
          <div className="startup-eyebrow"><MapPin size={15} /> {company.area}, Hyderabad</div>
          <h1>{company.name}</h1>
          <span className="startup-sector">{company.sector}</span>
          <p>{company.description}</p>
          <div className="startup-profile-actions">
            {company.careers && <a className="startup-primary" href={company.careers} target="_blank" rel="noopener noreferrer">Explore careers <ArrowUpRight size={17} /></a>}
            <a href={company.website} target="_blank" rel="noopener noreferrer">Company website <ArrowUpRight size={17} /></a>
            <Link href={'/startup-map?company=' + company.slug}>Show on map <MapPin size={17} /></Link>
          </div>
          <a className="startup-source" href={company.source} target="_blank" rel="noopener noreferrer">Location source <ArrowUpRight size={14} /></a>
        </section>
      </div>
    </main>
  );
}
