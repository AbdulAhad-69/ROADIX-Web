# ROADIX Web — Workspace Instructions

ROADIX Web is an independent Next.js full-stack web application for roadside assistance and mechanic dispatch in Bangladesh. Never edit, import from, or couple to `ROADIX-Mobile` (`C:\Users\aahad\ROADIX-Mobile`).

## Locked Stack & Visual Rules

- **Stack:** Next.js (App Router on Node.js) + strict TypeScript + Tailwind CSS v4 + shadcn/ui (Radix primitives on demand) + `lucide-react` + NeonDB (PostgreSQL) via Drizzle ORM (`@neondatabase/serverless` WebSocket `Pool`) + Better Auth + Zod + Leaflet/OpenStreetMap + Cloudinary (server-signed uploads).
- **Theme:** Light Theme throughout, strictly following the **60-30-10 rule**:
  - **60%** White & light neutral canvas (`#FFFFFF` / `#F8FAFC`)
  - **30%** Dark Blue (`#0B192C` / `#0F2447` / `#163361`) for typography, navigation, and structural hierarchy
  - **10%** ROADIX Red (`#DC2626` / `#B91C1C`) reserved for Emergency SOS actions, urgent alerts, and brand accents
- **Access Model:** Authenticated users only (no guest SOS mode).
- **Environment:** All tooling reads `.env` (gitignored). Never expose server secrets in `NEXT_PUBLIC_*`, logs, or Git.
- **Read-Only Sources:** Keep `00_PROJECT_DISCOVERY/source_materials/` unmodified.

## Workflow Discipline

- Build strictly **one step and one page at a time**, waiting for user confirmation before each major step.
- Keep `src/server/` strictly server-only (never imported by client components).
- Verify every step with `npm.cmd run test`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, and browser QA for UI pages.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
