import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionHeading } from '@/components/startup-map/DirectoryPages';
import { SubmitStartup } from '@/components/startup-map/SubmitStartup';
import { canAcceptStartupSubmissions } from '@/lib/server/startup-submissions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'List a Hyderabad startup | Syllabus', alternates: { canonical: '/startup-map/submit' } };

export default function Page() {
  return <>
    <SectionHeading label="Directory submissions" title="List a startup">
      Suggest a Hyderabad company or tell us what to update on an existing profile.
    </SectionHeading>
    {canAcceptStartupSubmissions() ? <SubmitStartup /> : <section className="startup-content-card">
      <h2>Contact the directory team</h2>
      <p>The review form is currently unavailable. Use the Syllabus contact form to share the company name, official website, Hyderabad office area and a source for the requested change.</p>
      <Link className="startup-text-button" href="/contact-us">Contact Syllabus</Link>
    </section>}
  </>;
}
