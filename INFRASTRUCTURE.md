# Infrastructure and operations

[Home](README.md) · [Deployment checklist](db/DEPLOY_SETUP.md) · [Career ID migration](db/CAREER_ID_DEPLOY.md)

## Amplify Gen 2 staging

Connect the GitHub `staging` branch to Amplify Hosting for Next.js SSR. Keep the existing Arlo and Neon integrations. Use a separate Arlo client and a separate Neon database or branch, and confirm the database target before running `npm run db:setup`. Enable sign-up and password sign-in on the staging Arlo client. If Arlo returns users after email confirmation, allow the exact staging HTTPS `/login` URL.

Create a Secrets Manager JSON secret for the staging server. Include `DATABASE_URL`, `SESSION_SECRET`, and `ENCRYPTION_KEY`, using separate random keys of at least 32 characters. Add `SARVAM_API_KEY`, `RESEND_API_KEY`, `EMAIL_WEBHOOK_SECRET`, `GOOGLE_CSE_API_KEY`, and `GOOGLE_CSE_CX` only for integrations you exercise. Grant the Amplify staging SSR compute role `secretsmanager:GetSecretValue` on that secret ARN. Include `kms:Decrypt` on the relevant key if using a customer-managed key. Set these branch environment variables in Amplify:

| Variable | Staging value |
| --- | --- |
| `SYLLABUS_RUNTIME_SECRET_ARN` | Full ARN of the staging JSON secret |
| `ARLO_CLIENT_ID` | Staging Arlo client ID |
| `ARLO_API_URL` | HTTPS Arlo API origin |
| `NEXT_PUBLIC_SITE_URL` | Exact staging HTTPS site origin |
| `SYLLABUS_ENABLE_SCHEDULES` | `false` until signup and sign-in pass |

The [build specification](amplify.yml) runs the Gen 2 branch deployment on `staging` and builds the Next.js SSR artifact. The Amplify deployment role needs permissions to deploy the Gen 2 resources. When rotating a runtime secret, redeploy the branch to reload it in new Next.js processes. Preserve the existing encryption key if the database contains encrypted fields until those fields have been re-encrypted.

Verify `services.db` and `services.auth` at `/api/health`. Both should be `true`. Complete signup with a staging test mailbox, confirm the address if prompted, sign in with email and password, refresh a session-protected page, sign out, and confirm the session endpoint no longer returns the profile. Keep the production branch on its existing release while verification is pending.

To activate the schedules, create a separate plain-text Secrets Manager secret for the staging cron token. Grant the staging SSR compute role read access, set `SYLLABUS_CRON_SECRET_ARN` to its ARN and `SYLLABUS_STAGING_ORIGIN` to the exact staging HTTPS origin, and then set `SYLLABUS_ENABLE_SCHEDULES=true` and redeploy staging. The scheduled functions get access to the cron secret. Alerts also require an isolated staging database with the alerts migration, a test Resend sender, and `STARTUP_PUBLIC_ORIGIN` set to the staging HTTPS origin. Use test subscriptions for alert testing.

## Request flow

```mermaid
flowchart LR
  Browser --> Next[Next.js pages and route handlers]
  Next --> Auth[Arlo identity]
  Next --> DB[(Neon Postgres)]
  Next --> AI[Sarvam]
  Next --> Mail[Email provider]
  Cron[Vercel Cron] --> Jobs[Jobs refresh]
  Cron --> Alerts[Startup alert digest]
  Jobs --> Sources[Job sources]
  Jobs --> DB
  Alerts --> DB
  Alerts --> Mail
```

[vercel.json](vercel.json) describes intended schedules and response headers. Confirm the actual deployment, project domains and scheduler history in the hosting account after each environment change.

| Scheduled route | UTC schedule | Operational check |
| --- | --- | --- |
| `/api/jobs/refresh` | Every six hours at minute zero | Check the latest feed timestamp, source failures and duplicates across the public and student views. |
| `/api/startup-map/alerts/digest` | Every 15 minutes | Check delivery records and suppression of unsubscribed addresses using a controlled mailbox. |

Keep `CRON_SECRET` on the server. A manual invocation can write data or send email. Use a test environment for troubleshooting.

## Configuration boundaries

| Service | Required configuration | Verify |
| --- | --- | --- |
| Persistent storage | Server-only `DATABASE_URL` and applied SQL | `services.db` and module-specific reads |
| Identity | Arlo client IDs, secret and HTTPS API URL, `SESSION_SECRET`, `ENCRYPTION_KEY` | Sign in, refresh, sign out, retry a protected action |
| Administration | `ADMIN_EMAILS` and authorized account | Compare a regular account with an admin |
| Public links | `NEXT_PUBLIC_SITE_URL` and `STARTUP_PUBLIC_ORIGIN` | Inspect QR and alert destinations for the intended HTTPS host |
| AI | `SARVAM_API_KEY` and provider settings | Send a short authenticated message and verify a real response |
| Email | Resend key and sender, or supported relay settings | Verify the configured provider and test delivery |
| Startup intake | Submission migration and `STARTUP_SUBMISSIONS_ENABLED=1` | Confirm the pending entry appears in admin review |

Use separate credentials and databases for development, previews and production. Treat `NEXT_PUBLIC_*` values as readable by visitors. Never put model keys, connection strings or session secrets there. Rebuild after changing public configuration.

## Data and recovery

- **Career ID** uses `student_career_directory`. Development without a database can use local files under `.data/`. Production requires a working database. A saved browser draft is separate from the published record.
- **Job discovery** shares `job_feed` through Postgres. Development may use `data/jobs-cache.json`. Regenerate caches from sources, never from account exports.
- **Schema** starts in [schema.ts](src/lib/server/schema.ts). The [setup script](scripts/db-setup.mjs) applies the ordered module migrations. Read migration output through the final verification step. Full setup executes multiple statements and can partially succeed.
- **Recovery** starts with a verified restore point and the SHA of the last working deployment. If a rollout fails, stop affected writes, restore the compatible application version and inspect the failing migration. Prefer a forward repair. Test any database restore on a separate branch and reconcile newer writes before switching traffic.

## Incident triage

1. Record the failing route, environment, timestamp and deployment SHA. Redact account data, cookies and provider tokens.
2. Inspect `/api/health` service flags. The top-level `ok` reports a responding handler. It cannot confirm every table or provider call.
3. For missing profiles, check publication status, owner, database target and canonical domain before changing data. For stale jobs, check scheduler logs and source responses. For AI, check `/api/ai/chat` and provider errors.
4. Repeat the failing journey after repair. Verify a second account cannot read or mutate another user's private data.
