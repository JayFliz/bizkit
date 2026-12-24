# Bizkit LoopBack API

REST API backend for the Bizkit small business toolkit, built with [LoopBack 4](https://loopback.io/).

This is the headless data layer — it exposes a full CRUD REST API with auto-generated OpenAPI documentation. The [Bizkit frontend](../bizkit/) is a Next.js app that consumes this API.

## Quick Start

```sh
npm install
npm run build
npm run seed    # populate with demo data
npm start       # http://127.0.0.1:3000
```

## API Documentation

Once running, the API is documented at three endpoints:

| URL | Description |
|-----|-------------|
| [/docs.html](http://127.0.0.1:3000/docs.html) | Scalar API Reference (recommended) |
| [/explorer](http://127.0.0.1:3000/explorer/) | Swagger UI Explorer |
| [/openapi.json](http://127.0.0.1:3000/openapi.json) | Raw OpenAPI 3.0 spec |

## Modules

The API covers four business modules with 16 entity models and 41 REST endpoints:

### CRM
- **Users** `/users` — staff accounts (admin, staff roles)
- **Companies** `/companies` — business accounts with sector, city, website
- **Contacts** `/contacts` — people linked to companies
- **Opportunities** `/opportunities` — sales pipeline (identified → qualified → proposal → negotiation → won/lost)
- **Activities** `/activities` — interaction log (email, call, meeting, note)

### Marketing
- **Email Templates** `/email-templates` — block-based email content (heading, text, button, image, divider)
- **Contact Lists** `/contact-lists` — named groups of contacts for campaigns
- **Contact List Members** `/contact-list-members` — join table linking contacts to lists
- **Campaigns** `/campaigns` — email campaigns (draft → sending → sent)
- **Campaign Stats** `/campaign-stats` — delivery metrics (sent, delivered, opened, clicked, bounced)

### Invoicing
- **Invoices** `/invoices` — with reference, status (draft → issued → partially_paid → paid / cancelled), due date
- **Line Items** `/invoice-line-items` — description, quantity, unit price
- **Payments** `/payments` — amount, method, reference

### Support
- **Tickets** `/tickets` — support tickets (open → in_progress → closed)
- **Comments** `/ticket-comments` — threaded discussion on tickets
- **Activity Log** `/ticket-activities` — audit trail (created, status_change, assigned, comment_added)

### Dashboard
- **Stats** `GET /dashboard/stats` — aggregate endpoint returning contact/company counts, pipeline value, open tickets, outstanding invoices, and draft campaign count

## Architecture

```
src/
├── application.ts          # BootMixin + RepositoryMixin + RestApplication
├── sequence.ts             # Request handling sequence
├── index.ts                # Server entry point
├── seed.ts                 # Database seeder with demo data
├── models/                 # 16 entity models with @model/@property decorators
│   ├── company.model.ts    #   @hasMany contacts, opportunities
│   ├── contact.model.ts    #   @belongsTo company, @hasMany activities
│   ├── invoice.model.ts    #   @hasMany lineItems, payments
│   └── ...
├── repositories/           # DefaultCrudRepository per model
│   └── ...                 #   with inclusion resolvers for relations
├── controllers/            # REST controllers with full CRUD
│   ├── dashboard.controller.ts  # Custom aggregate endpoint
│   └── ...
└── datasources/
    └── memory.datasource.ts  # In-memory DB persisted to data/db.json
```

### Key LoopBack Concepts Used

- **`@model` / `@property`** decorators for schema definition with validation
- **`@belongsTo` / `@hasMany` / `@hasOne`** for entity relations
- **`DefaultCrudRepository`** with inclusion resolvers for eager loading
- **Filter queries** — `?filter={"include":["contacts"],"where":{"status":"open"},"limit":5,"order":["createdAt DESC"]}`
- **Auto-generated OpenAPI 3.0** spec from decorated models and controllers
- **In-memory datasource** with file persistence (`data/db.json`) — no database server needed

### Querying Relations

LoopBack supports nested includes via the `filter` query parameter:

```sh
# Company with its contacts
GET /companies/1?filter={"include":["contacts"]}

# Invoice with line items and payments
GET /invoices/1?filter={"include":["lineItems","payments"]}

# Tickets with all relations
GET /tickets/1?filter={"include":["contact","company","assignee","creator","comments","activityLog"]}
```

## Data Persistence

The API uses LoopBack's memory connector backed by `data/db.json`. Data persists across restarts but resets on `npm run seed`. No external database is required.

## Dev Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript |
| `npm start` | Build + start server |
| `npm run seed` | Reset and seed demo data |
| `npm run rebuild` | Clean + full rebuild |
