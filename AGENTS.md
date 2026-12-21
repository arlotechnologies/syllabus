<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Syllabus engineering conventions

Read [the setup guide](README.md) and [stack map](STACK.md). Work from the repository root. Keep the independent resume builder isolated unless the task targets it.

## Implementation

- Check branch, status and existing changes before editing. Use npm with the root lockfile.
- Preserve role dashboards, public URLs and existing authentication flows. Shared job-feed changes need checks in both the public board and student dashboard.
- Enforce permissions in server routes. Derive the account from the session. Test anonymous, owner and other-account access when touching profile data.
- Keep the public Career ID view, API, directory and QR card in sync. Honor opt-in and withdrawal on every surface. Preserve the QR library license.
- For database changes, review [the setup script](scripts/db-setup.mjs), schema and migration order. Document any required operator steps and test repeated application against an isolated database. Confirm the target before changing live data.
- Keep secrets in private environment configuration. Add names and safe placeholders to [.env.example](.env.example). Never commit generated screenshots, local accounts or database exports.

## Verification and delivery

Run `npx tsc --noEmit`, targeted ESLint and `npm run build`. Check affected workflows in [PLAN.md](PLAN.md). Document unresolved failures and unavailable live services. Review `git diff --cached --check` and staged paths before committing. For requested pushes, confirm the remote branch and commit. Avoid rewriting shared history.
