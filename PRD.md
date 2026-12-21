# PRD: Syllabus Web (ai-application)

> Historical product brief. For current setup use [README](README.md). For release criteria see [PLAN](PLAN.md).

## 1. Summary
Replace the placeholder content of the purchased "AI Application" Next.js template with the content of the **Syllabus** campus placement platform (the existing Talent Bridge AI app), without changing the template's theme, layout, cards or sections. Add working login/signup and role dashboards.

## 2. Background
- `ai-application`: Next.js 16 / React 19 / Tailwind 4 marketing template (about 45 routes). All text is hard-coded in components or in `src/data/*.md|ts|json`. It is already cleaned of NextSaaS branding and vendor embeds. It currently describes an AI image-processing product.
- Syllabus (root Vite app + Spring Boot backend on `:8080`): campus placement platform with five roles (student, recruiter, HR manager, placement officer, admin), JWT auth, ATS scoring, skill-gap roadmaps, mock interviews, proctored HR interviews, recruiter pipeline, drive management, accreditation reports, offer verification.
- The template has no dashboard and its login/signup pages are static.

## 3. Goals
1. Every public page reads as Syllabus: copy, FAQs, pricing, team, blog, case studies, legal text, SEO metadata.
2. Theme, layout, cards, sections, animations and component structure are unchanged. Only text, data and images change.
3. Login and signup work against the Syllabus backend, with the same demo accounts.
4. Five role dashboards exist, styled with the template's design tokens.

## 4. Non-goals
- Rebuilding the Syllabus app's 60+ feature pages (career hub, resume builder and so on) inside the template.
- Changing the backend API.
- New visual design, new component library or a theme change.

## 5. Users and roles
| Role | Demo login (password `Password@123`) | Dashboard focus |
| --- | --- | --- |
| Student | `student@college.edu` | ATS score, applications, interviews, skill gaps, courses |
| Recruiter | `recruiter@techvision.io` | Listings, candidate pipeline, interview schedule |
| HR manager | `hr@tcs.com` | Proctored interviews, offer approvals, integrity flags |
| Placement officer | `po@college.edu` | Drives, student verification, department stats, reports |
| Admin | `admin@talentbridge.ai` | Users, roles, audit logs, system analytics |

## 6. Scope

### 6.1 Content mapping (template to Syllabus)
| Template area | Syllabus content |
| --- | --- |
| Home: Hero, WhatWeDo, Features, HowItsWork | Positioning, ATS score, AI mock interviews, resume to offer in 3 steps |
| Home: Services (8 cards from `data/services`) | 8 modules: ATS resume scoring, skill-gap roadmaps, AI mock interviewer, recruiter pipeline, campus drive management, placement analytics, offer shield and verification, career hub and courses (plus admin and compliance console as the 9th) |
| Home: CaseStudy, Testimonial, FAQ | Campus drive outcomes, student/recruiter/college quotes, Syllabus FAQs |
| Pricing | Student (free), Campus Placement Cell, Enterprise Recruiter, with monthly/annual toggle |
| About, Manifesto, Why choose us, Process | Mission, values, milestones (2024 to beyond), 4-step process |
| Features, Analytics, Integration, Security | Neural ATS, parser, skill-gap radar, Kanban, accreditation reports, LMS/ERP/ATS integrations, security and compliance |
| Blog, Whitepaper, Glossary, Tutorial, Documentation | Placement and career topics, product guides, glossary of placement terms |
| Team, Career, Customer, Press, Changelog | Syllabus team, open roles, partner colleges and recruiters, release notes |
| Legal (terms, privacy, GDPR, refund, affiliate, legal notice) | Syllabus-specific text (needs legal review) |
| Navbar, footer, mobile menu, metadata | Syllabus links, name, description |

### 6.2 Auth
- `/login`, `/signup`: same layout, new copy. Role selector. Email/password posts to `POST {API}/auth/login` and `/auth/register`. Token stored client-side, redirect to the role's dashboard.
- Guarded dashboard routes. Logout. Optional Google/GitHub buttons only if wired.

### 6.3 Dashboards (`/dashboard/[role]`)
- Shared shell: sidebar, top bar, stat cards, charts, tables, in the template's colours and card style.
- Per role, a starter view with 4 stat cards, 1 to 2 charts and 1 table fed by backend endpoints (or mock data where no endpoint exists).
- Other Syllabus features link out to the existing Vite app until ported.

## 7. Requirements
**Functional**
- F1: No leftover placeholder or vendor text on any route (automated grep check).
- F2: Login succeeds for all five demo accounts and lands on the right dashboard; wrong credentials show an error.
- F3: Dashboards render with backend data, and with a clear empty/error state when the backend is offline.
- F4: Dark mode, animations and responsive behaviour keep working.

**Non-functional**
- `tsc --noEmit` and `next build` pass. No new UI library. Lighthouse and accessibility no worse than the template baseline.

## 8. Assets
Images, logos and avatars in the template are generic stock. Syllabus logos exist in Downloads (three "Syllabus ... Logo.png" files). New hero/product screenshots need to be supplied or captured from the running Syllabus app.

## 9. Milestones
1. Content pass: home, nav/footer, metadata, FAQ, pricing, about (first review point).
2. Data pass: services, case studies, blog, team, careers, glossary, whitepapers, legal.
3. Auth: login/signup wired to the backend.
4. Dashboards: shell plus five role views.
5. QA: build, route-by-route text check, auth and dashboard tests in the browser.

## 10. Risks
- Legal pages need review before real use.
- Template images will not match the new product text.
- Backend offline or CORS blocks browser calls; may need a proxy or config change.
- Roughly 45 routes and 150 markdown files make this a long edit; scope control matters.

## 11. Decisions made
| Topic | Decision |
| --- | --- |
| Dashboard depth | **Full port** of the Syllabus portals into this template (student, recruiter, HR, placement officer, admin). Replaces the "starter views" idea in 6.3 and the non-goal in section 4. |
| Data source | **Supabase** (auth plus tables). The Spring Boot backend is not used by this site. |
| Page scope | **Everything**: all routes and all markdown/JSON content. |
| Branding | **User will supply** name, domain, emails, phone, address. Use `Syllabus` and `example.com` until then. |

## 12. Open questions (blocking)
1. **Supabase project**: URL and anon key, or should I create a new project? Has `supabase_schema.sql` (users, students, jobs, applications, interviews, drives, proctored interviews and more) been run there? `supabase/schema.sql` only has profiles and courses.
2. **Auth model**: Supabase Auth users plus a `profiles.role` column? How are the five demo accounts created, and is email confirmation on?
3. **Row-level security**: should each role see only its own rows (recommended), with admin seeing all?
4. **Port source of truth**: the Vite pages mix live API calls and in-file mock data. For each page, keep the mock data, or read real tables?
5. **Proctored HR interviews** (camera, MediaPipe, tab and paste signals): port them, or leave out of this site?
6. **Brand details**: product name, domain, support/sales emails, phone, address, social links, legal entity name for the legal pages.
7. **Images and logos**: use the three Syllabus logos from Downloads? Who supplies hero and product screenshots?
8. **Pricing**: keep the Vite numbers (free / $399 / $799 per month) or use new ones?
9. **Legal text**: Syllabus privacy/terms/security pages in the Vite app are the source. Is that text approved, and which jurisdiction?
10. **Team, careers, customers, press, blog**: use real people and companies, or realistic placeholders?
11. **Order of work**: ship in the order of section 9, or do dashboards before the public content?

## 13. Scale note
Full port plus everything is several weeks of work done by hand: about 45 public routes, about 150 markdown files, and roughly 60 portal pages (around 9,000+ lines in the Vite app for dashboards alone). I recommend delivering in the milestone order of section 9 with a review after each.
