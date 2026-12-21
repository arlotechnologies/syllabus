# Syllabus India

**Campus placements, professional profiles and startup discovery in one Next.js application.**

[Quick start](#quick-start) · [Product tour](#product-tour) · [Infrastructure](INFRASTRUCTURE.md) · [Stack](STACK.md) · [Release plan](PLAN.md) · [Deployment](db/DEPLOY_SETUP.md)

## Quick start

Use the repository root with Node.js 22 and npm. The feature branch contains the integrated application.

```sh
git clone --branch feature/startup-map-directory https://github.com/arlotechnologies/syllabus.git
cd syllabus
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Public pages can be explored without production credentials. For authenticated workflows, create a private `.env.local` using the names in [.env.example](.env.example). Supply real development settings only for the services you need. Leave unavailable credentials unset. Placeholder strings can trigger a real connection attempt.

**A clone brings down code and migrations.** Accounts, published profiles, local drafts, mail configuration and provider secrets live outside Git. To use existing data, connect the intended environment through your secret manager. Use a separate Neon branch for development.

## Product tour

| Start here | What to try | Where to change it |
| --- | --- | --- |
| [/career-id](http://localhost:3000/career-id) | Publish a student profile, open its public link and download the QR card | [Builder](src/components/career-id) · [Server](src/lib/server/careerIdStore.ts) |
| [/students](http://localhost:3000/students) | Discover published profiles and follow a handle to `/in/<username>` | [Profile view](src/app/u/%5Busername%5D/page.tsx) |
| [/jobs](http://localhost:3000/jobs) | Compare the public feed with job discovery in the student dashboard | [Job engine](src/lib/jobEngine) |
| [/startup-map](http://localhost:3000/startup-map) | Explore companies, openings and the ecosystem. Review submissions as an admin | [Map routes](src/app/startup-map) · [API](src/app/api/startup-map) |
| [/ai](http://localhost:3000/ai) | Choose **Try now**, sign in and send a message | [Workspace and providers](src/features/syllabus-ai) |
| [/dashboard](http://localhost:3000/dashboard) | Follow the signed-in account into its role workspace | [Dashboards](src/app/dashboard) |

## Connect a database

Check the target project, branch and database before running either command. The setup script reads the shell environment first, then `.env.local`, then `.env`.

| Situation | Command |
| --- | --- |
| Fresh development database with all modules | `npm run db:setup` |
| Existing Syllabus database needing only Career ID | `npm run db:setup -- --career-id` |

See the [Career ID runbook](db/CAREER_ID_DEPLOY.md) for ownership, QR destinations and privacy checks. Inspect [service health](http://localhost:3000/api/health) and test the workflow itself before releasing.

## Verify a change

```sh
npx tsc --noEmit
npm run lint
npm run build
npm start
```

Stop the development server before starting production on the same port. Run the [release checks](PLAN.md) against the built app with test accounts. A successful compilation alone cannot verify database, mail or AI credentials.

## Working from GitHub

Start from the branch containing the work you need. Fetch and fast-forward before editing. Create a topic branch, review the staged diff, push each commit and check the remote commit SHA. Open a pull request against the intended integration branch. Confirm the deployment branch separately in Vercel.

- [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) explain repository conventions for coding assistants.
- [PRD.md](PRD.md) preserves the original product brief. [PLAN.md](PLAN.md) tracks release gates.
- [Startup Map blueprint](reports/Syllabus%20Startup%20Map%20implementation%20blueprint.md) records research and design intent.
- [ai-resume-builder](ai-resume-builder) has its own package and lockfile. Run root commands from this directory's parent.
