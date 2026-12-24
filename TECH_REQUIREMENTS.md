# Tech Requirements

This document defines the technical standards, patterns, and conventions for this Next.js application. It serves as the foundation for the project's CLAUDE.md file.

---

## Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **State management:** React Context + hooks for local/shared state; server state via a data-fetching library (e.g. TanStack Query)
- **Testing:** Vitest + React Testing Library
- **Linting:** ESLint + Prettier

---

## Project Structure

```
src/
├── app/                    # Next.js App Router (routes, layouts, pages, loading/error boundaries)
│   ├── (auth)/             # Route groups for layout scoping
│   ├── api/                # API route handlers
│   │   └── [resource]/
│   │       └── route.ts    # GET, POST, PUT, DELETE exports
│   ├── layout.tsx
│   ├── page.tsx
│   └── global.css
├── components/
│   ├── ui/                 # Generic, reusable UI primitives (Button, Input, Modal, Card)
│   └── [feature]/          # Feature-scoped components (e.g. components/invoices/InvoiceTable.tsx)
├── hooks/                  # Shared custom hooks
├── services/               # Business logic and external API calls
├── lib/                    # Pure utility functions and shared helpers
├── types/                  # Shared TypeScript types and interfaces
├── constants/              # App-wide constants and configuration values
└── providers/              # React context providers
```

### Key conventions

- **One component per file.** File name matches the exported component in PascalCase.
- **Co-locate tests** next to the file they test: `Button.tsx` → `Button.test.tsx`.
- **Index files** are only used for barrel exports within `components/ui/`. Avoid deep barrel re-exports elsewhere — they obscure import paths and bloat bundles.
- **Route-specific components** that are only used by a single page live inside that route's folder, not in `components/`.

---

## Component Guidelines

### React component best practices

- Prefer **function components** with explicit return types.
- Props are defined as a `type` (not `interface`) directly above the component unless shared across files.
- Destructure props in the function signature.
- Keep components **small and focused** — if a component handles rendering, data fetching, and business logic, split it.
- Avoid prop drilling beyond two levels. Introduce a context provider or restructure the component tree.

### Next.js component model

- Default to **Server Components**. Only add `'use client'` when the component needs interactivity, browser APIs, or hooks like `useState`/`useEffect`.
- Push `'use client'` boundaries **as low as possible** in the tree — wrap the interactive leaf, not the whole page.
- Use `loading.tsx` and `error.tsx` for route-level boundaries rather than manual `Suspense`/`ErrorBoundary` wrappers in pages.
- Use Next.js `<Image>`, `<Link>`, and metadata exports — don't roll your own equivalents.

### Component file structure

```tsx
// 1. Imports (external, then internal, then types)
// 2. Types
// 3. Component
// 4. Sub-components (if small and tightly coupled — otherwise separate file)
```

---

## API Layer

### Route handlers (`app/api/`)

- Each route handler file exports named functions for the HTTP methods it supports (`GET`, `POST`, `PUT`, `DELETE`).
- Route handlers are **thin** — they validate the request, delegate to a service function, and return a response. No business logic lives here.
- Use `NextRequest`/`NextResponse` types.
- Validate request bodies with Zod schemas. Return structured error responses on validation failure.

```
Request → Route Handler (validate + parse) → Service (business logic) → Response
```

### Service layer (`services/`)

- Services contain **all business logic and external API calls**.
- Each service is a plain module of exported functions — not a class unless state is genuinely needed.
- Services are framework-agnostic: they receive typed inputs and return typed outputs. They don't import from `next/server` or touch request/response objects.
- Name services by domain: `services/invoices.ts`, `services/auth.ts`, `services/notifications.ts`.
- A service function does one thing (SRP). Compose service functions to build complex operations rather than growing monolith functions.

### Client-side data fetching

- Wrap service calls in **custom hooks** (`hooks/use-invoices.ts`) that manage loading, error, and cache state.
- Server state (fetched data) is managed by TanStack Query or equivalent — not `useState` + `useEffect`.
- Keep fetch logic out of components. Components call hooks; hooks call services.

---

## Hooks

- Custom hooks live in `hooks/` and are prefixed with `use`.
- A hook does **one thing**: manages a piece of state, encapsulates a side effect, or wraps a service call. Don't build god-hooks.
- Extract repeated `useState`/`useEffect` patterns into hooks even if used in only two places — the abstraction pays for itself in readability.
- Hooks that are specific to a single feature may live in the feature's component folder rather than `hooks/`.

---

## SOLID Principles

### Single Responsibility Principle (SRP)

Every module, component, hook, and function has one reason to change.

- A component renders UI. It doesn't fetch data or run business logic.
- A service function performs one operation. It doesn't format responses or validate requests.
- A hook manages one concern. It doesn't combine unrelated state.
- A utility function transforms data. It doesn't produce side effects.

### Open/Closed Principle

- Design components to be **extended via composition** (children, render props, slots) rather than modified with boolean flags that fork internal behaviour.
- Prefer adding a new component variant alongside the existing one over adding an `if` branch to an existing component.

### Liskov Substitution Principle

- Shared component interfaces (e.g. all form inputs accept `value` + `onChange`) must be consistent. A `Select` should be swappable with a `TextInput` where the interface allows it.
- Use discriminated unions rather than optional props to model distinct states.

### Interface Segregation Principle

- Don't pass entire objects as props when the component only needs two fields. Pass the specific fields.
- Keep prop types narrow. If a component accepts `user: User` but only reads `user.name`, accept `userName: string` instead.

### Dependency Inversion Principle

- Components depend on **abstractions (hooks, service interfaces)**, not concrete implementations.
- Services depend on **injected or imported API clients**, not hard-coded fetch calls with baked-in URLs. Base URLs and config come from environment variables accessed through a config module.

---

## Function Reuse

- Extract shared logic into `lib/` utilities. If the same transformation appears in two places, it belongs in a named, tested function.
- Prefer **pure functions** — same input, same output, no side effects. These are trivial to test and safe to reuse.
- Name functions by what they return or do, not by where they're used: `formatCurrency()` not `formatInvoiceAmount()` (unless the formatting is genuinely invoice-specific).
- Don't abstract prematurely. Wait until a pattern appears at least twice before extracting. Three similar lines are better than a premature abstraction that doesn't quite fit any of them.

---

## TypeScript Conventions

- **Strict mode** enabled. No `any` — use `unknown` and narrow.
- Use `type` for object shapes and unions. Use `interface` only when declaration merging is needed (rare).
- Export types from `types/` when shared across multiple modules. Co-locate types with their module when used in one place.
- Prefer **discriminated unions** over optional fields for modelling distinct states.
- API response types are defined once and shared between route handlers and client code.

---

## Error Handling

- API route handlers return consistent error shapes: `{ error: string, details?: unknown }`.
- Client-side errors are caught in hooks and surfaced to components via return values — not thrown to be caught by random `try/catch` blocks up the tree.
- Use `error.tsx` boundaries for unexpected failures. Use explicit error states in components for expected failures (form validation, empty results).

---

## Testing

- **Unit tests** for utility functions and services (pure logic).
- **Component tests** for interactive components using React Testing Library. Test behaviour, not implementation — query by role and text, not by class name or test ID.
- **Integration tests** for API route handlers — call the handler function directly with mock requests.
- Tests live next to the code they test. No separate `__tests__/` directory tree mirroring the source.
- Each test file tests one module. Each test case tests one behaviour.

---

## Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Component files | PascalCase | `InvoiceTable.tsx` |
| Hook files | camelCase with `use` prefix | `useInvoices.ts` |
| Service files | camelCase | `invoices.ts` |
| Utility files | camelCase | `formatCurrency.ts` |
| Type files | camelCase | `invoice.ts` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Route folders | kebab-case | `app/user-settings/` |
| CSS classes | Tailwind utilities (no custom class names unless extracting a component) | — |

---

## Environment & Config

- All environment variables accessed through `lib/config.ts` — never read `process.env` directly in components or services.
- Prefix client-exposed variables with `NEXT_PUBLIC_`.
- Keep `.env.example` up to date with every variable the app needs (values omitted, descriptions as comments).
