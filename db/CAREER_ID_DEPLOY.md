# Deploy public Career ID

**Before migration** confirm a restore point and review existing directory consent. The [migration](career-id.sql) defaults `is_published` to true on existing directory rows when adding the column. Resolve any records with unclear publication consent before exposing the route.

1. Connect the production Postgres database using the server-only `DATABASE_URL`. Use the connection for the existing Syllabus database.
2. Run `npm run db:setup -- --career-id` against the target database before deploying. It applies only the Career ID migration in a transaction. Use the full `npm run db:setup` for a fresh Syllabus installation.
3. Vercel supplies the production domain automatically when system variables are exposed. Set `NEXT_PUBLIC_SITE_URL` explicitly when a different domain is canonical.
4. Open `/career-id` with a test account, publish a profile, and open `/in/username` in a signed-out window. Download the SVG card and scan its QR code. Unpublish and check that the card URL returns 404.

A published handle is reserved to its owner, including when it is temporarily unpublished. For legacy rows with no recorded owner, verify account ownership before assigning `owner_id`.

## Verify the migration

Run this read-only check on the target database. The count printed by the setup script includes unpublished records.

```sql
SELECT count(*) AS total,
       count(*) FILTER (WHERE is_published) AS published,
       count(*) FILTER (WHERE owner_id IS NULL) AS legacy
FROM student_career_directory;
```

## Route contract

| Request | Access and result |
| --- | --- |
| `POST /api/career-id/publish` | Session required. Send the builder payload with explicit `publicPublished: true`. The session determines ownership. |
| `DELETE /api/career-id/publish?username=<handle>` | Owner only. Withdraws publication and retains the handle. |
| `GET /api/career-id/directory` | Public. Optional filters are `q`, `availability`, `year` and `skill`. Returns count and profiles. |
| `GET /api/career-id/<handle>` | Returns a public profile or 404. |
| `GET /api/career-id/<handle>/card?download=1` | Returns a downloadable SVG or 404. Omit the query to display it inline. |

The [URL helper](../src/lib/server/careerIdUrl.ts) uses the development origin when provided, then the configured public site, Vercel production domain and finally the application default. A phone cannot reach a developer's loopback address. For scan testing use an accessible HTTPS origin and confirm the encoded destination before distributing cards.

Unpublishing prevents future retrieval. Previously downloaded files remain on recipients' devices. Complete the [two-account checks](../PLAN.md) before launch.
