# Syllabus Web

Next.js app for the Syllabus campus placement and career platform.

```bash
npm ci
npm run dev
```

Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. In the Supabase SQL editor, run `supabase/setup.sql` and then `supabase/portal.sql`. Both are required: profile editing, saved jobs, applications and notifications depend on `portal.sql`. Run it again after pulling changes to it. Sign in with a Syllabus account to open your dashboard.

The external job feed can serve its last available snapshot. Shared feed caching uses the server-only `SUPABASE_SERVICE_ROLE_KEY`.
