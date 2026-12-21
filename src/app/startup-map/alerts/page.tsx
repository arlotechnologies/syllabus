import { alertReady } from '@/lib/server/startup-alerts';
import { SectionHeading } from '@/components/startup-map/DirectoryPages';
import AlertForm from './AlertForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Hyderabad job alerts | Syllabus', robots: { index: false } };

export default function Page() {
  return <>
    <SectionHeading title="Hyderabad job alerts" label="Startup jobs">
      Choose your roles and get a daily email when matching openings are available.
    </SectionHeading>
    <AlertForm enabled={alertReady()} />
  </>;
}
