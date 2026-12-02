# Technology Stack Decision

**Decision for the initial Web foundation:** React + TypeScript + Vite + Tailwind CSS 4, with a dedicated Supabase project for backend capabilities. PostgreSQL/PostGIS is recommended. Keep Mapbox deferred until credentials, budget, and browser behavior are approved. Use Supabase private Storage as the initial media candidate; defer Cloudinary. Do not build a separate Express server at the outset.

## Stack

| Layer | Selection | Reason |
|---|---|---|
| UI | React 19, TypeScript | Web-specific sources already select React/TypeScript; typed feature boundaries suit this multi-role client |
| Routing | `react-router` v8.5.4 (MIT) | Client-side public landing, auth screens, unauthorized boundary, and protected `/app/*` role workspaces |
| Build/dev server | Vite 8 | Fast local development and production bundling; official React TypeScript template |
| Styling | Tailwind CSS 4 through @tailwindcss/vite | Requested candidate and official Vite integration |
| Typography | `@fontsource-variable/plus-jakarta-sans` + `@fontsource-variable/inter` (OFL-1.1) | Approved offline self-hosted heading/body font pairing bundled as local `.woff2` assets (zero CDN or tracking dependency) |
| Package manager | npm | Already installed; package-lock supports reproducible install |
| Local runtime | Node.js 26 LTS on this PC | Observed v26.13.1 LTS, npm 11.20.0; recheck current LTS on new machines |
| Backend services | Supabase, independent Web project | PostgreSQL, Auth, Realtime, RLS, PostGIS, and bounded Edge Functions in one platform |
| Database | PostgreSQL + PostGIS | Related request/quote/payment records plus spatial search |
| Media | Supabase private Storage candidate | Avoid second provider until transformations/CDN needs justify it; no upload implemented |
| Maps | Mapbox GL JS candidate | Named in project sources and has browser GL JS support; deferred for account, cost/terms, and design decision |
| Hosting | Not selected | Needs owner, domain, availability/budget, routing, headers, and release decision |

## Frontend comparison

### React and alternatives

React is retained because the ROADIX Web proposal/presentation and prior Web requirements use React. Vue, Svelte, and Angular are valid but no documented Web constraint demonstrates a benefit that justifies changing direction. Flutter is the formal SRS client, but it describes Mobile; it is not selected for this Web project.

### TypeScript and JavaScript

TypeScript is selected because Web materials already call for it. Typed request, state, quote, and role boundaries reduce accidental data-shape mistakes. JavaScript is simpler for a tiny brochure page, but the intended multi-role client and service contracts benefit from explicit types. Keep types practical and validate at runtime where trust boundaries require it.

### Tailwind and conventional CSS

Tailwind CSS is selected because it was a requested candidate and official Vite integration is available. Use semantic components and a small token system. Conventional CSS remains appropriate for global base rules, complex states, and responsive details. Do not add a second styling framework.

## Backend comparison

The proposal lists Node/Express, while the presentation/SRS describe Supabase-managed services and functions. A separate Express service would add deployment, authentication boundary, secret store, and operational burden. Supabase is the simpler initial backend because the requirements include relational data, PostGIS, Auth/RLS, and Realtime. Supabase Edge Functions use TypeScript on a Deno-compatible runtime; a separate Node Express server is not needed at the start.

Node is still used for Vite and npm. Reassess a dedicated Node API for durable long-running jobs, unsupported native libraries, or measured throughput beyond Edge Function limits.

## Database comparison

PostgreSQL/PostGIS is selected over MongoDB. Core objects have relationships and transaction-sensitive state changes (request, provider assignment, quote approval, settlement), while dispatch requires spatial filtering/indexing. The proposal itself selects PostgreSQL/PostGIS over MongoDB. Document flexibility is not a reason to weaken relational invariants here.

## Media comparison

No media integration is implemented. Supabase Storage is the initial candidate to reduce services and can be configured with private access. Cloudinary is deferred despite its appearance in source documents; adopt it only if transformations/CDN needs justify the extra provider. Never expose a Cloudinary API secret or store sensitive identity documents in public browser uploads. NID retention and review rules must be decided first.

## Maps and payments

Mapbox is listed in Web-facing sources, but token, plan, cost, domain restrictions, geocoding, and route terms are unverified. Keep its package/token out until approved. Payment sources conflict: older materials specify bKash/Nagad; a later Mobile conversation specifies SSLCommerz sandbox. No Web provider is selected.

## Advantages and tradeoffs

**Advantages:** one typed Web stack, strong official documentation, one backend boundary, relational integrity plus spatial support, incremental local development, and no service-role secret in browser.

**Tradeoffs:** Supabase creates platform dependency; browser location/tracking differ from native capability; RLS/SQL functions require careful review; Edge Functions are not universal durable workers; maps/payment/media introduce cost and vendor terms.

## Installation requirements

- Google Antigravity IDE: found in Windows Start Apps on this PC.
- Node.js: this PC has v26.13.1 LTS; official installer recommends the Windows MSI for typical system-wide setup.
- npm: this PC has v11.20.0.
- Git: this PC has Git 2.54.0.
- Docker: needed only for local Supabase/Edge Function runtime; not needed for current front-end shell.
- Supabase CLI: install when database migrations or local Supabase work is scheduled.
- Google OAuth, Mapbox, payment, and media credentials: none needed for current static foundation.

## Observed versions at initialization

Observed 12 Dec 2026: React 19.3.1, Vite 8.4.2, Tailwind CSS 4.3.5, Supabase JS 2.120.0, TypeScript 7.0.2, React plugin 6.3.1, Node.js 26.13.1 LTS, npm 11.20.0, and Git 2.54.0. Exact package resolutions are in package-lock.json. Recheck versions when creating future environments.

## Official documentation used

- React versions: https://react.dev/versions
- Vite guide and Node requirements: https://vite.dev/guide/
- Tailwind CSS Vite plugin: https://tailwindcss.com/docs/installation/using-vite
- Node releases and support: https://nodejs.org/en/about/previous-releases
- Google Antigravity Getting Started: https://antigravity.google/docs/getting-started/
- Antigravity workspace rules: https://antigravity.google/docs/rules/
- Supabase PostGIS: https://supabase.com/docs/guides/database/extensions/postgis
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase Google sign-in: https://supabase.com/docs/guides/auth/social-login/auth-google
- Cloudinary Upload API security: https://cloudinary.com/documentation/image_upload_api_reference
- Mapbox GL JS setup: https://docs.mapbox.com/mapbox-gl-js/guides/get-started/

Research checked 12 Dec 2026. Recheck compatibility, release status, and pricing when selecting external integrations.
