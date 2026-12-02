# Tasks

## Complete

- [x] Inspect ROADIX Web folder and preserve Web/Mobile separation.
- [x] Review accessible ROADIX source documents and relevant history.
- [x] Create discovery report, source register, and open questions.
- [x] Choose and scaffold the recommended Web foundation.
- [x] Prepare Antigravity instructions and startup guide.
- [x] Implement front-end-only motorist request-intake prototype with validation unit tests (no backend, maps, geolocation, auth, uploads, dispatch, notifications, or payments).
- [x] Complete Milestone 1: Web design system tokens, self-hosted Plus Jakarta Sans + Inter fonts, reusable UI primitives, ROADIX SVG favicon, Nano Banana editorial artwork, responsive shell, token tests, and 4-viewport visual QA (`375px`, `768px`, `1024px`, `1440px`).
- [x] Complete Milestone 2: Emergency-first homepage (`HeroSection`, `ServiceDiscoverySection` with real 6-category preselection into `MotoristIntakeFlow`, `HowItWorksSection`, `QuoteTransparencySection`), bespoke Nano Banana hero & cutaway assets, WCAG AA verification (`0` failures), and 4-viewport visual QA.
- [x] Complete Milestone 3: Interactive 6-stage synthetic request lifecycle & transparent quote approval/revision demo (`lifecycleModel.ts`, `QuotationLedger.tsx`, `RequestLifecycleDemo.tsx`), handoff from `MotoristIntakeFlow`, unit tests (`12/12`), bespoke Nano Banana precision artwork, WCAG AA verification (`0` failures), and 4-viewport visual QA.
- [x] Complete Phase A (Application Foundation): requirements-to-role matrix (`04_ARCHITECTURE/REQUIREMENTS_ROLE_MATRIX.md`), reproducible SQL/RLS migrations, `react-router` protected routing & role guards, `/login`, `/register`, `/unauthorized`, and shared `AppShell`.
- [x] Provision independent `ROADIX-Web` Supabase project (`qxintplwknofnzdzhqhh`, `ap-southeast-1`), configure `.env.local`, apply & harden 5 SQL/RLS migrations (`phase_a_auth_and_profiles`, `core_roadside_backbone`, `security_and_rls_hardening`, `oauth_profiles_and_onboarding`, `auth_profile_sync_and_linking`), verify triggers/RLS/RPCs against live Postgres, redesign `/` with dark 3D hero, Bento triage, workflow preview, and FAQ, fix PKCE OAuth & recovery flows, install `lucide-react`, add `SlideOver`/`ConfirmDialog`/`ToastProvider`/`UserAvatar`/`Skeleton` primitives, configure Vite 8 code splitting, and connect Motorist, Mechanic, and Admin workspaces to `roadixApi.ts` (`0` mock records).
- [ ] Replace `"ROADIX-Mobile"` placeholder OAuth client IDs for GitHub and Facebook, configure Google OAuth Client ID/Secret, and disable Auth Confirm email / configure custom SMTP in the Supabase Dashboard (`qxintplwknofnzdzhqhh`), then run live authenticated browser end-to-end tests across Google, GitHub, Facebook, Email, Motorist, Mechanic, and Admin sessions.

## Next decisions

- [ ] Approve Web MVP roles and the first motorist journey.
- [ ] Define guest contact, identity, access expiry, and abuse controls.
- [ ] Confirm request states, quote revision, cancellation, and support escalation.
- [ ] Confirm independent Web Supabase owner, region, and budget before account setup.
- [ ] Choose Web payment provider and sandbox.
- [ ] Approve map provider, budget, coverage/geocoding, and location privacy.
- [ ] Decide media storage and NID retention/access before identity intake.
- [ ] Approve brand tokens, Web design references, localization, and accessibility target.
- [ ] Choose hosting and actual milestone dates.

Do not treat the four-week planning file as an approved schedule.
