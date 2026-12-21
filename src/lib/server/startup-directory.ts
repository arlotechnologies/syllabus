import { cache } from 'react';
import { startups, type Startup } from '@/components/startup-map/directory';
import { canAcceptStartupSubmissions, startupQuery } from './startup-submissions';

type Published = {
  id: string; company: string; website: string; area: string; description: string;
  latitude: number | null; longitude: number | null;
};

export const publishedCompanies = cache(async (): Promise<Startup[]> => {
  if (!canAcceptStartupSubmissions()) { return []; }
  const rows = await startupQuery<Published>(
    "SELECT id,company,website,area,description,latitude,longitude FROM startup_map_submissions WHERE status='reviewed' AND published=1 ORDER BY reviewed_at DESC"
  );
  return rows.map((row) => ({
    slug: 'community-' + row.id, name: row.company, website: row.website, area: row.area,
    sector: 'Other industries', description: row.description, source: row.website, color: 'blue',
    position: row.latitude && row.longitude ? [row.latitude, row.longitude] : null,
  }));
});

export async function directory() {
  return [...startups, ...await publishedCompanies()];
}
