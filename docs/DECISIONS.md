# ROADIX Web — Design & Architecture Decisions

## 1. Typography System (Trustworthy Automotive Identity)

- **Display / Headings (`--font-display`):** Self-hosted `@fontsource-variable/plus-jakarta-sans` (`Plus Jakarta Sans Variable`), chosen for humanist geometric confidence, clear x-height, and friendly authority suitable for motorists under roadside stress.
- **Body / Controls (`--font-sans`):** Self-hosted `@fontsource-variable/dm-sans` (`DM Sans Variable`), selected for crisp UI legibility across dense mobile forms, labels, error states, and itemized BDT quotes.
- **Technical / Tabular (`--font-mono`):** Self-hosted `@fontsource/ibm-plex-mono` (`400`/`500`/`600`), reserved strictly for tabular live Dhaka BST time, BDT amounts, coordinates, and reference codes.

## 2. Concentric Border Radius System

Nested rounded containers follow the geometric rule `R_inner = max(7px, R_outer - border - padding)`:

| Tier | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| **Control / Input** | `--radius`, `--radius-control` | `0.75rem` (`12px`) | Buttons, form fields, segmented control shells |
| **Control Inner** | `--radius-control-inner` | `0.4375rem` (`7px`) | Active pills inside `12px` / `1px` border / `4px` padded switchers (`12 - 1 - 4 = 7px`) |
| **Micro / Icon Well** | `--radius-micro` | `0.5rem` (`8px`) | Compact icon medallions inside buttons and selectors |
| **Card Inset** | `--radius-card-inset-sm` | `0.6875rem` (`11px`) | Inset step tabs & summary rows inside `16px` cards (`16 - 1 - 4 = 11px`) |
| **Standard Card** | `--radius-card` | `1rem` (`16px`) | Service cards, guarantee columns, SOS step cards |
| **Feature Panel** | `--radius-panel` | `1.25rem` (`20px`) | Auth form shell, explainer theater frame, featured cards |
| **Viewport Shell** | `--radius-shell` | `1.5rem` (`24px`) | Main desktop viewport canvas & Auth split shell |
| **Pill** | `--radius-pill` | `9999px` | Compact status badges & trust chips |

## 3. Depth, Shadows & Controlled Frosted Blur

- Elevation relies on Navy-tinted soft shadows (`--shadow-soft-xs` through `--shadow-soft-lg`, `--shadow-ambient-navy`, and `--shadow-red-cta`) paired with subtle `#DCE4F0` borders rather than heavy opaque drop shadows.
- `.surface-frosted` (`backdrop-filter: blur(12px)`) is applied strictly to floating overlays (Hero trust bar, Hero 3-step strip, map zoom controls, toasts, and explainer callouts) so foreground text contrast remains high everywhere.

## 4. Selective Motion & Emergency-First Rule

- **Zero-delay emergency actions:** Emergency CTAs (`Request Roadside Help`, `Get Help Now`, `Send Help Request Now`) never use magnetic pull or hold-to-confirm friction.
- **Purposeful micro-interactions:** Non-critical controls and live displays use subtle `MagneticWrap`, `SquashToggleWrap`, `OdometerText`, `AnimatedCheckmark`, `MapSkeletonHandoff`, `ButtonProgressFill`, and stacked toast progress bars — all disabled or simplified under `prefers-reduced-motion: reduce`.
- **Reliable reveals:** Scroll reveals use `viewport={{ once: true, amount: "some" }}` so tall sections never stall at `opacity: 0`.

## 5. SRS Alignment vs. Web Architecture Boundaries

- Authoritative functional domain (`Roadix SRS.pdf`): breakdown categories, 5 km rescue workflow, sequential mechanic lifecycle (`requested` → `completed` / `escalated_towing`), mandatory itemized BDT quote approval gate, and cash/sandbox checkout architecture.
- **Web Boundary:** Unlike the mobile cold-start SOS assumption in `Roadix SRS.pdf`, ROADIX Web enforces **authenticated-only SOS** (`service_requests.motorist_id NOT NULL` via Better Auth + `requireSession()`), stores only verified server-side PostgreSQL data (zero fabricated live GPS/ETA telemetry), and keeps `src/server/` strictly server-only.
