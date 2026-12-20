export type Startup = {
  slug: string;
  name: string;
  sector: string;
  area: string;
  position: [number, number];
  description: string;
  website: string;
  careers?: string;
  source: string;
  color: string;
};

// Positions locate neighbourhoods. The source links provide the location context for each entry.
export const startups: Startup[] = [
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
];

export const neighbourhoods = [...new Set(startups.map((startup) => startup.area))].sort();
export const sectors = [...new Set(startups.map((startup) => startup.sector))].sort();
