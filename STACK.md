# Technology stack

[Home](README.md) · [Runtime and infrastructure](INFRASTRUCTURE.md) · [Release checks](PLAN.md)

| Layer | Implementation | Source of truth |
| --- | --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript | [Manifest](package.json), [locked dependencies](package-lock.json), [framework settings](next.config.ts) |
| Interface | Tailwind CSS 4, route styles, Lucide icons, Framer Motion and GSAP | [Components](src/components), [routes](src/app) |
| Maps | Leaflet and React Leaflet | [Map components](src/components/startup-map) |
| Editorial content | Markdown, front matter and structured data | [Content](src/data) |
| Identity | Arlo integration and server-side session checks | [Auth routes](src/app/api/auth), [Arlo client](src/lib/server/arlo.ts) |
| Persistence | Neon serverless driver and parameterized PostgreSQL queries | [Database adapter](src/lib/server/db.ts), [schema](src/lib/server/schema.ts), [migrations](db) |
| Career ID | Server-rendered profiles and locally encoded SVG QR cards | [Routes](src/app/api/career-id), [QR attribution](src/lib/vendor/qrcode/UPSTREAM.md) |
| Jobs | Source fetchers, normalization and shared cache | [Aggregator](src/lib/jobEngine/aggregator.ts), [cache](src/lib/jobEngine/cache.ts) |
| AI | Sarvam through a server route | [Chat handler](src/app/api/ai/chat/route.ts), [provider](src/features/syllabus-ai/providers/sarvam.ts) |
| Delivery | Vercel routes and cron, Resend or a configured mail relay | [Hosting](vercel.json), [mail](src/lib/server/email.ts) |

## Dependency changes

Use npm in the root. Commit manifest and lockfile changes together. Check the resolved version in the lockfile when framework behavior differs from a version range. Read the matching guides in `node_modules/next/dist/docs/` before editing Next.js code.

The independent resume application has its own dependency graph. Existing Supabase assets are separate from the root Neon migration flow. Do not run both database setups for a new root installation.

## Finding the right file

Trace an action from its route under `src/app` to the component making the request, then to the matching `src/app/api` handler and server module. The `@` alias resolves to `src`. Keep provider credentials inside server modules. When changing a shared response, check every client, including dashboard and public pages.
