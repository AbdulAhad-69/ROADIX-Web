# Project Roadmap

This is a proposed order of work, not a dated or team-approved schedule. It supersedes neither the capstone's 12-week schedule nor the copied four-week proposal; both remain source references.

## Phase 0 — Foundation (complete in this setup)

- Discover source and history.
- Create a separate Web workspace and source register.
- Choose a coherent starter stack.
- Create a small Vite/React/TypeScript/Tailwind shell.
- Record unresolved decisions and startup instructions.

**Exit:** clean install, lint, and production build.

## Phase 1 — Product decisions and Web flow

- Decide MVP roles and motorist journey.
- Define guest request identity, contact, consent, expiry, service coverage, and abuse controls.
- Define request state machine, quote versioning, cancellation, and exception behavior.
- Confirm design tokens, language, browsers, accessibility target, and Web launch geography.
- Define a Web-only integration boundary and owner.

**Exit:** approved requirements and testable acceptance criteria.

## Phase 2 — Data and security design

- Create a Web-only Supabase project after owner, region, and budget are confirmed.
- Design relational schema, PostGIS location model, migrations, RLS, guest access, audit, retention, and backup.
- Decide authentication for provider/admin roles.
- Review security before collecting real data.

**Exit:** reviewed schema and access policy, locally reproducible migrations.

## Phase 3 — Motorist request journey

- Implement accessible request intake and location fallback using synthetic data first.
- Add backend submission only after Phase 2 authorization.
- Verify failure, retry, duplicate, mobile viewport, and privacy behavior.

**Exit:** end-to-end motorist request flow in local/staging environment.

## Phase 4 — Provider and dispatch

- Implement onboarding state, provider availability, eligibility, dispatch attempts, and offer handling.
- Add ranking only after formula normalization and tie-breaking are decided.
- Include an operational fallback for no-match and timeouts.

**Exit:** deterministic and auditable dispatch workflow with permission checks.

## Phase 5 — Tracking, quote, settlement

- Implement authorized active-request status/location updates.
- Implement quote revisions and explicit approval gate.
- Select and integrate a payment sandbox only after the Web decision.

**Exit:** complete synthetic/staging request lifecycle; no service before current quote approval.

## Phase 6 — Operations and pilot readiness

- Implement provider verification, operations queue, controlled override, and audit.
- Confirm support operations, privacy/retention, monitoring, hosting, restore, incident process, and service capacity.
- Review accessibility, performance, privacy, and browser behavior.

**Exit:** documented Web pilot readiness; no production claims until real checks and operations sign-off.

## Phase gates

Do not deploy, use production data, collect NID documents, or initiate real payments without approved ownership, credentials, and safety rules.
