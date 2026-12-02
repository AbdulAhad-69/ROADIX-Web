# Technical Architecture

**Status:** Connected Web application running against the independent `ROADIX-Web` Supabase project (`qxintplwknofnzdzhqhh`, `ap-southeast-1`, PostgreSQL `17.12`); `.env.local` holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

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

Organize by app shell, route-split lazy chunks (`App.tsx` + `vite.config.ts` Rolldown `codeSplitting`), and product features (`src/features/home/`, `src/features/auth/`, `src/features/workspace/`, `src/features/app-data/`). Route with `react-router` across `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/unauthorized`, and protected role namespaces `/app`, `/app/motorist/*`, `/app/mechanic/*`, and `/app/admin/*`. Keep typed external-service clients under `src/lib` and `src/features/app-data/`. Validate all form inputs at client trust boundaries and enforce authorization at the database layer.

## Authentication and authorization

Public homepage (`AppEntryPage`, `HomeBentoSection`, `HomeWorkflowPreview`, `HomeFaqSection`) remains accessible on `/`. Protected workspaces use `@supabase/supabase-js` with explicit `flowType: 'pkce'`, `detectSessionInUrl: false` (deterministic single-pass exchange in `/auth/callback` and `/reset-password`), deduplicated `/auth/v1/settings` checks, session validation via `getUser()`, and Google/GitHub/Facebook OAuth + password recovery wired to `public.profiles`, `public.mechanic_profiles`, and `public.admin_audit_logs` (`supabase/migrations/202612130001_phase_a_auth_and_profiles.sql` through `202612130005_auth_profile_sync_and_linking.sql`). `ProtectedRoute` and `RoleRedirect` enforce session and role guards on the router, while PostgreSQL `handle_new_user()`, `handle_user_updated()`, `ensure_user_profile()`, column-guard triggers, `FORCE ROW LEVEL SECURITY`, `public.submit_mechanic_onboarding()`, and `public.admin_review_mechanic()` ensure clients can never self-grant `admin` or verified `mechanic` privileges. Service-role keys are strictly excluded from browser code (`VITE_*` holds only public URL and publishable key).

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
