import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JobResults } from '@/components/startup-map/JobResults';
import { jobCollections } from '@/components/startup-map/job-types';

type Props = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(jobCollections).map((slug) => ({ slug }));
}

function isCategory(slug: string): slug is keyof typeof jobCollections {
  return Object.hasOwn(jobCollections, slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return isCategory(slug) ? {
    title: jobCollections[slug] + ' jobs in Hyderabad | Syllabus',
    alternates: { canonical: '/startup-map/jobs/category/' + slug },
  } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!isCategory(slug)) {notFound();}
  return <JobResults category={slug} />;
}
