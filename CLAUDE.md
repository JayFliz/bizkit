# Bizkit-LB — LoopBack 4 Demo

Rebuild of the Bizkit small business toolkit using LoopBack 4.

## Stack
- LoopBack 4 (REST API with auto-generated OpenAPI spec)
- In-memory datasource (persisted to data/db.json)
- TypeScript

## Dev Commands
- `npm run build` — compile TypeScript
- `npm start` — build + start server (http://127.0.0.1:3000)
- `npm run seed` — seed database with demo data
- API Explorer: http://127.0.0.1:3000/explorer/

## Architecture
- `src/models/` — 16 LoopBack entity models with decorators and relations
- `src/repositories/` — DefaultCrudRepository per model, with inclusion resolvers
- `src/controllers/` — REST controllers with full CRUD (auto-discovered)
- `src/datasources/` — Memory datasource (file-backed)
- `src/seed.ts` — Database seeder matching original bizkit data

## Modules (same as original bizkit)
- **CRM** — users, companies, contacts, opportunities, activities
- **Marketing** — email templates, campaigns, contact lists
- **Invoicing** — invoices, line items, payments
- **Support** — tickets, comments, activity log

## Key LoopBack Concepts Demonstrated
- `@model` / `@property` decorators for schema definition
- `@belongsTo` / `@hasMany` / `@hasOne` for relations
- `DefaultCrudRepository` with inclusion resolvers
- Filter queries with `include`, `where`, `limit`, `order`
- Auto-generated OpenAPI 3.0 spec at `/openapi.json`
- Swagger UI explorer at `/explorer`
