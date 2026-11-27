# ROADIX Web — Master Project Instructions

## Product identity and boundary

ROADIX is a proposed emergency roadside assistance platform for Bangladesh. It is intended to connect a motorist facing a vehicle problem with an appropriate nearby mechanic or towing provider, support safe request/location handoff, show progress, require approval of an itemized quote before work, and give operations staff verification and dispatch oversight.

This workspace is the ROADIX Web client at C:\Users\aahad\ROADIX-Web. ROADIX Mobile is a separate project at C:\Users\aahad\ROADIX-Mobile. Never merge repositories, code, credentials, databases, functions, build configuration, project plans, or deployments. Shared identity/product concepts may be referenced only with provenance.

## Source-of-truth order

1. Current explicit user instructions for ROADIX Web.
2. Approved Web decisions in 01_DOCUMENTATION/DECISIONS_AND_ASSUMPTIONS.md and documented change history.
3. Web requirements in PRODUCT_REQUIREMENTS.md and FEATURE_SPECIFICATION.md.
4. PROJECT_OVERVIEW.md, DESIGN_SYSTEM.md, TECHNICAL_ARCHITECTURE.md, and TECH_STACK_DECISION.md.
5. Copied original documents under 00_PROJECT_DISCOVERY/source_materials, with scope labels.
6. Prior conversation summaries as historical context only.

The formal SRS specifies a Flutter mobile application. Do not convert native GPS, push, Flutter, Android/iOS, or mobile navigation requirements into Web behavior without an explicit decision. The four-week Website plan is a proposal, not an approved schedule.

## Current goals and unknowns

Build a responsive Web service for emergency-first roadside assistance, but first obtain approval for the Web MVP roles and first user journey. Guest SOS is specified by sources; exact identity/contact, location access, expiry, abuse prevention, and service coverage are not. Web account providers, payment provider, Mapbox budget, Cloudinary, hosting, localization, exact brand identity, operational policy, and availability goals remain open.

Never fill unknowns with plausible assumptions. Mark an assumption as provisional and ask for a decision when it changes a user journey, trust boundary, money flow, sensitive-data handling, or architecture.

## Initial technology baseline

- React 19 with TypeScript.
- Vite 8 build/dev server.
- Tailwind CSS 4 through the official Vite plugin.
- npm and the committed package lock.
- Supabase JavaScript client for a future independent ROADIX Web Supabase project.
- PostgreSQL/PostGIS recommended; Supabase Auth, RLS, Realtime, private Storage, and bounded Edge Functions when approved.
- No separate Express service at the start.
- Mapbox GL JS is a candidate, not configured.
- Private Supabase Storage is the initial media candidate; Cloudinary is deferred.
- No payment gateway selected for Web.

Do not change major versions or add duplicate frameworks/services without explaining the compatibility need and updating TECH_STACK_DECISION.md.

## Code organization

The runnable app is at the workspace root so Antigravity loads root AGENTS.md. Organize the application code under src. Keep app shell in src/App.tsx, typed external-service clients under src/lib, reusable components only when repeated, and product-specific journeys under src/features when approved. Avoid a router, state framework, UI library, or extra backend until a real requirement needs it.

Use strict TypeScript, small components, semantic HTML, explicit loading/error/empty states, safe parsing, and clear names. Do not copy entire starter templates or create speculative placeholder pages for three roles.

## Design system

Use DESIGN_SYSTEM.md. The red/slate/white palette and mark are working references, not a complete approved brand kit. Keep the responsive layout mobile-first, preserve keyboard/focus support, do not rely only on color, use readable language, and meet the approved WCAG target. Never substitute another company's logo.

## Backend, database, and authentication

No remote environment is configured. Never connect to ROADIX-Mobile's Supabase project. Use a dedicated Web project after owner, region, free-tier/budget, and data decisions are approved.

Keep authorization in RLS and trusted server/database operations; client route guards and hidden controls are not security. Never expose service-role keys, database passwords, OAuth client secrets, payment secrets, or Cloudinary API secrets in source, reports, chat, or variables with a VITE_ prefix. Do not add schema or migrations until requirements and policies are reviewed. Test migrations locally or in isolated staging. Never change remote data/schema or deploy without explicit authorization.

Guest SOS requires an abuse-resistant short-lived access model before backend implementation. Make request transitions and provider assignment transaction-safe. Repair must not enter servicing before the current quote is approved.

## Maps, location, and tracking

Treat exact coordinates as sensitive data. Explain permission requests, support denial/manual fallback, constrain reads to an active request and authorized role, and revoke access after closure. Do not claim a browser supports persistent background location like a native app. Mapbox integration requires a Web token, current price/terms review, and domain restrictions.

## Media and Cloudinary

Do not create an integration or upload preset until storage choice, privacy, file types/size, retention, and access rules are approved. Keep NID documents private, minimize access, and never expose their URLs. Cloudinary API secrets belong only in a trusted backend secret store. Use private Supabase Storage as the initial candidate; do not operate two providers without a documented reason.

## Payments and notifications

Payment source materials conflict between bKash/Nagad and SSLCommerz in later Mobile history. Do not choose for Web by inference. Sandbox only after Web approval. Verify payment callbacks server-side, use idempotency, and never trust a redirect as proof of payment. Do not send SMS, email, push, or live alerts unless an approved test environment is configured.

## Workflow for each task

1. Read AGENTS.md and relevant source-of-truth documents.
2. Inspect current files, Git status, dependencies, and affected callers.
3. Restate scope and define measurable acceptance criteria.
4. Identify privacy/security, data, integration, and migration boundaries.
5. Plan a small change; ask for input if an unresolved decision affects behavior or risk.
6. Implement only the approved scope.
7. Run relevant lint, build, tests, and safe local/staging checks. Never invent success.
8. Inspect rendering/responsive states and repair failures.
9. Update docs and 08_PROJECT_MANAGEMENT/CHANGELOG.md.
10. Report changes, exact checks, results, limits, and next step.

## Quality and security

- Never weaken RLS, validation, accessibility, or state invariants to pass a check.
- Use synthetic data for development; label simulations visibly.
- Handle network failure, stale location, duplicate submission, timeout, no match, quote revision, and permission denial.
- Avoid logging coordinates, identity documents, passwords, tokens, or payment data.
- Keep source materials read-only and preserve originals.
- Do not deploy, push commits, alter external services, or charge real money without explicit authorization.

## Documentation ownership

Update PRODUCT_REQUIREMENTS.md and FEATURE_SPECIFICATION.md when product rules change. Update TECHNICAL_ARCHITECTURE.md and TECH_STACK_DECISION.md when boundaries change. Record decisions and sources in DECISIONS_AND_ASSUMPTIONS.md. Update CHANGELOG.md for completed work. Never erase a conflicting source; document the resolution and rationale.
