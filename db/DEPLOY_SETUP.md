# Syllabus India — Production Deployment Setup Checklist

## 1. Neon PostgreSQL Migrations
Run these SQL files in order inside your Neon SQL Editor (or `psql $DATABASE_URL -f ...`):
1. `db/mentorship-v2.sql` — Verified Mentor Marketplace tables
2. `db/events-v2.sql` — Events 2.0, Organizations & Live Leaderboards
3. `db/test-arena.sql` — Test Arena & versioned question bank
4. `db/code-arena.sql` — 365-Day Code Arena & reward awards ledger
5. `db/career-id.sql` — Career ID profiles, skills passport & visibility

## 2. Environment Variables (Vercel Project Settings)
Copy keys from `.env.example`:
- `DATABASE_URL` — Neon pooled connection string (`sslmode=require`)
- `NEXT_PUBLIC_ARLO_CLIENT_ID`, `ARLO_CLIENT_ID`, `ARLO_CLIENT_SECRET`, `ARLO_API_URL` — Arlo Auth credentials (HTTPS required in production)
- `SESSION_SECRET` — Random 32+ byte secret (`openssl rand -hex 32`)
- `ENCRYPTION_KEY` — Random 32+ byte secret for AES-256-GCM field encryption (`src/lib/server/crypto.ts`)
- `ADMIN_EMAILS` — Comma-separated authorized admin emails
- `RESEND_API_KEY` + `EMAIL_FROM` (or `EMAIL_WEBHOOK_URL` + `EMAIL_WEBHOOK_SECRET` for a Render mail relay)
- `CRON_SECRET` — Protects `/api/jobs/refresh` cron endpoint

## 3. Built-in Security Firewall & Encryption
- Global WAF (`src/lib/server/waf.ts` + `src/proxy.ts`): blocks probe paths (`/.env`, `/.git`, `/wp-admin`, `*.php`, `..`), suspicious SQLi/XSS query patterns, `TRACE`/`TRACK` methods, cross-origin mutating API calls, and applies bounded `120 req/min` API rate limiting + security headers (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `COOP`, `CORP`, `Permissions-Policy`, `X-Request-Id`).
- Field Encryption (`src/lib/server/crypto.ts`): AES-256-GCM authenticated encryption + HMAC-SHA256 constant-time signing.
- Sandbox Runner (`src/lib/codeArena.ts`): untrusted JS practice code runs inside an isolated Blob Web Worker with shadowed network APIs and a 2-second termination timeout.
