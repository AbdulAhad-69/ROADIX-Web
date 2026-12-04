# Architectural & Product Decisions

## Confirmed Decisions

| Date | Decision | Choice | Rationale |
|---|---|---|---|
| 2026-12-15 | Clean reset | Replaced legacy Vite + React Router + Supabase prototype | Eliminated accumulated technical debt, conflicting docs, and Supabase auth workarounds |
| 2026-12-15 | Full-stack architecture | Unified Next.js App Router (Node.js) + isolated `src/server/` layer | Single TypeScript codebase, zero CORS boilerplate, shared Zod validators, extractable backend services if a standalone worker is ever needed |
| 2026-12-15 | Database & ORM | NeonDB (PostgreSQL) + Drizzle ORM + `drizzle-kit` SQL migrations | SQL-first relational control, native PostgreSQL constraints/PostGIS compatibility, lightweight serverless driver |
| 2026-12-15 | Styling | Tailwind CSS v4 + `lucide-react` | Mobile-first responsive styling with zero runtime CSS-in-JS overhead; preserves ROADIX semantic color tokens |
| 2026-12-15 | API style | Versioned REST JSON (`src/app/api/v1/...`) validated with Zod | Clear HTTP contracts, easy testing, reusable by future clients |
| 2026-12-15 | Authentication | Better Auth with Drizzle PostgreSQL adapter | Full ownership of auth tables in NeonDB, clean Email/Password + OAuth + custom role support |
| 2026-12-15 | Media storage | Cloudinary (server-signed uploads) | Added on demand when upload features are implemented; API secret remains server-only |
| 2026-12-15 | Workspace boundary | Strict separation from `ROADIX-Mobile` | Separate repo, database, env vars, and deployment lifecycle |

## Open Product Questions (To Confirm Before Relevant Pages)

- **MVP page scope:** Confirm whether Phase 5 builds all three role workspaces (Motorist, Mechanic, Admin) or starts with Motorist + Auth first.
- **Guest SOS:** Confirm whether motorists must sign in to submit an SOS request or if an unauthenticated guest flow with a tracking token is required.
- **Maps & geolocation:** Decide map provider (e.g., Mapbox vs. Leaflet/OpenStreetMap) before building interactive map pinning.
- **Payments:** Confirm whether MVP records cash/offline settlement only or integrates a Bangladesh sandbox gateway (SSLCommerz vs. bKash/Nagad).
- **Mechanic NID uploads:** Keep out of scope until retention, encryption, and reviewer access rules are approved.
