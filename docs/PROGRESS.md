# ROADIX Web — Progress Tracker

- [x] **Step 1 — NeonDB Reset & Bare Foundation:** Reset NeonDB `public` & `drizzle` schemas, scaffolded Next.js 16 + strict TypeScript + Tailwind CSS v4 + shadcn/ui config + 60-30-10 White/Dark Blue/Red tokens + Neon ACID Pool + `/api/v1/health` + Vitest tests.
- [x] **Step 2 — Relational Database Schema, Migration & Seed:** Built 7 modular Drizzle schema files covering 16 normalized PostgreSQL tables (authenticated-only SOS, Cloudinary `request_photos` & workshop/avatar columns, `settlements` with future SSLCommerz/AamarPay + COD hooks, `reviews`), generated & applied `0000_whole_red_ghost.sql` to live NeonDB, and verified idempotent seeding of all 6 service categories.
- [x] **Step 3 — Authentication, Role Guards & Shared Shell:** Configured Better Auth with Drizzle PostgreSQL adapter, Email/Password + optional Google OAuth, anti-escalation role hook, `/api/v1/auth/[...all]`, server session/role guards, 60-30-10 shadcn/ui primitives (`Button`, `Card`, `Badge`, `Input`/`Select`/`Textarea`), and `SiteHeader`/`SiteFooter`/`DashboardNav`.
- [x] **Step 4 — Cloudinary Server-Signed Uploads:** Installed `cloudinary` SDK, added strict folder allow-list (`roadix/requests`, `roadix/avatars`, `roadix/workshops`), server-only SHA-1 signing service (`src/server/storage/cloudinary.ts`), authenticated `POST /api/v1/uploads/sign` endpoint, reusable `ImageUploadField` component, and unit tests.
- [x] **Step 5 (Page 1) — Rebel Labs-Inspired Landing Page (`/`):** Redesigned Page 1 from scratch with a fixed Dark Blue desktop `CommandRail` (transparent unmodified `roadix-mark.png` without square box, pointer-tracking left-edge red glow & luminous nav highlight, live Dhaka BST clock, section index, chamfered CTAs), 60% pure White chamfered main viewport, `Space Grotesk` + `Inter` + `IBM Plex Mono` typography, 2 original Nano Banana visuals (`hero-dispatch.jpg` & `footer-corridor.jpg`), consistent `GlitchText` hover scrambles, interactive `01–06` hairline breakdown accordion, live `<canvas>` Dhaka dispatch radar simulation, and slim ROADIX Red scroll progress bar.
- [ ] **Step 6 (Page 2) — Auth Pages (`/login`, `/register`, `/forgot-password`, `/reset-password`)**
- [ ] **Step 7 (Page 3) — Emergency SOS Intake & Live Tracker (`/sos`, `/requests/[id]`)**
- [ ] **Step 8 (Page 4) — Motorist Dashboard (`/motorist`)**
- [ ] **Step 9 (Page 5) — Mechanic Dashboard (`/mechanic`)**
- [ ] **Step 10 (Page 6) — Admin Operations Console (`/admin`)**
- [ ] **Step 11 — Final QA, Security Audit & Walkthrough**
