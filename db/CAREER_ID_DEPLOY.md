# Deploy public Career ID

1. Connect the production Postgres database using the server-only `DATABASE_URL`. Use the connection for the existing Syllabus database.
2. Run `npm run db:setup -- --career-id` against the target database before deploying. It applies only the Career ID migration in a transaction. Use the full `npm run db:setup` for a fresh Syllabus installation.
3. Vercel supplies the production domain automatically when system variables are exposed. Set `NEXT_PUBLIC_SITE_URL` explicitly when a different domain is canonical.
4. Open `/career-id` with a test account, publish a profile, and open `/in/username` in a signed-out window. Download the SVG card and scan its QR code. Unpublish and check that the card URL returns 404.

A published handle is reserved to its owner, including when it is temporarily unpublished. For legacy rows with no recorded owner, verify account ownership before assigning `owner_id`.
