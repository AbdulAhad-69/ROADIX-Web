# ROADIX Web — Architecture Overview

## Core Principle

ROADIX Web uses a **unified Next.js (App Router) full-stack architecture on Node.js** with strict layer separation so UI code, HTTP routing, business logic, and database persistence stay decoupled and easy to maintain.

## Directory Responsibilities

- `src/app/` — File-based pages, layouts, and thin REST Route Handlers under `src/app/api/v1/`. Route handlers parse/validate input with Zod, check session/role authorization, call a service in `src/server/services/`, and return a consistent JSON envelope.
- `src/server/` — Server-only backend code:
  - `db/` — NeonDB connection, Drizzle schema (`schema/`), SQL migrations (`migrations/`), and idempotent seed script.
  - `services/` — Business rules and transaction-safe workflows (e.g., request lifecycle transitions, versioned quote approval gate, mechanic verification).
  - `auth/` — Better Auth configuration, session retrieval, and role guards.
  - `storage/` — Cloudinary server-side signed upload utilities (introduced only when upload features are built).
  - `http/` — Standard API responses and typed error classes (`AppError`).
- `src/shared/` — Isomorphic TypeScript types, Zod schemas, domain constants (service categories, vehicle classes, lifecycle states), and pure formatters shared across client and server.
- `src/components/` — Reusable, domain-agnostic UI primitives (`ui/`) and shared layout shells (`layout/`).
- `src/features/` — Feature-scoped client UI components and hooks. Never imports `src/server/`.
- `src/config/` — Zod-validated environment config (`env.ts`).
- `public/` — Static assets (`favicon.svg`, `images/`).

## Domain Invariants

1. **Role separation:** `motorist`, `mechanic`, and `admin` privileges are enforced server-side; users cannot self-promote to `admin` or verified `mechanic`.
2. **Verified dispatch eligibility:** Only verified mechanics can go online or accept service requests.
3. **Quote approval gate:** A request cannot enter `servicing` until the requesting motorist explicitly approves the currently active quote version. Revising a quote supersedes earlier versions and requires fresh approval.
4. **Auditability:** Sensitive administrative actions (mechanic approval/rejection, manual reassignment) write to an append-only audit log.
5. **Project isolation:** ROADIX Web shares no runtime code, credentials, or database with `ROADIX-Mobile`.
