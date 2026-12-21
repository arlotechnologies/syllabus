import type { Metadata } from 'next';
import { DirectoryLinks, DiscoveryLinks, SectionHeading } from '@/components/startup-map/DirectoryPages';
import { neighbourhoods, sectors } from '@/components/startup-map/directory';

export const metadata: Metadata = { title: 'Discover Hyderabad startups | Syllabus', alternates: { canonical: '/startup-map/discover' } };

export default function Page() {
  return <>
    <SectionHeading label="Explore Hyderabad" title="Find your next team">
      Discover Hyderabad startups and engineering teams, see where they work, and find open roles.
    </SectionHeading>
    <div className="startup-content">
      <DiscoveryLinks />
      <section className="startup-content-card"><h2>Browse by neighbourhood</h2><DirectoryLinks labels={neighbourhoods} kind="areas" /></section>
      <section className="startup-content-card"><h2>Browse by industry</h2><DirectoryLinks labels={sectors} kind="sectors" /></section>
    </div>
  </>;
}
