import { Suspense } from 'react';
import type { Metadata } from 'next';
import CityExplorer from '@/components/startup-map/CityExplorer';
import { directory } from '@/lib/server/startup-directory';

export const metadata: Metadata = {
  title: 'India Startup Map | Syllabus',
  description: 'Search Indian companies by neighbourhood, sector, and hiring activity.',
  alternates: { canonical: '/startup-map' },
};

export const dynamic = 'force-dynamic';

export default async function Page() {
  const startups = await directory();
  return <Suspense><CityExplorer companies={startups} /></Suspense>;
}
