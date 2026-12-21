import type { Metadata } from 'next';
import incubators from '@/components/startup-map/incubators.json';
import CompanyLogo from '@/components/startup-map/CompanyLogo';
import Link from 'next/link';
import { DirectoryLinks, SectionHeading } from '@/components/startup-map/DirectoryPages';
import { neighbourhoods } from '@/components/startup-map/directory';

export const metadata: Metadata = { title: 'India startup ecosystem | Syllabus', alternates: { canonical: '/startup-map/ecosystem' } };

export default function Page() {
  return <>
    <SectionHeading label="Ecosystem guide" title="India’s startup ecosystem">
      Find a technology incubator by city and field of research.
    </SectionHeading>
    <section className="startup-content-card"><h2>Technology business incubators across India</h2>
      <p><a href="https://www.indiascienceandtechnology.gov.in/listingpage/consolidated-list-tbis">India Science, Technology &amp; Innovation directory</a></p>
      <div className="startup-job-grid">{incubators.map((centre,index) => {
        const url = centre.site.replace(/^https?:\/\//i,'');
        return <article className="startup-content-card" key={centre.name + index}>
          <CompanyLogo company={{name: centre.name, slug: 'incubator-' + index, website: url ? 'https://' + url : undefined, color: 'blue'}} />
          <h3>{url ? <a href={'https://' + url}>{centre.name}</a> : centre.name}</h3><p>{centre.city}</p><p>{centre.focus}</p>
        </article>;
      })}</div>
    </section>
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
