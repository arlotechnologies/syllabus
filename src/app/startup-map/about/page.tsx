import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionHeading } from '@/components/startup-map/DirectoryPages';

export const metadata: Metadata = { title: 'About the Syllabus Startup Map', alternates: { canonical: '/startup-map/about' } };

export default function Page() {
  return <>
    <SectionHeading label="About the directory" title="A starting point for your Hyderabad job search">
      Research local companies, compare neighbourhoods, and visit employer careers pages.
    </SectionHeading>
    <div className="startup-content">
      <section className="startup-content-card"><h2>Where the data comes from</h2><p>Profiles cite public company or directory sources. Pins are neighbourhood-level estimates. Connected jobs use employer-published listings from Lever and Greenhouse. Company details and vacancies can change.</p></section>
      <section className="startup-content-card"><h2>Correct a listing</h2><p>Tell Syllabus which fact needs updating and include a public source. <Link href="/startup-map/submit">Suggest a company or correction</Link>.</p></section>
    </div>
  </>;
}
