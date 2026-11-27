# Technical Architecture

**Status:** recommended initial Web architecture; no backend account is connected.

## System boundary

ROADIX Web is an independent client project and should use its own Supabase project/environment by default. Do not use credentials, code, database migrations, Edge Functions, or deployment settings from ROADIX-Mobile. If shared business data is later desired, define an explicit system-of-record/API contract first; that decision would not merge source repositories.

## Recommended components

- **Client:** React 19, TypeScript, Vite, Tailwind CSS.
- **Browser SDK:** Supabase JavaScript client with only public project URL and publishable key.
- **Backend/data:** a dedicated Supabase project providing PostgreSQL, Auth, Row Level Security, Realtime, private Storage where approved, and narrowly scoped Edge Functions.
- **Geospatial:** PostGIS in the dedicated database; spatial operations belong in database functions or trusted server-side code with least privilege.
- **Media:** start with private Supabase Storage if uploads are approved. Cloudinary is deferred; do not duplicate storage providers. Do not store NID media until access, retention, and data-protection decisions are approved.
- **Maps:** Mapbox GL JS is the source-specified Web map candidate, but needs a public client token and a cost/terms decision. No token or account is configured.
- **Payments:** none selected for Web. A future gateway must use a trusted server endpoint and verified callback, never a browser-only success state.

## Frontend architecture

Organize by app shell and product features. Keep components accessible; put typed external-service clients under src/lib; isolate feature-specific state and screens under src/features. Avoid premature state libraries. Add a router only when approved page journeys need one. Validate external input at trust boundaries when feature work starts.

## Backend architecture

Do not add Express/Node as a second service at foundation stage. Supabase Edge Functions use TypeScript and a Deno-compatible runtime and can hold credentials for bounded integrations such as signed media uploads or webhook verification. SQL functions/migrations own transaction-safe rules that require database atomicity. Reassess a dedicated Node API only if sustained background work, unsupported runtime needs, or measured throughput justify its operational cost.

## Data architecture

PostgreSQL is recommended over MongoDB because core ROADIX objects are related and transactional: identities, provider profiles, requests, dispatch attempts, quote versions, approvals, settlements, and reviews. PostGIS supports indexed geography queries. Use UUID keys, constraints, foreign keys, explicit state-transition rules, and audit records. Keep money exact. A full schema is pending product decisions and is not created here.

## Authentication and authorization

The motorist concept supports guest SOS; protected mechanic and admin operations require authenticated identities. Exact Web guest access and sign-in providers are open. If Supabase Auth is approved, use supported password/OAuth methods and keep access rules in RLS plus server-side authorization. Hiding a client button is not authorization. Never expose service-role keys in browser code.

## Realtime and state

Supabase Realtime is an initial candidate for active request state and telemetry. Scope subscriptions to the active request and authorized role; minimize coordinate data and revoke it at closure. Browser background location and reconnect behavior must be validated. Do not promise native-app background tracking. Polling/manual refresh can be an explicit fallback if agreed.

## Security and privacy baseline

- HTTPS in deployed environments.
- Row Level Security on exposed user data; explicit positive policies and least privilege.
- Validate authorization and all input at server/database boundaries.
- Restrict guest access with short-lived unguessable credentials and abuse controls once designed.
- Limit precise coordinates to parties needing them for the active request.
- Keep audit history for sensitive admin actions with a retention limit.
- Use private time-limited media access; no public NID URLs.
- Keep secrets in Supabase project secrets or ignored local environment files.
- Document threat model, retention, and recovery before collecting identity documents.

## API organization

Prefer typed client workflows over a broad custom REST layer initially. Proposed boundaries are create guest request, confirm location, query/accept dispatch offer, advance request state, submit/version quote, approve/decline quote, complete settlement, record review, verify provider, and audit admin override. These are concepts only; no endpoints or RPCs are implemented.

## Failure handling

Model geolocation denial, stale coordinates, no eligible provider, offer timeout, quote revision, request cancellation, duplicate submit, provider offline, network loss, map/provider outage, payment pending/failure, and permission denial. A failure must not silently advance request state.

## Deployment

No host is selected. Vite output can deploy to a static host after routing, headers, CSP, environment, and release process are chosen. Keep local, preview, and production Supabase projects separate.
