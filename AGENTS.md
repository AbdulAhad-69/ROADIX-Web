# ROADIX Web — Workspace Instructions

ROADIX Web is an independent full-stack web application for Bangladesh roadside assistance and mechanic dispatch. Do not edit, import from, or couple to `ROADIX-Mobile` (`C:\Users\aahad\ROADIX-Mobile`). Keep repositories, environments, databases, credentials, and releases strictly separate.

## Technology Stack

- **Framework & Runtime:** Next.js (App Router) on Node.js
- **Language:** TypeScript (strict mode; avoid `any`)
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **Database:** NeonDB (PostgreSQL) via Drizzle ORM + versioned SQL migrations
- **Validation:** Zod (shared schemas in `src/shared/validators/`)
- **Authentication:** Better Auth (Drizzle PostgreSQL adapter)
- **File & Image Storage:** Cloudinary (server-signed uploads; added when upload features are built)

## Architecture Boundaries

- `src/app/` — Next.js pages, layouts, and thin API route handlers (`src/app/api/v1/...`).
- `src/server/` — Server-only database access, business logic services, auth guards, and Cloudinary helpers. Never import `src/server/` into client components.
- `src/shared/` — Isomorphic domain types, Zod validators, constants, and pure formatters.
- `src/components/` — Reusable, domain-agnostic UI primitives and layout shells.
- `src/features/` — Feature-scoped client UI modules.
- `00_PROJECT_DISCOVERY/source_materials/` — Read-only original reference documents. Never edit or delete them.

## Engineering & Security Standards

- Build one small step and one page at a time; confirm major architectural/schema decisions before implementing.
- Keep all secrets (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `CLOUDINARY_API_SECRET`) strictly server-side in `.env.local` and never commit them to Git, logs, screenshots, or `NEXT_PUBLIC_*` variables.
- Enforce authorization, role checks, state-transition invariants (such as quote approval before servicing), and input validation on the server.
- Treat NID / identity documents as sensitive private assets; do not implement NID uploads without explicit privacy and retention approval.
- Verify every completed step with type-checking, linting, tests, and real browser checks when UI changes. Keep `docs/PROGRESS.md` and `docs/DECISIONS.md` current.
