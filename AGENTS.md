# ROADIX Web workspace instructions

ROADIX Web is a separate browser client project. Do not edit or import application source from ROADIX Mobile. Shared product rules may be reused only when a source is recorded; keep repositories, environments, credentials, releases, and project plans separate.

Before an implementation task, read:
1. 00_PROJECT_DISCOVERY/DISCOVERY_REPORT.md
2. 01_DOCUMENTATION/PROJECT_OVERVIEW.md
3. 01_DOCUMENTATION/PRODUCT_REQUIREMENTS.md
4. 01_DOCUMENTATION/DECISIONS_AND_ASSUMPTIONS.md
5. 01_DOCUMENTATION/TECHNICAL_ARCHITECTURE.md
6. 01_DOCUMENTATION/TECH_STACK_DECISION.md
7. 06_ANTIGRAVITY/MASTER_PROJECT_INSTRUCTIONS.md
Then read the feature specification and affected source files.

Treat user-provided source documents in 00_PROJECT_DISCOVERY/source_materials as read-only references. Do not treat mobile-only requirements as web requirements without recording a decision. Unknowns stay unknown; do not invent product behavior or integrations.

Use React, TypeScript, Vite, Tailwind CSS, and the independent ROADIX Web Supabase project described in the documentation. Keep secrets out of browser code, Git, logs, screenshots, and reports. Never put Supabase service-role keys or Cloudinary secrets in VITE_ variables. Do not connect to or change ROADIX Mobile infrastructure.

Work in small, reviewable changes. Inspect current files before edits. For each task, state acceptance checks, implement only the approved scope, run relevant checks, inspect failures, and update documentation and the changelog. Do not claim checks passed unless executed. Do not deploy, change remote data/schema, send live notifications, or charge real payments as part of local development.

Accessibility, responsive layouts, privacy, data minimization, authorization, and honest demo labels are requirements. Use synthetic data for demos.
