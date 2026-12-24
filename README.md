# Bizkit

Small business toolkit — CRM, marketing, invoicing, and support. Built with Next.js 16 (App Router) and backed by the [Bizkit LoopBack API](apps/api/).

## Quick Start

```sh
npm run setup   # install both apps
npm run seed    # create demo data and login users (replaces existing data)
npm run dev     # API on http://127.0.0.1:3001, site on http://localhost:3000
```

If port 3000 is busy, Next.js picks the next free port and prints it. Sign in with `admin@bizkit.app` / `password`.

The repo holds two apps, each with its own dependencies:

| Folder | What it is |
|---|---|
| `apps/web` | Next.js front end |
| `apps/api` | LoopBack 4 REST API, which holds all business data |

## How It Works

Bizkit is a Next.js App Router application where every page is a **server component**. Pages fetch data from the LoopBack REST API at build/request time using `fetch()`, and mutations go through **server actions** that call the API and revalidate Next.js caches.

```
┌─────────────────────────────────┐     ┌──────────────────────────────┐
│  Bizkit (Next.js 16)            │     │  LoopBack 4 API              │
│                                 │     │                              │
│  Browser ←→ Server Components   │────▶│  REST endpoints (41 routes)  │
│               │                 │     │  OpenAPI spec + Scalar docs  │
│          Server Actions         │────▶│  In-memory DB (data/db.json) │
│               │                 │     │                              │
│          iron-session (auth)    │     │  No auth layer — acts as     │
│          revalidatePath (cache) │     │  headless data store         │
└─────────────────────────────────┘     └──────────────────────────────┘
```

### Data Flow

1. **Reading data** — Server components call typed functions from `src/services/` which `fetch()` the LoopBack API. LoopBack's filter syntax handles includes, where clauses, ordering, and pagination. Example: `getCompanies({include: ["contacts"], order: ["name ASC"]})`.

2. **Writing data** — Client components submit forms to server actions (`src/actions/*.ts`). Actions call the API (POST/PATCH/DELETE), then `revalidatePath()` to refresh the page cache.

3. **Auth** — Passwords are checked on the Next.js side against a local SQLite database, and the session is held by `iron-session`. The signed-in user is matched to an API user by email, so each login needs a user in both places. The LoopBack API has no auth — it acts as a trusted internal service.

## Modules

### CRM (`/crm/`)
- **Contacts** — list with search, detail with activity timeline, create
- **Companies** — list with contact counts, detail with contacts + opportunities + activities
- **Pipeline** — Kanban board with drag-and-drop stage transitions (identified → qualified → proposal → negotiation → won/lost)

### Invoicing (`/invoices/`)
- **Invoice list** — filter by status (draft, issued, paid, cancelled), computed totals from line items
- **Invoice detail** — line items, payment history, status transitions (draft → issued → paid), record payments
- **Create invoice** — company/contact selection, dynamic line item rows

### Support (`/support/`)
- **Ticket list** — filter by status (open, in_progress, closed)
- **Ticket detail** — description, comments thread, activity audit log, status changes, assignment
- **New ticket** — company/contact selection, auto-numbered (TK-001, TK-002, ...)

### Marketing (`/marketing/`)
- **Campaigns** — list with template/list/status, detail with delivery stats
- **Email Templates** — block-based editor (heading, text, button, image, divider)
- **Contact Lists** — manage members, add/remove contacts

## Project Structure

```
apps/web/src/
├── app/
│   ├── page.tsx                    # Dashboard — stats from /dashboard/stats API
│   ├── layout.tsx                  # Root layout with sidebar + auth check
│   ├── login/page.tsx              # Login form
│   ├── crm/
│   │   ├── contacts/               # List + [id] detail
│   │   ├── companies/              # List + [id] detail
│   │   └── pipeline/               # Kanban board
│   ├── invoices/                   # List + [id] detail + create
│   ├── support/tickets/            # List + [id] detail + new
│   └── marketing/
│       ├── campaigns/              # List + [id] detail
│       ├── templates/              # List + [id] editor
│       └── lists/                  # List + [id] members
├── actions/
│   ├── auth.ts                     # login/logout (iron-session, local)
│   ├── crm.ts                      # contacts, companies, opportunities, activities
│   ├── invoices.ts                 # invoices, line items, payments
│   ├── support.ts                  # tickets, comments, activity log
│   └── marketing.ts                # templates, campaigns, lists, send
├── services/                       # Typed calls per domain, email sending
├── types/                          # Shared domain types
├── lib/
│   ├── apiClient.ts                # LoopBack HTTP client (fetch wrapper)
│   ├── config.ts                   # Environment variables
│   ├── auth.ts                     # iron-session config
│   └── utils.ts                    # formatCurrency, formatDate, generateRef
└── components/
    ├── layout/                     # Sidebar, page header, logout button
    └── ui/                         # Badge, stat card, shared components
```

## API Client

All LoopBack API calls go through `src/services/`, which exports typed async functions for every entity:

```typescript
// Fetch with LoopBack filter syntax
const companies = await getCompanies({
  include: ["contacts"],
  where: { sector: "Technology" },
  order: ["name ASC"],
  limit: 10,
});

// Create
const invoice = await createInvoice({ reference: "INV-001", status: "draft" });

// Update
await updateTicket(id, { status: "closed" });
```

The API base URL defaults to `http://127.0.0.1:3001` and can be overridden with the `LOOPBACK_API_URL` environment variable. See `apps/web/.env.example` for all settings.

## Stack

- **Next.js 16** with App Router, server components, server actions
- **TypeScript** throughout
- **Tailwind CSS** for styling
- **iron-session** for auth (encrypted cookies)
- **Resend** for campaign email delivery (optional, needs `RESEND_API_KEY`)
- **LoopBack 4 API** as the data layer (see `apps/api/`)
