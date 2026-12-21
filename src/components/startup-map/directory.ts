import { sourcedCompanies } from './companies';
import profiles from './firecrawl.json';

export type Startup = {
  city?: string;
  founder?: string;
  office?: string;
  slug: string;
  name: string;
  sector: string;
  stage?: string;
  area: string;
  position: [number, number] | null;
  description: string;
  website?: string;
  careers?: string;
  source: string;
  color: string;
};

// Positions locate neighbourhoods. The source links provide the location context for each entry.
const curated: Startup[] = [
  {
    slug: 'darwinbox', name: 'Darwinbox', sector: 'HR technology', area: 'HITEC City',
    position: [17.4476, 78.3772],
    description: 'Builds human resources software for recruiting, payroll, employee records and workforce operations.',
    website: 'https://darwinbox.com/', careers: 'https://darwinbox.com/en-us/careers',
    source: 'https://darwinbox.com/en-us/contact-us', color: 'plum',
  },
  {
    slug: 'dhruva-space', name: 'Dhruva Space', sector: 'Space technology', area: 'Begumpet',
    position: [17.4448, 78.4672],
    description: 'Develops satellite platforms, ground stations and launch services for space missions.',
    website: 'https://www.dhruvaspace.com/',
    source: 'https://www.dhruvaspace.com/', color: 'blue',
  },
  {
    slug: 'skyroot-aerospace', name: 'Skyroot Aerospace', sector: 'Space technology', area: 'Shamshabad',
    position: [17.2603, 78.3948],
    description: 'Designs and builds launch vehicles for carrying payloads into orbit.',
    website: 'https://www.skyroot.in/', careers: 'https://www.skyroot.in/careers',
    source: 'https://hyderabadstartupsmap.lol/startups/skyroot-aerospace', color: 'orange',
  },
  {
    slug: 'sync-labs', name: 'Sync Labs', sector: 'AI & deep tech', area: 'Gachibowli',
    position: [17.4449, 78.3484],
    description: 'Develops AI video tools for lip synchronisation and video localisation.',
    website: 'https://sync.so/', careers: 'https://ats.rippling.com/en-GB/sync-labs/jobs',
    source: 'https://hyderabadstartupsmap.lol/startups/sync-so', color: 'green',
  },
  {
    slug: 'zaggle', name: 'Zaggle', sector: 'Fintech', area: 'Nanakramguda',
    position: [17.4129, 78.3450],
    description: 'Provides corporate spend, expense and payments software.',
    website: 'https://www.zaggle.in/',
    source: 'https://app.zaggle.in/contact-us', color: 'blue',
  },
  ...sourcedCompanies,
];

// Firecrawl public profile snapshot, 20 December 2026. Keep Syllabus bookmarks and editorial copy.
const sectorLabels: Record<string, string> = {
  'AI / DeepTech': 'AI & deep tech', FinTech: 'Fintech', HRTech: 'HR technology',
  HealthTech: 'Health technology', EdTech: 'Education technology', ClimateTech: 'Climate technology',
  SpaceTech: 'Space technology', FoodTech: 'Food technology', Gaming: 'Games',
  'Enterprise SaaS': 'Enterprise software', Others: 'Other industries',
};
export const startups: Startup[] = profiles.map((profile) => {
  const slug = profile.slug === 'sync-so' ? 'sync-labs' : profile.slug;
  const existing = curated.find((item) => item.slug === slug);
  const [lat, lng] = profile.position ?? [];
  return {
    ...profile,
    ...existing,
    slug,
    area: existing?.area ?? (profile.area === 'Others' ? 'Other locations' : profile.area),
    sector: existing?.sector ?? sectorLabels[profile.sector] ?? profile.sector,
    position: profile.position ? [lat, lng] : null,
    source: existing?.source ?? 'https://hyderabadstartupsmap.lol/startups/' + profile.slug,
    color: existing?.color ?? 'plum',
    description: existing?.description ?? '',
  };
});

export const neighbourhoods = [...new Set(startups.map((startup) => startup.area))].sort();
export const sectors = [...new Set(startups.map((startup) => startup.sector))].sort();

export const stages = [...new Set(startups.flatMap((startup) => startup.stage ? [startup.stage] : []))].sort();

export function directorySlug(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function directoryValue(labels: string[], input: string | null) {
  return labels.find((label) => label === input || directorySlug(label) === input) ?? '';
}

export function mapLink(key: string, value: string) {
  return '/startup-map?' + new URLSearchParams({ [key]: value });
}
