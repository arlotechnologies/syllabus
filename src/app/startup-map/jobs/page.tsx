import type { Metadata } from 'next';
import { JobResults } from '@/components/startup-map/JobResults';

export const metadata: Metadata = {
  title: 'Hyderabad startup jobs | Syllabus',
  description: 'Browse Hyderabad vacancies and apply directly to the employer.',
  alternates: { canonical: '/startup-map/jobs' },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ company?: string | string[] }> }) {
  const { company } = await searchParams;
  return <JobResults company={typeof company === 'string' ? company : undefined} />;
}
