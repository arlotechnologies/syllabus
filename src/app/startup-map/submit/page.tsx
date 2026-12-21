import type { Metadata } from 'next';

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
    <SubmitStartup enabled={canAcceptStartupSubmissions()} />
  </>;
}
