# ROADIX Web — Architecture Overview

## Stack

- **Framework & Runtime:** Next.js 16 (App Router on Node.js) + strict TypeScript
- **UI, Typography & Theme:** Tailwind CSS v4 + shadcn/ui (Radix primitives on demand) + `lucide-react` + `motion` + `lenis`, self-hosted `Plus Jakarta Sans Variable` / `DM Sans Variable` / `IBM Plex Mono`, concentric border-radius tokens, and the **60-30-10 Light Theme** (60% White/Light Canvas, 30% Dark Blue `#0F2447`, 10% ROADIX Red `#DC2626`)
- **Database:** NeonDB (PostgreSQL) via Drizzle ORM (`@neondatabase/serverless` WebSocket `Pool`) + versioned SQL migrations
- **Validation:** Zod (`src/shared/validators/`)
- **Auth:** Better Auth (Email/Password + optional Google OAuth, authenticated access only — no guest SOS mode)
- **Maps & Media:** Leaflet / OpenStreetMap + Cloudinary (server-signed uploads)

## Layer Separation

- `src/app/` — Pages, layouts, and thin REST Route Handlers (`src/app/api/v1/*`)
- `src/server/` — Server-only DB pool, schema, services, auth guards, HTTP error helpers, and Cloudinary signing
- `src/shared/` — Isomorphic constants, types, and Zod validators
- `src/components/` — Reusable brand lockup (`brand/`), shadcn/ui primitives (`ui/`), media upload (`media/`), layout shells (`layout/`), and selective motion (`motion/`)
- `src/features/` — Feature-scoped client UI modules (`home/`, `auth/`, `sos/`, `requests/`)
- `src/config/` — Zod-validated `.env` configuration

See [DECISIONS.md](./DECISIONS.md) for typography, concentric radius, depth, motion, and SRS alignment rationale.
