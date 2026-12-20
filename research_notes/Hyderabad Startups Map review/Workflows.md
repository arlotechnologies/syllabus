# Product workflows

## Startup discovery and public content

### Takeaway
The product combines a location-first map and SEO landing pages with a directory profile for each company and a parallel jobs-first entry point.

### Cited Findings
- Home introduces the map and jobs, promotes featured startups, links founder submissions and sponsorship enquiries, and routes visitors to the map, jobs, location and sector directories, informational pages, and policies. The latest observed home includes sponsorship placeholders and routes enquiries to X. Its audience-size figure is a site claim. [Home](https://hyderabadstartupsmap.lol/)
- The map describes selecting pins for company details and filtering by stage, area and sector. The owner also describes a hiring-only switch, company hiring and job totals, and profiles with founders and funding. The changelog says job experience filtering applies to the pins and side panel as well as the jobs board. It describes initials-first map pins that load company logos after the map settles. [Map](https://hyderabadstartupsmap.lol/map) · [Owner’s walkthrough](https://medium.com/write-a-catalyst/2-startup-maps-i-wish-i-found-sooner-hyderabad-bangalore-236358405b8e) · [Changelog](https://hyderabadstartupsmap.lol/changelog)
- An area landing page begins with startup and active job counts, then offers startup search, stage and sector filters, and company cards with a descriptive line, tags, opening count, profile and map links. The Gachibowli example lists 43 startups. One publicly linked map action on that page leads to the homepage query variant '/?q=Actlogica'. [Gachibowli](https://hyderabadstartupsmap.lol/areas/gachibowli) · [Linked query variant](https://hyderabadstartupsmap.lol/?q=Actlogica)
- The Sync profile demonstrates sector, stage, region, about copy, tags, company-specific metadata, founders and roles, company website, careers link, and office location with directions and map. An individual profile may have a careers link even when its active role component has yet to return data. [Example startup profile](https://hyderabadstartupsmap.lol/startups/sync-so)
- The ecosystem guide contextualizes hubs, industries, support programs, talent pipeline and job categories. FAQ covers the directory, local ecosystem, hiring, founding/funding and listing changes. Stats shows directory aggregates by area and sector, with loading placeholders for dynamic jobs totals in the crawler. Scope is the directory’s own records. The stats page labels its snapshot December 17, 2026, which is later than the conversation client date November 18, 2026. Reproduce exact displayed labels if needed, and avoid implying present-day currency. [Ecosystem guide](https://hyderabadstartupsmap.lol/hyderabad-startup-ecosystem) · [FAQ](https://hyderabadstartupsmap.lol/faq) · [Stats](https://hyderabadstartupsmap.lol/stats)
- About identifies independent maintainer Nikhil Sai, links to corrections/partnerships by email and explains machine-readable summaries. Changelog gives dated release snapshots. [About](https://hyderabadstartupsmap.lol/about) · [Changelog](https://hyderabadstartupsmap.lol/changelog)

### Inferences
- UX provides three routes into the same company information: map-first, job-first and area/sector landing-page-first.
- Job totals need separate sourcing from profile totals. Static startup counts, map hiring counts, active job counts and marketing examples can reflect different data states.

### Gaps
- Read-only workflow audit does not validate all listed companies, funding claims, map pins or external founder links.

## Jobs and alerts

### Takeaway
The platform is a job discovery and outbound referral surface. Public documentation describes a periodic ingestion and an email alert pipeline.

### Cited Findings
- Main board provides title/company search and role chips. Options shown are All roles, Engineering, Product, Design, Data & AI, Marketing & Sales, Freshers, DevOps, Operations & HR. It offers experience, workplace, job type, area and further filters, plus clear/reset, and the changelog documents grid/compact variants. Dedicated landing routes cover remote, engineering, AI & data, freshers, DevOps, design and operations/HR. Remote's interactive-board shortcut points to '/jobs?workMode=Remote', and its hiring-map shortcut points to '/?hiring=true'. [Jobs board](https://hyderabadstartupsmap.lol/jobs) · [Remote page](https://hyderabadstartupsmap.lol/jobs/remote) · [Remote board filter](https://hyderabadstartupsmap.lol/jobs?workMode=Remote) · [Hiring deep link](https://hyderabadstartupsmap.lol/?hiring=true) · [Changelog](https://hyderabadstartupsmap.lol/changelog)
- The FAQ says each listing connects to a company profile and external employer application destination. The applicant follows that link and applies directly with the company. Founders are told to submit their company and careers URL for openings to be associated with the profile. There is no observed applicant account or in-app résumé submission in this flow. [FAQ](https://hyderabadstartupsmap.lol/faq)
- Changelog states automated cron-based fetch/index, supported hiring platforms plus custom careers pages, extraction of location and experience, a rolling queue and cache refresh on record changes. It describes daily matching email alerts and an operational dashboard that tracks delivery, bounces and complaints. The Privacy Policy lists subscriber name, email, preferred roles, experience and city, with unsubscribe/deletion. The cadence comes from the changelog and did not run in this audit. [Changelog](https://hyderabadstartupsmap.lol/changelog) · [Privacy](https://hyderabadstartupsmap.lol/privacy) · [Terms](https://hyderabadstartupsmap.lol/terms)
- Text crawler saw main board initial '0 jobs at 0 startups' and category initial 'Loading job openings'. This is an initial or fetch-dependent state, and it cannot establish aggregate inventory. [Jobs](https://hyderabadstartupsmap.lol/jobs) · [Remote](https://hyderabadstartupsmap.lol/jobs/remote)

### Inferences
- Separate employer-owned application from this site's listing/metadata ingestion. Distinct conceptual records are company, normalized role, source listing and subscriber preferences.

### Gaps
- Full supported ATS list, fetch cadence beyond public release notes, moderation tool implementation, mail provider, live mailbox behaviour, and production application completions are unverified.

## Startup submission, support and payments

### Takeaway
Startup publishing is community-submitted and editorially reviewed. Site support and optional donations are separate paths.

### Cited Findings
- Submission page exposes website URL and Auto-fill with logo preview, startup name, optional one-line description and founder, funding stage, contact email marked never published, office address/area, active Hyderabad office versus remote/elsewhere, and precise coordinate map pin. Submission acknowledges terms and privacy. The page advertises a 24–48-hour review/pin window. [Submission form](https://hyderabadstartupsmap.lol/submit)
- FAQ requests company name, site, location, sector, description and careers page when relevant. Sector and careers are described by policy, but their dedicated controls were not visible in the text extraction of the form. Terms reserve editorial approval, editing, reclassification and removal. FAQ directs corrections to the submission form, and About supplies an email route for corrections, listing requests or partnerships. [FAQ](https://hyderabadstartupsmap.lol/faq) · [Terms](https://hyderabadstartupsmap.lol/terms) · [About](https://hyderabadstartupsmap.lol/about)
- Changelog documents voluntary donation checkout opening in a new tab, and terms identify Dodo Payments with one-time pay-what-you-want contributions. The public Privacy Policy describes webhook deduplication and donor metadata while payment details stay with the provider. Refund Policy describes exception handling for accidental/duplicate or unauthorized/erroneous charges. Describe these as the site's published policies. [Changelog](https://hyderabadstartupsmap.lol/changelog) · [Terms](https://hyderabadstartupsmap.lol/terms) · [Privacy](https://hyderabadstartupsmap.lol/privacy) · [Refund Policy](https://hyderabadstartupsmap.lol/refund)
- Changelog records an old paid boost workflow and later removal of promotional slots, then a sponsorship section. On the observed homepage the sponsorship enquiry links to X, while the current refund wording says paid placements and subscriptions are not sold. Keep release chronology separate from active public purchase flows, and do not infer paid tier availability from those archival notes. [Changelog](https://hyderabadstartupsmap.lol/changelog) · [Home](https://hyderabadstartupsmap.lol/) · [Refund Policy](https://hyderabadstartupsmap.lol/refund)

### Inferences
- Normal product journey is intake, editorial verification, publication into the directory and map, then careers-source association and indexing if jobs are available. The concrete private reviewer controls and state names are unknown.

### Gaps
- No submissions, signups, alerts, payments or external contacts were made. Published review window is a stated target, not independently measured. Actual field validation, successful submission and moderation persistence cannot be inferred from placeholder text.

### Rendered browser verification
- Playwright's rendered /jobs displayed 237 jobs at 26 startups in the sampled snapshot. This directly resolves the crawler’s initial zero as a render/data-load artifact for that visit. Cards showed external title and Apply links alongside an internal company profile link, location, department and optional experience, type and sector badges. Examples pointed to Heizen's own careers page, Lever for Zeta, and Keka's careers site. Navigation exposed Home, Map, Jobs, Startups (ecosystem guide), List your startup, Job alerts and Donate. Both grid and line layout controls were present. Some third-party favicon requests returned 404 while the board rendered. These are sample observations and the counts can change. [Jobs](https://hyderabadstartupsmap.lol/jobs)
