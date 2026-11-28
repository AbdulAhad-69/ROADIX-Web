# Changelog

## 2026-12-12

- Discovered ROADIX Web/Mobile boundaries and reviewed accessible ROADIX materials.
- Copied source documents into the Web discovery archive without altering originals.
- Added a visually verified shared ROADIX mark reference.
- Selected React, TypeScript, Vite, Tailwind CSS, and a separate Supabase Web boundary.
- Initialized a static browser foundation; no product workflow or live integration was added.
- Added discovery, product, architecture, stack, asset, Antigravity, and project-management documentation.
- Reviewed current GearOn and Zantrik public sites as inspiration only; no third-party imagery or logos were copied.
- Implemented a front-end-only motorist request-intake prototype (`src/features/motorist-intake/`) with source-supported vehicle types and breakdown categories, manual location description, client-side validation, review step, local preview loading/error/draft-ready states, and unit tests (`tests/motorist-intake-validation.test.ts`). No backend, maps, geolocation, auth, uploads, dispatch, notifications, or payments are connected.
- Completed Milestone 1 (Web Design System, Brand Identity & Responsive Shell): added Tailwind v4 brand and 6 semantic category tokens (`src/index.css`, `src/design-system/tokens.ts`), self-hosted OFL `Plus Jakarta Sans` and `Inter` variable fonts, custom inline SVG icon set and reusable accessible primitives (`src/components/ui/`), bespoke Nano Banana editorial artwork (`src/assets/roadix-dispatch-artwork.webp`), ROADIX SVG favicon (`public/favicon.svg`), removed verified unused Vite starter files, upgraded `MotoristIntakeFlow` and `App` into a responsive desktop/tablet/mobile shell with live draft summary, added design-token unit tests (`tests/design-system-tokens.test.ts`), and verified rendered screenshots across `375px`, `768px`, `1024px`, and `1440px` in headless Chromium.
- Completed Milestone 2 (Emergency-First Home, Service Discovery & Trust Architecture): added `HeroSection`, `ServiceDiscoverySection` (all 6 color-coded services wired with real click-to-preselect state into `MotoristIntakeFlow`), `HowItWorksSection` (contrasting deep Chassis Slate 4-stage flow), `QuoteTransparencySection` (itemized quote approval gate with zero fabricated prices), added `dark` status badge tone for dark bands, integrated two optimized Nano Banana WebP artworks (`roadix-hero-expressway.webp`, `roadix-diagnostics-cutaway.webp`), added `other` breakdown category to `MotoristIntakeFlow`, and verified 6/6 service preselections, 0 WCAG contrast failures, and 4-viewport responsive renders (`375px`, `768px`, `1024px`, `1440px`) in headless Chromium.
