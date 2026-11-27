# Design System

## Brand status

The sources establish a red ROADIX mark and the phrase “Help when the road doesn't.” The mark is copied to 02_BRANDING_AND_ASSETS/logos/roadix-mark.png. The exact wordmark, licensing/ownership statement, font, and official token file were not found.

The following are **working Web recommendations**, not a fully approved identity:

- Brand red: #DC2626, from the Motorist Emergency palette in the ROADIX SRS.
- Deep slate: #0F172A.
- White surface: #F8FAFC.
- Borders: #E2E8F0.
- Warning/operations amber: #D97706, present in the SRS mechanic palette.
- Operations blue: #2563EB, present in the SRS operations palette.

The SRS assigns different themes to mobile roles. Reuse red/slate/white as shared brand guidance only. Do not implement separate Web role themes until mechanic/admin needs are approved. Validate contrast in real UI.

## Typography

Milestone 1 implements the approved self-hosted offline typography pairing via OFL-1.1 Fontsource variable packages (`@fontsource-variable/plus-jakarta-sans` and `@fontsource-variable/inter`), bundled locally into Vite build assets with zero external font CDN calls:

- Headings & display: `Plus Jakarta Sans Variable` (`--font-display`) with tight editorial tracking and balanced wrapping.
- Body & UI: `Inter Variable` (`--font-sans`) with `tabular-nums` for counters, timers, distances, and currency figures.

## Semantic service category palette (M1 implemented)

Defined in `src/index.css` (`@theme`) and `src/design-system/tokens.ts` with WCAG AA-verified tint/ink pairs while reserving Caliper Crimson (`#DC2626`) for emergency emphasis and primary CTAs:

- Battery / Electrical: Amber `#D97706` (`#92400E` ink on `#FFFBEB`)
- Flat Tire / Puncture: Cobalt `#2563EB` (`#1D4ED8` ink on `#EFF6FF`)
- Engine / Overheating: Crimson `#DC2626` (`#B91C1C` ink on `#FEF2F2`)
- Out of Fuel: Emerald `#059669` (`#047857` ink on `#ECFDF5`)
- Towing / Recovery: Indigo `#4F46E5` (`#4338CA` ink on `#EEF2FF`)
- Other Issue: Teal `#0D9488` (`#0F766E` ink on `#F0FDFA`)

## Layout and responsive behavior

- Design phone-first because a roadside motorist may be using a small screen, then expand for tablet and desktop.
- Keep emergency tasks prominent, short, and recoverable.
- Use clear hierarchy, predictable spacing, generous controls, and plain language.
- Preserve important actions at thumb reach without fixed overlays that obscure content or browser controls.
- Use responsive layouts rather than a fixed mobile canvas.
- SRS breakpoints (<600, 600–1024, >1024 dp) are reference points, not locked Web breakpoints.
- Show loading, empty, success, error, no-network, location-denied, no-match, and expired states.

## Components

As features are approved, build reusable accessible components for buttons, fields, cards, status indicators, dialogs, location confirmation, request summaries, quotes, and navigation. Prefer semantic HTML and native form validation. Avoid creating a component library ahead of real use.

## Accessibility

- Use semantic landmarks and headings, keyboard operation, visible focus, descriptive labels, status announcements, and reduced-motion support.
- Never use color as the sole state signal.
- Recommended target is WCAG 2.2 AA for the responsive Web client; confirm before making it contractual.
- The 48×48 dp SRS target is a useful minimum reference for emergency touch tasks.
- Error messages must identify the field and recovery step. Preserve form state on correctable errors.

## Imagery and maps

Use authentic ROADIX identity assets. Do not use another company's logo as ROADIX branding. Do not download stock assets merely to fill folders. Maps, provider photos, user photos, and live location are product data/integrations, not decoration; label simulation clearly.

## Current foundation (Milestone 1)

Milestone 1 implements the Tailwind v4 token system (`src/index.css`, `src/design-system/tokens.ts`), reusable accessible UI primitives (`src/components/ui/`), bespoke ROADIX SVG favicon (`public/favicon.svg`), optimized Nano Banana editorial artwork (`src/assets/roadix-dispatch-artwork.webp`), and a responsive desktop/tablet/mobile application shell hosting the 3-step motorist intake prototype. Full multi-section landing page and post-intake journeys are scheduled for later milestones.
