<div align="center">

<img src="public/images/roadix-mark.png" alt="ROADIX Official Emblem" width="84" />

# ROADIX Web

**Rescuing momentum — Plain-language roadside assistance and verified mechanic dispatch for Bangladesh.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-0F2447?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-Strict-0F2447?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0F2447?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Neon PostgreSQL](https://img.shields.io/badge/NeonDB-PostgreSQL-0F2447?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-0F2447?style=for-the-badge)](https://orm.drizzle.team/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-Session_RBAC-DC2626?style=for-the-badge)](https://www.better-auth.com/)
[![Leaflet + OSM](https://img.shields.io/badge/Leaflet-OpenStreetMap-0F2447?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Signed_Uploads-0F2447?style=for-the-badge)](https://cloudinary.com/)

[Overview](#-overview) · [Human-Friendly UX](#-human-friendly-ux--accessibility) · [Core Invariants](#-core-platform-invariants) · [Services](#-six-roadside-services) · [Architecture](#-system-architecture) · [Design System](#-60-30-10-visual--motion-system) · [API Surface](#-rest-api-surface-apiv1) · [Local Setup](#-getting-started) · [Roadmap](#-build-progress)

<br />

<img src="public/images/hero-dispatch.jpg" alt="ROADIX roadside assistance highway scene in Bangladesh" width="100%" />

</div>

---

## Overview

**ROADIX Web** is a full-stack emergency roadside assistance and verified mechanic dispatch platform built for urban corridors and highways in Bangladesh. Designed for everyday motorists under roadside stress—including older adults and first-time users—it replaces informal guesswork with plain-language guided SOS intake, draggable OpenStreetMap location pinning, server-signed photo uploads, verified workshops, and a strict server-enforced BDT price-approval gate before repair work begins.

> [!IMPORTANT]
> **Authenticated-Only Access Model:** Every help request (`service_requests.motorist_id`) requires a signed-in motorist session—there is no anonymous guest SOS mode. Mechanic partner applicants start with standard motorist privileges until verified by an administrator.

---

## Human-Friendly UX & Accessibility

ROADIX Web prioritizes calm clarity, obvious next steps, and mobile-first emergency ergonomics across `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/sos`, and `/requests/[id]`:

- **Plain Human Language & Instant Clarity:** Every primary control, status hero, empty state, and inline alert pairs clear icons or illustrations with plain-English text so drivers immediately see what an action does, whether it succeeded, what is happening now, and what happens next—with zero HUD jargon or `GlitchText` scrambling.
- **Unified Brand Lockup & Restored Dhaka BST Clock:** `RoadixBrand` renders the unmodified transparent `public/images/roadix-mark.png` emblem in a consistent horizontal lockup across `CommandRail`, `AuthShell`, `DashboardNav`, `SiteHeader`, and footers, while `CommandRail` displays a live `Asia/Dhaka` BST `OdometerText` clock.
- **Scannable Landing Page (`/`):**
  - `HeroSection` pairs `hero-dispatch.jpg` with soft gradient scrims, frosted trust pills, the primary `Request Roadside Help` CTA (zero artificial motion delay), magnetic `Pick Your Problem` shortcut, and a frosted 3-step next-action strip above the fold.
  - `ManifestoSection` pairs a scroll-scrubbed editorial statement directly on the porcelain canvas with three accent-topped guarantee columns (*No surprise charges*, *Common emergencies covered*, *Verified mechanics only*).
  - `ServicesQuickPickSection` presents all **6 service cards** in an asymmetric featured + grid showcase with preserved photography, frosted icon medallions, and one-tap links into `/sos?category=<id>`.
  - `DispatchCanvasSection` (`src/features/home/explainer/`) delivers a **5-stage animated product explainer** (*1. Breakdown occurs* → *2. Select problem & share location* → *3. Find nearby mechanic* → *4. Mechanic accepts & travels* → *5. Receive assistance*) with layered SVG motion scenes (including an architectural Dhaka street-map precision radar for Stage 3 with labeled `1 km`/`2 km`/`3 km` range rings and verified workshop pins), keyboard-accessible `tablist`/`tabpanel` navigation, Play/Pause controls, `prefers-reduced-motion` fallback, and a clear `"Sample walkthrough — not live tracking"` label.
  - `PartnerAndFooterSection` renders a single continuous, edge-free light porcelain gradient across `#mechanics` (open hairline partner ledger, zero clipped blur orbs or dark walls) and the larger 3-column homepage footer, dissolving invisibly via a soft top alpha feather mask into `footer-corridor.jpg`'s halftone dot gradient down to deep midnight navy (`#081324`).
- **Compact Dark Footer on All Non-Homepage Pages (`/sos`, `/requests/[id]`, Auth):** `src/components/layout/SiteFooter.tsx` keeps every non-homepage footer short, dark (`#081324` → `#0B192C`), and focused—with a subtle top crimson hairline accent, compact `RoadixBrand` lockup, inline accessible links (`dashboard` vs `public` vs `auth` variants), and concise copyright metadata. Rendered on `/sos` and `/requests/[id]` via `src/app/(dashboard)/layout.tsx` and on `/login`, `/register`, `/forgot-password`, and `/reset-password` via `AuthShell.tsx`.
- **Emergency-First 3-Step SOS Flow (`/sos`):** `SosIntakeForm` features an emergency orientation header, concentric 3-step progress bar (`1. Problem & Vehicle` → `2. Your Location` → `3. Notes & Send`), a persistent selection summary bar on Steps 2–3, explicit location-pin confirmation banner, `MapSkeletonHandoff`, `DhakaLocationMap` (`scrollWheelZoom: false`, circular pin marker, `44×44px` frosted zoom controls), optional signed photo uploads (`ImageUploadField`), and a 3-point *What happens next* reassurance summary.
- **Status Hero & Connected 5-Milestone Story (`/requests/[id]`):** `RequestTrackerClient` + `request-status-story.ts` lead with a deep-Navy rounded status hero (`StatusPulse` live beacon, `OdometerText` BDT totals, *what is happening now*, *what happens next*, direct `Call Mechanic` action, and manual refresh toasts), followed by a **connected 5-milestone visual timeline** with `AnimatedCheckmark` completions, `EmptyState` placeholders while awaiting assignment or quote, and an itemized BDT quote breakdown—backed strictly by real PostgreSQL state with zero fabricated live GPS or ETA countdowns.
- **Lightweight Feedback, Toasts & Accessible Ergonomics:** `ToastProvider` (`useToast()`, frosted stacked cards with pauseable progress bar), `AlertBanner`, `EmptyState`, `MicroInteractions`, and `usePrefersReducedMotion()` provide immediate status feedback and smooth micro-interactions across all routes while keeping all controls `>= 44×44px` with WCAG AA contrast and `prefers-reduced-motion` support.

---

## Core Platform Invariants

| Safeguard | Enforcement Layer | Behavior |
| :--- | :--- | :--- |
| **Authenticated SOS Only** | Database (`NOT NULL`) + Better Auth + `requireSession()` | Prevents unverified spam dispatches and ties every rescue to a traceable motorist session. |
| **Anti-Escalation Role Hook** | `databaseHooks.user.create.before` + `CHECK` constraint | Self-signup only accepts `motorist` or `mechanic` intent; `role` always starts as `motorist` until admin verification. |
| **Quote-Approval Gate** | `MECHANIC_ALLOWED_TRANSITIONS` + DB constraints | Servicing (`servicing`) is strictly blocked until the motorist approves an active itemized BDT quote (`quote_approved`). |
| **Exact Financial Integrity** | PostgreSQL `CHECK` constraints (`diagnostic_quotes`, `quote_line_items`) | Database enforces `line_total = quantity * unit_price` and `total_amount = labor + parts + fee > 0`. |
| **Server-Signed Media Only** | `POST /api/v1/uploads/sign` + Zod origin allow-list | Restricts uploads to `roadix/requests`, `roadix/avatars`, and `roadix/workshops` over HTTPS `res.cloudinary.com`. |

---

## Six Roadside Services

Pre-seeded canonically in PostgreSQL (`service_categories`), surfaced as scannable visual quick-pick cards in `ServicesQuickPickSection`, and linked directly into `/sos?category=<id>`:

<table>
  <tr>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-battery.jpg" alt="Dead Battery and Electrical Rescue" width="100%" />
      <br />
      <strong>Dead Battery &amp; Electrical</strong>
      <br />
      <sub><code>battery_electrical</code> — Jump-start, dead battery check, and starter or alternator help on the spot.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-puncture.jpg" alt="Flat Tire and Puncture Repair" width="100%" />
      <br />
      <strong>Flat Tire / Puncture</strong>
      <br />
      <sub><code>puncture</code> — Quick spare wheel change, puncture plug repair, and tire pressure check.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-engine.jpg" alt="Engine and Overheating Help" width="100%" />
      <br />
      <strong>Engine &amp; Overheating</strong>
      <br />
      <sub><code>overheating_engine</code> — Coolant leak check, overheating help, or checking why your vehicle won&apos;t start.</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-fuel.jpg" alt="Emergency Fuel Delivery" width="100%" />
      <br />
      <strong>Out of Fuel</strong>
      <br />
      <sub><code>fuel</code> — Safe emergency petrol or diesel delivery so you can reach the nearest pump.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-towing.jpg" alt="Towing and Recovery" width="100%" />
      <br />
      <strong>Towing &amp; Recovery</strong>
      <br />
      <sub><code>towing</code> — Safe flatbed or recovery truck pickup when a roadside repair isn&apos;t enough.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-other.jpg" alt="Other Mechanical Trouble" width="100%" />
      <br />
      <strong>Other Mechanical Trouble</strong>
      <br />
      <sub><code>other</code> — Help with brakes, belts, clutch, locks, or any unexpected breakdown.</sub>
    </td>
  </tr>
</table>

---

## System Architecture

### Layer Boundaries & Dispatch Flow

```mermaid
flowchart LR
    Client["App Router UI (Landing / Auth / 3-Step SOS / Status Tracker)"] --> API["REST Route Handlers (/api/v1/*)"]
    API --> Guard["Session & Role Guards (Better Auth + Zod)"]
    Guard --> Services["Isolated Server Services (src/server/services/*)"]
    Services --> Neon["NeonDB PostgreSQL (Drizzle ACID Pool · 16 Tables)"]
    API --> Cloud["Cloudinary Signing (SHA-1 Allow-List)"]
    Client --> OSM["Leaflet + OpenStreetMap Pin Drop"]
```

### Request Lifecycle (DB States → 5-Milestone Story)

The server enforces the full sequential PostgreSQL lifecycle (`requested` → `assigned` → `en_route` → `arrived` → `diagnosing` → `quote_pending` → `quote_approved` → `servicing` → `completed`, plus `cancelled` / `escalated_towing`), which `/requests/[id]` presents as 5 plain-language milestones:

```mermaid
flowchart LR
    M1["1. Request Sent<br/>(requested)"] --> M2["2. Mechanic On the Way<br/>(assigned · en_route · arrived)"]
    M2 --> M3["3. Inspection & Price Quote<br/>(diagnosing · quote_pending)"]
    M3 --> M4["4. Repair In Progress<br/>(quote_approved · servicing)"]
    M4 --> M5["5. Completed<br/>(completed)"]
```

### Repository Structure

```text
ROADIX-Web/
├── docs/                              # Architecture, DB schema, design decisions, payment side plan, and progress log
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── roadix-mark.png            # Official transparent brand mark (never boxed)
│       ├── hero-dispatch.jpg          # Hero expressway corridor artwork
│       ├── footer-corridor.jpg        # Blended night expressway footer artwork
│       └── services/                  # 6 optimized 60-30-10 service visual plates
├── src/
│   ├── app/
│   │   ├── (auth)/                    # /login, /register, /forgot-password, /reset-password
│   │   ├── (dashboard)/               # Session-guarded /sos, /requests/[id], /motorist (redirects to /sos)
│   │   ├── api/v1/                    # Thin REST Route Handlers (health, auth, uploads, requests)
│   │   ├── globals.css                # 60-30-10 CSS tokens, concentric radii, frosted surfaces, elevation shadows
│   │   ├── layout.tsx                 # Root layout + self-hosted fonts + MotionProvider
│   │   ├── page.tsx                   # Landing page (/)
│   │   └── template.tsx               # Route transition wrapper
│   ├── components/
│   │   ├── brand/                     # Unified horizontal RoadixBrand logo lockup
│   │   ├── layout/                    # DashboardNav, SiteHeader, SiteFooter
│   │   ├── media/                     # ImageUploadField (signed upload + onUploadingChange + 44px controls)
│   │   ├── motion/                    # MotionProvider, Reveal, MicroInteractions (OdometerText, AnimatedCheckmark, MagneticWrap, SquashToggleWrap, MapSkeletonHandoff, ButtonProgressFill), use-reduced-motion
│   │   └── ui/                        # Concentric rounded primitives (Badge, Button, Card, ChamferButton, Input, Toast, AlertBanner, EmptyState)
│   ├── config/env.ts                  # Server environment loader
│   ├── features/
│   │   ├── auth/                      # Rounded AuthShell, LoginForm, RegisterForm, ForgotPasswordForm, ResetPasswordForm
│   │   ├── home/                      # CommandRail, HeroSection, ManifestoSection, ServicesQuickPickSection, DispatchCanvasSection (+ explainer/), PartnerAndFooterSection, ScrollProgressBar
│   │   ├── requests/                  # RequestTrackerClient & request-status-story.ts (connected 5-milestone status hero)
│   │   └── sos/                       # Dynamic client-only DhakaLocationMap (Leaflet) + 3-step SosIntakeForm
│   ├── lib/                           # api-client, auth-client, cn() helper
│   ├── server/                        # STRICTLY SERVER-ONLY (never imported by client components)
│   │   ├── auth/                      # Better Auth instance, role normalization, session guards
│   │   ├── db/                        # Neon WebSocket Pool, Drizzle schema (7 modules), SQL migrations, seed
│   │   ├── http/                      # Typed AppError hierarchy & uniform JSON response envelopes
│   │   ├── services/                  # Transactional requests.service.ts & vehicles.service.ts
│   │   └── storage/                   # Cloudinary SHA-1 upload signature generator
│   └── shared/                        # Isomorphic constants, DTO types, and Zod v4 validators
└── tests/                             # Vitest unit, explainer, validation & design-system audit suites
```

---

## 60-30-10 Visual & Motion System

ROADIX pairs a crisp **Light Theme** palette with concentric corner radii (`--radius: 0.75rem`, `--radius-control-inner: 0.4375rem`, `--radius-card: 1rem`, `--radius-panel: 1.25rem`, `--radius-shell: 1.5rem`), soft Navy-tinted elevation shadows (`shadow-soft-xs` through `shadow-ambient-navy` and `shadow-red-cta`), controlled `.surface-frosted` floating overlays, clean `#DCE4F0` borders, unmodified transparent `public/images/roadix-mark.png`, and self-hosted fonts so builds succeed offline:

| Token Role | Share | Palette | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `60%` | `#FFFFFF` / `#F8FAFC` | Main viewport, subtle page backdrop, rounded cards, form containers |
| **Structure** | `30%` | `#0F2447` / `#0B192C` / `#163361` | Fixed desktop `CommandRail`, display typography, status hero, active states |
| **Signal** | `10%` | `#DC2626` / `#B91C1C` | Emergency SOS CTAs, breakdown pins, live status pulses |

- **Typography:** Self-hosted `Plus Jakarta Sans Variable` (`--font-display`) for trustworthy automotive headings, `DM Sans Variable` (`--font-sans`) for crisp UI copy, labels, buttons, and helper text, and `IBM Plex Mono` (`--font-mono`, `400`/`500`/`600`) reserved strictly for tabular live Dhaka BST time, reference codes, BDT prices, and coordinates.
- **Motion, Toasts & Reduced-Motion Choreography:** `motion` wrapped in `<MotionConfig reducedMotion="user">` + `ToastProvider` + desktop-only `Lenis` smooth scrolling (`>= 1024px`, pointer-fine), featuring `MaskReveal` hero lines, `InteractiveSurface` lift, `StatusPulse` live indicators, `OdometerText`, `AnimatedCheckmark`, `MagneticWrap` (non-critical controls only — zero delay on emergency actions), `SquashToggleWrap`, `ButtonProgressFill`, `MapSkeletonHandoff`, scroll-scrubbed word illumination in `ManifestoSection`, and the **5-stage animated "How It Works" product explainer**—all respecting `usePrefersReducedMotion()` without hiding content or blocking actions.

See [docs/DECISIONS.md](docs/DECISIONS.md) for the complete radius formula and architecture rationale.

---

## Tech Stack & Database

| Layer | Technology |
| :--- | :--- |
| **Framework & Runtime** | Next.js `16.5` (App Router, Turbopack, Node.js) + React `19.3` + TypeScript `5.9` (strict) |
| **Styling & Motion** | Tailwind CSS v4 + shadcn/ui (Radix Slot + CVA) + `lucide-react` + `motion` + `lenis` |
| **Database & ORM** | NeonDB (PostgreSQL) via `@neondatabase/serverless` WebSocket `Pool` + Drizzle ORM (`0.45`) & `drizzle-kit` |
| **Auth & Validation** | Better Auth `1.7` (`drizzleAdapter`, Email/Password + optional Google OAuth) + Zod v4 |
| **Maps & Media** | Leaflet (`1.9.4`, OpenStreetMap tiles, no API key required) + Cloudinary SDK (`2.11`) |
| **Testing & Tooling** | Vitest `5.1`, ESLint `9` (`eslint-config-next`), TypeScript `tsc --noEmit` |

<details>
<summary><strong>Relational Schema Overview (16 PostgreSQL Tables across 7 Modules)</strong></summary>

- `src/server/db/schema/enums.ts` — `user_role`, `mechanic_verification_status`, `vehicle_type`, `request_status`, `assignment_status`, `quote_status`, `quote_item_type`, `settlement_method`, `settlement_status`
- `src/server/db/schema/users.ts` — `users`, `sessions`, `accounts`, `verifications`, `mechanic_profiles`
- `src/server/db/schema/catalog.ts` — `service_categories`, `vehicles` (partial unique index limiting one primary vehicle per owner)
- `src/server/db/schema/requests.ts` — `service_requests`, `request_photos`, `request_assignments`
- `src/server/db/schema/quotes.ts` — `diagnostic_quotes` (single active quote partial unique index + BDT exact sum check), `quote_line_items`
- `src/server/db/schema/post_service.ts` — `settlements` (v1 Cash/Offline + columns reserved for future SSLCommerz/AamarPay sandbox), `reviews` (1–5 star rating bounds)
- `src/server/db/schema/system.ts` — `notifications`, `admin_audit_logs`

</details>

---

## REST API Surface (`/api/v1/*`)

| Endpoint | Method(s) | Auth | Responsibility |
| :--- | :--- | :--- | :--- |
| `/api/v1/health` | `GET` | Public | Database connectivity check & runtime status |
| `/api/v1/auth/[...all]` | `GET`, `POST` | Better Auth | Email/Password sign-in, signup, password reset, optional Google OAuth |
| `/api/v1/uploads/sign` | `POST` | `requireSession()` | Generates short-lived SHA-1 Cloudinary upload signatures for allow-listed folders |
| `/api/v1/requests` | `GET`, `POST` | `requireSession()` | Lists motorist SOS requests or atomically creates a new request + diagnostic photos |
| `/api/v1/requests/[id]` | `GET` | `requireSession()` | Returns full request details (gated strictly to owning motorist, assigned mechanic, or admin) |

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (verified on `v26.13.1`)
- **NeonDB** PostgreSQL connection string (`DATABASE_URL`)
- **Cloudinary** account credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)

### 1. Clone & Configure Environment

```bash
git clone https://github.com/AbdulAhad-69/ROADIX-Web.git
cd ROADIX-Web
cp .env.example .env
```

All tooling reads `.env` (gitignored). Fill in `.env` with your NeonDB URL, a 32+ character `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL="http://localhost:3000"`, `NEXT_PUBLIC_APP_URL="http://localhost:3000"`, and Cloudinary keys (plus optional Google OAuth credentials).

### 2. Install, Migrate & Seed

> [!NOTE]
> On Windows PowerShell where script execution policies restrict `npm.ps1`, run commands with `npm.cmd` and `npx.cmd`.

```powershell
npm.cmd install
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

Open `http://localhost:3000` in your browser.

### 3. Verification Suite

```powershell
npm.cmd run test        # Vitest unit suites
npm.cmd run typecheck   # Strict TypeScript check
npm.cmd run lint        # ESLint verification
npm.cmd run build       # Production Next.js Turbopack build
```

---

## Build Progress

ROADIX Web is being built strictly one verified step and page at a time:

- [x] **Step 1 — NeonDB Reset & Bare Foundation** (`Pool`, health check, 60-30-10 tokens)
- [x] **Step 2 — Relational Schema, Migration & Seed** (16 tables, SQL migration, 6 seeded categories)
- [x] **Step 3 — Authentication, Role Guards & Shared Shell** (Better Auth + anti-escalation hook + UI primitives)
- [x] **Step 4 — Cloudinary Server-Signed Uploads** (SHA-1 signing endpoint + `ImageUploadField`)
- [x] **Step 5 — Landing Page (`/`)** (Fixed `CommandRail`, hero dispatch artwork, services, workflow preview, footer)
- [x] **Step 6 — Auth Pages** (`/login`, `/register`, `/forgot-password`, `/reset-password`)
- [x] **Step 7 — Emergency SOS Intake & Live Tracker** (`/sos` + Leaflet pin drop, `/requests/[id]` status tracker)
- [x] **Motion & Living Visual Upgrade** (Framer Motion, Lenis, scroll-scrubbed manifesto, 6 service visual plates, 4-stage animated walkthrough)
- [x] **UX Simplification & Human-Friendly Refinement Pass** (Plain human language, `ServicesQuickPickSection` 6-card grid, 3-step guided `/sos` flow, 5-milestone `/requests/[id]` status hero, `>= 44×44px` touch targets, WCAG AA contrast, zero `GlitchText` scrambling)
- [x] **Softened Visual Language, Motion Feedback & 5-Stage Explainer Pass** (Replaced `0px`/chamfer/L-bracket overlays with rounded radii & soft Navy shadows, added `ToastProvider`/`AlertBanner`/`EmptyState`/`usePrefersReducedMotion`, reworked *How It Works* into a 5-stage animated product explainer, and refined `/`, auth, `/sos`, and `/requests/[id]`)
- [x] **Complete UI/UX Audit, Repair & Premium Design Refinement** (Switched to `Plus Jakarta Sans` + `DM Sans` + `IBM Plex Mono`, added concentric border-radius & frosted depth system, restored Dhaka BST `OdometerText` clock, unified `RoadixBrand` lockup, redesigned bottom partner & blended expressway footer, fixed sticky `AuthShell` & `/register` layout, fixed mobile `#dispatch` clipping, and delivered emergency-first `/sos` + `/requests/[id]` polish; see [docs/DECISIONS.md](docs/DECISIONS.md))
- [x] **Targeted Final UI Refinement** (Redesigned `/register` role selector cards with distinct `#F1F5FA` unselected contrast, persistent circular selection indicators, and balanced vertical layout; harmonized `/sos` option cards; restored seamless light-to-dark halftone homepage ending via light `#mechanics` + pure-white 3-column footer dissolving naturally through `footer-corridor.jpg`; and unified `<SiteFooter variant="dashboard" />` across `/sos` and `/requests/[id]`)
- [ ] **Step 8 — Motorist Dashboard** (`/motorist` — quote approve/revise, cancel, saved vehicles CRUD, reviews; currently redirects to `/sos`)
- [ ] **Step 9 — Mechanic Dashboard** (`/mechanic` — onboarding, online toggle, open SOS accept, itemized quote builder, cash settlement)
- [ ] **Step 10 — Admin Operations Console** (`/admin` — KPIs, mechanic verification queue, audit ledger)
- [ ] **Step 11 — Final QA, Security Audit & Production Release**

---

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Layer separation and stack boundaries
- [docs/DECISIONS.md](docs/DECISIONS.md) — Typography, concentric border-radius, depth, motion, and SRS alignment decisions
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Full relational schema, constraints, and indexes
- [docs/PAYMENT_GATEWAY_SIDE_PLAN.md](docs/PAYMENT_GATEWAY_SIDE_PLAN.md) — Future SSLCommerz Sandbox, AamarPay Sandbox & COD integration plan
- [docs/PROGRESS.md](docs/PROGRESS.md) — Step-by-step build ledger

---

<div align="center">
  <img src="public/images/footer-corridor.jpg" alt="ROADIX expressway night corridor" width="100%" />
  <br />
  <sub>Built for Dhaka &amp; Bangladesh roadside certainty · 60-30-10 Light Theme Edition</sub>
</div>
