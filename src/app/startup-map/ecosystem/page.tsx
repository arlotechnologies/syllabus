import type { Metadata } from 'next';
import Link from 'next/link';
import { DirectoryLinks, SectionHeading } from '@/components/startup-map/DirectoryPages';
import { neighbourhoods } from '@/components/startup-map/directory';

export const metadata: Metadata = { title: 'Hyderabad startup ecosystem | Syllabus', alternates: { canonical: '/startup-map/ecosystem' } };

export default function Page() {
  return <>
    <SectionHeading label="Ecosystem guide" title="Where Hyderabad’s startups work">
      Explore the city’s startup neighbourhoods, find local support, and build a list of companies to research.
    </SectionHeading>
    <div className="startup-content">
      <section className="startup-content-card">
        <h2>Find an area that fits</h2>
        <p>Start with HITEC City, Madhapur, Raidurg, Gachibowli and the Financial District. Use the area guides to compare employers and check the office location with the company before travelling.</p>
        <DirectoryLinks labels={neighbourhoods} kind="areas" />
      </section>
      <section className="startup-content-card"><h2>Meet the ecosystem</h2><p><a href="https://t-hub.co/" target="_blank" rel="noopener noreferrer">T-Hub</a> lists programmes for founders. <a href="https://wehub.telangana.gov.in/" target="_blank" rel="noopener noreferrer">WE Hub</a> supports women entrepreneurs in Telangana.</p></section>
      <section className="startup-content-card"><h2>Find a role nearby</h2><p>Use the <Link href="/startup-map/jobs">Hyderabad jobs board</Link> to see currently published listings from connected employers.</p></section>
    </div>
  </>;
}
