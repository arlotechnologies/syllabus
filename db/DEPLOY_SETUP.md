# Syllabus India — Production Deployment Setup Checklist

## 1. Neon PostgreSQL Migrations
For an existing installation needing only profiles, follow [Career ID deployment](CAREER_ID_DEPLOY.md). For a fresh installation, set `DATABASE_URL` in `.env.local` (or your environment) and run a single idempotent command:
```bash
npm run db:setup
```
That applies `src/lib/server/schema.ts` (including Mentorship 2.0 & `contact_submissions`) plus the module migrations listed in [the setup script](../scripts/db-setup.mjs). To regenerate `db/schema.sql` and run manually in the Neon SQL Editor (`psql $DATABASE_URL -f ...`), run `npm run db:setup -- --sql` and apply in order:
1. `db/schema.sql` — Core tables, contact submissions, internships & Mentorship 2.0
2. `db/events-v2.sql` — Events 2.0, Organizations & Live Leaderboards
3. `db/test-arena.sql` — Test Arena & versioned question bank
4. `db/code-arena.sql` — 365-Day Code Arena & reward awards ledger
5. `db/career-id.sql` — Career ID profiles, skills passport & student directory
6. `db/syllabus-ai.sql` — Syllabus AI conversations, memory & artifacts
7. `db/startup-map-submissions.sql` — Startup Map submissions intake (enable with `STARTUP_SUBMISSIONS_ENABLED=1`)
8. `db/startup-map-alerts.sql` — Startup Map job alert subscriptions & digest ledger (set `STARTUP_PUBLIC_ORIGIN`, `EMAIL_FROM`, `RESEND_API_KEY`, `CRON_SECRET`)

## 2. Environment Variables (Vercel Project Settings)
Copy keys from `.env.example`:
- `DATABASE_URL` — Neon pooled connection string (`sslmode=require`)
- `NEXT_PUBLIC_ARLO_CLIENT_ID`, `ARLO_CLIENT_ID`, `ARLO_CLIENT_SECRET`, `ARLO_API_URL` — Arlo Auth credentials (HTTPS required in production)
- `SESSION_SECRET` — Random 32+ byte secret (`openssl rand -hex 32`)
- `ENCRYPTION_KEY` — Random 32+ byte secret for AES-256-GCM field encryption (`src/lib/server/crypto.ts`)
- `ADMIN_EMAILS` — Comma-separated authorized admin emails
- `RESEND_API_KEY` + `EMAIL_FROM` (or `EMAIL_WEBHOOK_URL` + `EMAIL_WEBHOOK_SECRET` for a Render mail relay)
- `SARVAM_API_KEY`, `SARVAM_BASE_URL`, `SARVAM_ADVANCED_MODEL`, `SARVAM_CHAT_MODEL` — Syllabus AI (Sarvam-105B V2)
- `CRON_SECRET` — Protects `/api/jobs/refresh` and `/api/startup-map/alerts/digest` cron endpoints
- `STARTUP_SUBMISSIONS_ENABLED` — Set to `1` after applying `db/startup-map-submissions.sql`
- `STARTUP_PUBLIC_ORIGIN` — Canonical HTTPS origin without trailing slash (used for startup job alert links)

After deploying, verify `GET /api/health` reports `services.db` and `services.auth` as true and `services.email` matches the configured provider.

For Syllabus AI, add `SARVAM_API_KEY` as a server-side secret. The defaults use the Sarvam v2 chat endpoint with `sarvam-105b` and `sarvam-105b-conversations`. After deploying, open `/ai`, select **Try now**, sign in, and send a short prompt to verify a streamed reply. `GET /api/ai/chat` reports whether a key is configured.

For Startup Map intake, apply `db/startup-map-submissions.sql` to the database used by `DATABASE_URL` and set `STARTUP_SUBMISSIONS_ENABLED=1`. Submit from `/startup-map/submit`. An account provisioned as an admin via `ADMIN_EMAILS` can review the entry at `/dashboard/admin/startup-map/submissions`.

## 3. Built-in Security Firewall & Encryption
- Global WAF (`src/lib/server/waf.ts` + `src/proxy.ts`): blocks probe paths (`/.env`, `/.git`, `/wp-admin`, `*.php`, `..`), suspicious SQLi/XSS query patterns, `TRACE`/`TRACK` methods, cross-origin mutating API calls, and applies bounded `120 req/min` API rate limiting + security headers (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `COOP`, `CORP`, `Permissions-Policy`, `X-Request-Id`).
- Field Encryption (`src/lib/server/crypto.ts`): AES-256-GCM authenticated encryption + HMAC-SHA256 constant-time signing.
- Sandbox Runner (`src/lib/codeArena.ts`): untrusted JS practice code runs inside an isolated Blob Web Worker with shadowed network APIs and a 2-second termination timeout.
