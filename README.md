<div align="center">

<img src="public/images/roadix-mark.png" alt="ROADIX Official Emblem" width="84" />

# ROADIX Web

**Rescuing momentum — Emergency-first roadside assistance and verified mechanic dispatch for Bangladesh.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-0F2447?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-Strict-0F2447?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0F2447?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Neon PostgreSQL](https://img.shields.io/badge/NeonDB-PostgreSQL-0F2447?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-0F2447?style=for-the-badge)](https://orm.drizzle.team/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-Session_RBAC-DC2626?style=for-the-badge)](https://www.better-auth.com/)
[![Leaflet + OSM](https://img.shields.io/badge/Leaflet-OpenStreetMap-0F2447?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Signed_Uploads-0F2447?style=for-the-badge)](https://cloudinary.com/)

[Overview](#-overview) · [Core Invariants](#-core-platform-invariants) · [Breakdown Disciplines](#-six-breakdown-disciplines) · [Architecture](#-system-architecture) · [Design System](#-60-30-10-visual--motion-system) · [API Surface](#-rest-api-surface-apiv1) · [Local Setup](#-getting-started) · [Roadmap](#-build-progress)

<br />

<img src="public/images/hero-dispatch.jpg" alt="ROADIX architectural highway corridor and dispatch trajectory" width="100%" />

</div>

---

## Overview

**ROADIX Web** is a full-stack emergency roadside assistance and verified mechanic dispatch platform built for urban corridors and highways in Bangladesh. It replaces informal roadside guesswork with authenticated SOS intake, draggable OpenStreetMap coordinate pinning, server-signed diagnostic photo uploads, administrator-vetted workshops, and a strict server-enforced BDT quote-approval gate before repair work begins.

> [!IMPORTANT]
> **Authenticated-Only Access Model:** Every SOS request (`service_requests.motorist_id`) requires a signed-in motorist session—there is no anonymous guest SOS mode. Mechanic partner applicants start with motorist privileges until verified by an administrator.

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

## Six Breakdown Disciplines

Pre-seeded canonically in PostgreSQL (`service_categories`) and mapped directly into `/sos?category=<id>`:

<table>
  <tr>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-battery.jpg" alt="Battery and Electrical Rescue" width="100%" />
      <br />
      <strong>01 · Battery &amp; Electrical</strong>
      <br />
      <sub><code>battery_electrical</code> — 12V load check, booster jump-start, alternator and starter voltage diagnostics.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-puncture.jpg" alt="Flat Tire and Puncture Repair" width="100%" />
      <br />
      <strong>02 · Flat Tire / Puncture</strong>
      <br />
      <sub><code>puncture</code> — On-spot tire safety check, spare wheel mounting, tubeless plug repair, valve stem service.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-engine.jpg" alt="Engine and Overheating Diagnostics" width="100%" />
      <br />
      <strong>03 · Engine &amp; Overheating</strong>
      <br />
      <sub><code>overheating_engine</code> — Coolant pressure &amp; radiator leak inspection, relay checks, no-start triage.</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-fuel.jpg" alt="Emergency Fuel Delivery" width="100%" />
      <br />
      <strong>04 · Out of Fuel</strong>
      <br />
      <sub><code>fuel</code> — Sealed emergency petrol or diesel delivery, fuel priming, and safe escort to refuel.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-towing.jpg" alt="Flatbed Towing and Recovery" width="100%" />
      <br />
      <strong>05 · Towing &amp; Recovery</strong>
      <br />
      <sub><code>towing</code> — Flatbed or wheel-lift recovery dispatch matched to passenger, moto, or light commercial class.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="public/images/services/svc-other.jpg" alt="Mechanical Triage Tools" width="100%" />
      <br />
      <strong>06 · Other Mechanical Issue</strong>
      <br />
      <sub><code>other</code> — Brake caliper, clutch, belt, or lock triage with photo inspection prior to BDT quoting.</sub>
    </td>
  </tr>
</table>

---

## System Architecture

### Layer Boundaries & Dispatch Flow

```mermaid
flowchart LR
    Client["App Router UI (Landing / Auth / SOS / Tracker)"] --> API["REST Route Handlers (/api/v1/*)"]
    API --> Guard["Session & Role Guards (Better Auth + Zod)"]
    Guard --> Services["Isolated Server Services (src/server/services/*)"]
    Services --> Neon["NeonDB PostgreSQL (Drizzle ACID Pool · 16 Tables)"]
    API --> Cloud["Cloudinary Signing (SHA-1 Allow-List)"]
    Client --> OSM["Leaflet + OpenStreetMap Pin Drop"]
```

### Sequential 9-Stage Dispatch Pipeline

```mermaid
flowchart LR
    S1["01 Requested"] --> S2["02 Assigned"]
    S2 --> S3["03 En Route"]
    S3 --> S4["04 Arrived"]
    S4 --> S5["05 Diagnosing"]
    S5 --> S6["06 Quote Pending"]
    S6 --> S7["07 Quote Approved (Gate)"]
    S7 --> S8["08 Servicing"]
    S8 --> S9["09 Completed"]
```

### Repository Structure

```text
ROADIX-Web/
├── docs/                              # Architecture, DB schema, payment side plan, and progress log
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── roadix-mark.png            # Official transparent brand mark
│       ├── hero-dispatch.jpg          # Hero expressway corridor artwork
│       ├── footer-corridor.jpg        # Halftone night expressway footer artwork
│       └── services/                  # 6 optimized 60-30-10 discipline visual plates
├── src/
│   ├── app/
│   │   ├── (auth)/                    # /login, /register, /forgot-password, /reset-password
│   │   ├── (dashboard)/               # Session-guarded /sos, /requests/[id], /motorist
│   │   ├── api/v1/                    # Thin REST Route Handlers (health, auth, uploads, requests)
│   │   ├── globals.css                # 60-30-10 CSS tokens, chamfer geometry, Lenis & scrollbars
│   │   ├── layout.tsx                 # Root layout + self-hosted fonts + MotionProvider
│   │   ├── page.tsx                   # Landing page (/)
│   │   └── template.tsx               # Route transition wrapper
│   ├── components/
│   │   ├── layout/                    # DashboardNav, SiteHeader, SiteFooter
│   │   ├── media/                     # ImageUploadField (client direct upload via server signature)
│   │   ├── motion/                    # MotionProvider (Lenis + reduced-motion), MaskReveal, StaggerGroup
│   │   └── ui/                        # Sharp 0px primitives, ChamferButton, GlitchText
│   ├── config/env.ts                  # Server environment loader
│   ├── features/
│   │   ├── auth/                      # AuthShell & forms with sliding tab indicators
│   │   ├── home/                      # CommandRail, HeroSection, ManifestoSection, ServicesAccordion, DispatchShowcase, Footer
│   │   ├── requests/                  # 9-stage live RequestTrackerClient
│   │   └── sos/                       # Dynamic client-only DhakaLocationMap (Leaflet) + SosIntakeForm
│   ├── lib/                           # api-client, auth-client, cn() helper
│   ├── server/                        # STRICTLY SERVER-ONLY (never imported by client components)
│   │   ├── auth/                      # Better Auth instance, role normalization, session guards
│   │   ├── db/                        # Neon WebSocket Pool, Drizzle schema (7 modules), SQL migrations, seed
│   │   ├── http/                      # Typed AppError hierarchy & uniform JSON response envelopes
│   │   ├── services/                  # Transactional requests.service.ts & vehicles.service.ts
│   │   └── storage/                   # Cloudinary SHA-1 upload signature generator
│   └── shared/                        # Isomorphic constants, DTO types, and Zod v4 validators
└── tests/                             # Vitest unit suites (foundation, domain rules, auth, uploads, requests)
```

---

## 60-30-10 Visual & Motion System

ROADIX enforces a crisp **Light Theme** architectural palette with zero arbitrary border radii (`--radius: 0px`) and self-hosted fonts so builds succeed even offline:

| Token Role | Share | Palette | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `60%` | `#FFFFFF` / `#F8FAFC` | Main viewport, editorial surfaces, cards, form containers |
| **Structure** | `30%` | `#0F2447` / `#0B192C` / `#163361` | Fixed desktop `CommandRail`, display typography, active borders |
| **Signal** | `10%` | `#DC2626` / `#B91C1C` | Emergency SOS CTAs, viewfinder L-brackets, active beacons |

- **Typography:** Self-hosted `Space Grotesk Variable` (display), `Inter Variable` (body), and `IBM Plex Mono` (`400`/`500`/`600` for telemetry, HUD tags, and controls).
- **Motion Choreography:** `motion` (Framer Motion) wrapped in `<MotionConfig reducedMotion="user">` + desktop-only `Lenis` smooth scrolling (`>= 1024px`, pointer-fine), featuring `MaskReveal` hero lines, scroll-scrubbed word illumination in *What We Do*, spring-animated discipline accordions, gliding `layoutId` indicators, and a 4-stage SVG/Framer Motion *How It Works* preview.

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
- [x] **Step 5 — Landing Page (`/`)** (Fixed `CommandRail`, hero dispatch artwork, disciplines, workflow preview, footer)
- [x] **Step 6 — Auth Pages** (`/login`, `/register`, `/forgot-password`, `/reset-password`)
- [x] **Step 7 — Emergency SOS Intake & Live Tracker** (`/sos` + Leaflet pin drop, `/requests/[id]` 9-stage tracker)
- [x] **Motion & Living Visual Upgrade** (Framer Motion, Lenis, scroll-scrubbed manifesto, 6 Nano Banana plates, 4-stage animated workflow)
- [ ] **Step 8 — Motorist Dashboard** (`/motorist` — quote approve/revise, cancel, saved vehicles CRUD, reviews)
- [ ] **Step 9 — Mechanic Dashboard** (`/mechanic` — onboarding, online toggle, open SOS accept, itemized quote builder, cash settlement)
- [ ] **Step 10 — Admin Operations Console** (`/admin` — KPIs, mechanic verification queue, audit ledger)
- [ ] **Step 11 — Final QA, Security Audit & Production Release**

---

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Layer separation and stack boundaries
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Full relational schema, constraints, and indexes
- [docs/PAYMENT_GATEWAY_SIDE_PLAN.md](docs/PAYMENT_GATEWAY_SIDE_PLAN.md) — Future SSLCommerz Sandbox, AamarPay Sandbox & COD integration plan
- [docs/PROGRESS.md](docs/PROGRESS.md) — Step-by-step build ledger

---

<div align="center">
  <img src="public/images/footer-corridor.jpg" alt="ROADIX expressway night corridor" width="100%" />
  <br />
  <sub>Built for Dhaka &amp; Bangladesh roadside certainty · 60-30-10 Architectural Edition</sub>
</div>
