# ROADIX Web

A responsive web workstream for ROADIX, a Dhaka-focused roadside assistance platform concept. This workspace is initialized for incremental development; it does not yet implement customer, mechanic, or operations workflows.

## Start here

1. Read 00_PROJECT_DISCOVERY/DISCOVERY_REPORT.md.
2. Read the product, architecture, design, and technology decisions in 01_DOCUMENTATION.
3. Follow 06_ANTIGRAVITY/ANTIGRAVITY_STARTUP_GUIDE.md.
4. In Antigravity, open this folder: C:\Users\aahad\ROADIX-Web.

The web project is independent from C:\Users\aahad\ROADIX-Mobile. Source PDFs and plans copied into 00_PROJECT_DISCOVERY/source_materials are references, not a merge of the projects.

## Current foundation

The browser app uses React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 8, Lucide icons, self-hosted `Plus Jakarta Sans` and `Inter` fonts, and `@supabase/supabase-js`. It currently provides:

- **Homepage (`/`) & Auth (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/unauthorized`):** Modernized dark Chassis Slate hero with custom 3D diorama artwork (`roadix-hero-3d.webp`), interactive 6-category Bento triage, 4-phase workflow preview, FAQ, Bangladesh `999` emergency distinction, Email + PKCE OAuth (`Google`, `GitHub`, `Facebook`), password recovery + strength validation, verification resend cooldowns, mechanic onboarding RPC, and role-isolated route guards (`/app`, `/app/motorist/*`, `/app/mechanic/*`, `/app/admin/*`).
- **Live PostgreSQL & Supabase Backend (`ROADIX-Web`, `qxintplwknofnzdzhqhh`, `ap-southeast-1`):** Schema and `FORCE ROW LEVEL SECURITY` migrations (`202612130001` through `202612130005`) for `profiles` (including `avatar_url`, OAuth linking sync trigger, and `ensure_user_profile()` self-healing RPC), `mechanic_profiles`, `admin_audit_logs`, `service_categories`, `vehicles`, `service_requests`, `request_assignments`, versioned immutable `diagnostic_quotes`, and `notifications`, plus validated workflow RPCs.
- **Connected Role Workspaces (`src/features/workspace/` + `src/features/app-data/roadixApi.ts`):** Live Motorist (vehicles, requests, quote approval/revisions, cancel, profile), Mechanic (verification-gated dispatch console, On-Duty toggle, open queue accept/decline, sequential status progression, itemized quote builder, history), and Operations Admin (real overview stats, mechanic verifications, request reassignment, user directory, audit log) interfaces. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in gitignored `.env.local` for local development.

## Local development

Requirements and exact steps are in 06_ANTIGRAVITY/ANTIGRAVITY_STARTUP_GUIDE.md. In short: install Node.js LTS and Git, run npm install, then run npm run dev. The .env file is optional and is only needed after a separate Web backend is approved.

Do not put service secrets in browser variables. Only public Supabase URL/publishable key belong in VITE_ variables.
