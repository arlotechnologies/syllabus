import imported from '@/components/startup-map/india.json';
import { cache } from 'react';
import { startups, type Startup } from '@/components/startup-map/directory';
import { canAcceptStartupSubmissions, startupQuery } from './startup-submissions';

type Published = {
  id: string; company: string; website: string; area: string; description: string;
  venture_details: string; latitude: number | null; longitude: number | null;
};

export const publishedCompanies = cache(async (): Promise<Startup[]> => {
  if (!canAcceptStartupSubmissions()) { return []; }
  const rows = await startupQuery<Published>(
    "SELECT id,company,website,area,description,venture_details,latitude,longitude FROM startup_map_submissions WHERE status='reviewed' AND published=1 ORDER BY reviewed_at DESC"
  );
  return rows.map((row) => ({
    ...JSON.parse(row.venture_details) as Pick<Startup, 'stage' | 'founder' | 'office'>,
    slug: 'community-' + row.id, name: row.company, website: row.website, area: row.area,
    sector: 'Other industries', description: row.description, source: row.website, color: 'blue',
    position: row.latitude && row.longitude ? [row.latitude, row.longitude] : null,
  }));
});

export async function directory() {
  const rows: Array<Omit<Startup,'slug'|'description'|'color'|'position'> & { city: string; position: number[] | null }> = Object.values(imported);
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const existing = new Map(startups.map(company => [normalize(company.name),company]));
  const local = new Map(startups.map(company => [company.slug,company]));
  for (const row of rows) {
    const match = existing.get(normalize(row.name));
    if (row.city === 'Hyderabad' && match && row.position) {
      local.set(match.slug, { ...match, city: row.city, position: [row.position[0],row.position[1]], source: row.source });
    }
  }
  const additions: Startup[] = rows.filter(row => row.city !== 'Hyderabad' || !existing.has(normalize(row.name))).map(row => ({
    ...row, slug: 'india-' + decodeURIComponent(row.source.split('/').pop()!), description: '', color: 'blue',
    position: row.position ? [row.position[0], row.position[1]] : null,
  }));
  return [...local.values(), ...additions, ...await publishedCompanies()];
}
