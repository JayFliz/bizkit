@apps/web/AGENTS.md
@TECH_REQUIREMENTS.md

# Bizkit - Small Business Toolkit

One repo, two apps, each with its own `package.json` and lockfile:
- `apps/web` — Next.js front end (port 3000). `src/` paths below are inside it.
- `apps/api` — LoopBack 4 API holding all business data (port 3001). See `apps/api/CLAUDE.md`.

## Stack
- Next.js 16 (App Router, server components, server actions)
- LoopBack 4 REST API (`apps/api`) for all business data, via `src/services/`
- Drizzle ORM + better-sqlite3 (data/bizkit.db) for login credentials only
- Tailwind CSS 4
- iron-session for auth
- TypeScript

## Dev Commands
Run from the repo root:
- `npm run setup` — install both apps
- `npm run seed` — reset and seed both databases (deletes existing data)
- `npm run dev` — start the API and the web app together
- `npm run build` / `npm test` / `npm run lint`

## Auth
- Login: admin@bizkit.app / password (also sarah@bizkit.app, mike@bizkit.app)
- iron-session cookie: "bizkit-session-v2" (`src/constants/session.ts`)
- Passwords are checked against SQLite; `session.userId` is the API's user id, matched on email. The two sets of ids differ.

## Architecture
- `src/app/` — Next.js App Router pages
- `src/actions/` — server actions (auth, crm, invoices, support, marketing)
- `src/services/` — business data by domain (crm, invoicing, marketing, support, users) and email sending
- `src/types/` — shared domain types
- `src/lib/config.ts` — the only place `process.env` is read; keep `.env.example` in step
- `src/lib/apiClient.ts` — generic LoopBack HTTP client; `get*ById` returns `undefined` for a missing record and throws on other failures
- `src/db/schema.ts` — Drizzle schema (only `users` is still read by the app)
- `src/db/seed.ts` — database seeder
- `src/components/` — UI components organized by module
- `src/lib/auth.ts` — session config
- `infra/` — OpenTofu EC2 deployment (adapted from helpdesk project)

## Modules
- **CRM** (/crm) — contacts, companies, pipeline kanban, activities
- **Marketing** (/marketing) — email templates, campaigns, contact lists
- **Invoicing** (/invoices) — invoice CRUD with state machine, payments
- **Support** (/support) — tickets, comments, activity log

## Linked records
The API does not enforce links between records; check them with `requireCrmRecords` before saving.

## Drizzle Sync Queries
This version of drizzle-orm wraps relational queries in `SQLiteSyncRelationalQuery`.
Always call `.sync()` on `db.query.*.findFirst()` and `db.query.*.findMany()` results.
Only `src/actions/auth.ts` still queries Drizzle; use `src/services/` for everything else.
