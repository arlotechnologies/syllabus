# Hyderabad Startups Map review

The public app has three ways into the same directory. The map starts from a neighbourhood, the jobs board starts from a role, and company profile pages connect the two. The published sitemap listed 359 distinct URLs. All 31 non-profile pages and three sample profiles were opened successfully. The other 325 profile URLs are included in the separate index. [Sitemap](https://hyderabadstartupsmap.lol/sitemap.xml) · [Complete URL index](<Hyderabad Startups Map URL index.md>)

## Public pages

| Page or family | Count | Purpose |
|---|---:|---|
| Home | 1 | Introduces the map, jobs and directory. Features companies and directs founders to the submission form. |
| Map | 1 | Uses selectable pins with area, sector and stage filters to expose company information. |
| Jobs | 1 | Filters job openings by role, work mode, experience, type and location. Job links lead to the employer or its hiring platform. |
| Submit | 1 | Collects company and office details, with website autofill and a map pin. The operator reviews submissions before publication. |
| Ecosystem guide | 1 | Explains local hubs, sectors, startup support and hiring channels. |
| Stats | 1 | Breaks the directory down by area and sector and fetches updated hiring totals. |
| FAQ | 1 | Explains coverage, listing changes, roles and submission eligibility. |
| About | 1 | Introduces the operator and provides contact routes for updates and partnerships. |
| Changelog | 1 | Records releases, including indexing, alerts and cache changes. |
| Terms, Privacy, Refund | 3 | Cover listing practices, data and notifications, and the handling of voluntary donations. |
| Area directories | 7 | HITEC City, Gachibowli, Madhapur, Financial District, Jubilee Hills, Kondapur and T-Hub. |
| Sector directories | 5 | AI & Machine Learning, SaaS, Fintech, HealthTech and DeepTech. |
| Job categories | 7 | Remote, Engineering, AI & Data, Freshers, DevOps, Design and Operations & HR. |
| Startup profiles | 328 | Company information, taxonomy, office location, external website and careers links. Funding and founder information vary by profile. |

[Home](https://hyderabadstartupsmap.lol/) · [Map](https://hyderabadstartupsmap.lol/map) · [Jobs](https://hyderabadstartupsmap.lol/jobs) · [Submit](https://hyderabadstartupsmap.lol/submit) · [Ecosystem guide](https://hyderabadstartupsmap.lol/hyderabad-startup-ecosystem) · [Stats](https://hyderabadstartupsmap.lol/stats) · [FAQ](https://hyderabadstartupsmap.lol/faq) · [About](https://hyderabadstartupsmap.lol/about) · [Changelog](https://hyderabadstartupsmap.lol/changelog)

[Terms](https://hyderabadstartupsmap.lol/terms) · [Privacy](https://hyderabadstartupsmap.lol/privacy) · [Refund](https://hyderabadstartupsmap.lol/refund) · [Sample area](https://hyderabadstartupsmap.lol/areas/gachibowli) · [Sample sector](https://hyderabadstartupsmap.lol/sectors/ai) · [Sample job category](https://hyderabadstartupsmap.lol/jobs/engineering) · [Sample profile](https://hyderabadstartupsmap.lol/startups/sync-so)

## How the reference works

- **Explore.** Filters narrow the directory and map. A company pin or card leads to its profile, with company and office details. Careers links can exist independently of the jobs feed. [Map](https://hyderabadstartupsmap.lol/map) · [Sync profile](https://hyderabadstartupsmap.lol/startups/sync-so)
- **Apply.** The jobs board connects openings with company profiles and routes applications to employers or applicant tracking systems. Initial HTML displayed zero jobs while data loaded. A rendered browser visit showed 237 jobs across 26 startups, a point-in-time observation. [Jobs board](https://hyderabadstartupsmap.lol/jobs) · [FAQ](https://hyderabadstartupsmap.lol/faq)
- **Publish.** Founders submit company and office details for review. Once approved, the directory entry can appear in the map and company pages. The changelog describes scheduled careers-page indexing, a rolling sync queue, cache refresh and daily role-matched alerts. Submission and email delivery were reviewed read-only. [Submission form](https://hyderabadstartupsmap.lol/submit) · [Changelog](https://hyderabadstartupsmap.lol/changelog)
- **Support.** Public policies describe one-time voluntary donations through Dodo Payments and a billing exception process. No checkout was completed. [Terms](https://hyderabadstartupsmap.lol/terms) · [Refund](https://hyderabadstartupsmap.lol/refund)

## Technical setup

Public responses and browser assets identify Next.js, OpenNext, Cloudflare Workers and OpenFreeMap for the base map. The creator describes moving data to Cloudflare D1. Database schema, private admin tooling, secrets and deployment configuration were unavailable for verification. [Reference site](https://hyderabadstartupsmap.lol/) · [Map](https://hyderabadstartupsmap.lol/map) · [Creator's migration account](https://in.linkedin.com/in/sucharithagangapuram)

The connected Firecrawl plugin successfully mapped 359 sitemap URLs and scraped five representative pages. It confirmed the MapLibre and OpenFreeMap attribution, the employer application links, the founder submission fields and the directory’s published statistics. The jobs scrape showed 237 openings across 26 startups, matching the earlier rendered-browser snapshot. The map scrape showed its initial loading state and hiring counters. Pin interactions require a rendered map. [Map](https://hyderabadstartupsmap.lol/map) · [Jobs](https://hyderabadstartupsmap.lol/jobs) · [Submission](https://hyderabadstartupsmap.lol/submit) · [Sample profile](https://hyderabadstartupsmap.lol/startups/darwinbox) · [Stats](https://hyderabadstartupsmap.lol/stats)

A later Firecrawl crawl was capped at the 359 sitemap URLs. The request timed out without returning a crawl ID or page results, so its completion and credit usage could not be confirmed. The URL inventory and the completed page checks above define the verified coverage.

## Syllabus implementation

The Syllabus explorer lives at `/startup-map`. It uses the existing Next.js app, React Leaflet and OpenStreetMap tiles with attribution. It ships with five source-linked company entries and approximate neighbourhood pins. Company filters and map selection use the URL, and bookmarks are stored in the current browser. Company profiles provide source, website and available careers links. The page also links to the existing Syllabus jobs workflow.

Run `npm ci` if dependencies are missing, then `npm run dev` and visit `/startup-map`. For a production check use `npm run build` followed by `npm run start`. The explorer requires internet access for map tiles. The local directory file controls the records and geographic positions. Adding a record creates its profile route at build time. [Directory data](../src/components/startup-map/directory.ts)

The explorer tracks companies with careers links and displays no live hiring counts. A larger editorial directory, founder submission review, its own job ingestion and alerts, and donations are outside this first page implementation.
