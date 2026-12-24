@AGENTS.md
@TECH_REQUIREMENTS.md

# Bizkit - Small Business Toolkit

## Stack
- Next.js 16 (App Router, server components, server actions)
- LoopBack 4 REST API (`../loopback`) for all business data, via `src/services/`
- Drizzle ORM + better-sqlite3 (data/bizkit.db) for login credentials only
- Tailwind CSS 4
- iron-session for auth
- TypeScript

## Dev Commands
- `cd ../loopback && npm start` — start the API on port 3000 (required)
- `npm run dev -- -p 3001` — start dev server; set `LOOPBACK_API_URL` if the API is not on port 3000
- `npm run build` — production build
- `npm test` — unit tests (Vitest)
- The API does not enforce links between records; check them with `requireCrmRecords` before saving
- `npm run db:seed` — reset and seed the local SQLite database (login users)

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

## Drizzle Sync Queries
This version of drizzle-orm wraps relational queries in `SQLiteSyncRelationalQuery`.
Always call `.sync()` on `db.query.*.findFirst()` and `db.query.*.findMany()` results.
Only `src/actions/auth.ts` still queries Drizzle; use `src/services/` for everything else.
