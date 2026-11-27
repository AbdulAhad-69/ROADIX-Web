# Google Antigravity Startup Guide

This guide prepares the existing ROADIX Web workspace for incremental development. The IDE was found in Windows Start Apps on this PC, and Node.js, npm, and Git are already installed.

## 1. Environment preparation

### Software on this PC

- Google Antigravity and Antigravity IDE are listed in Windows Start Apps.
- Node.js v26.13.1 LTS is installed.
- npm v11.20.0 is installed.
- Git 2.54.0 is installed.
- Docker and Supabase CLI are not required for the current static shell. Add them only when local database/functions work is scheduled.

On a new PC, install the current Node.js LTS Windows installer from https://nodejs.org/en/download/ and Git from https://git-scm.com/download/win. Restart the terminal after installation and check node --version, npm --version, and git --version. Vite's current guide lists the supported Node minimum; verify it before upgrading.

No extra extension is needed to open and build this project. Use Antigravity's built-in terminal and Git support. Optional extensions should be added only for an approved need.

### Folder and dependencies

The workspace root is:

    C:\Users\aahad\ROADIX-Web

Do not open C:\Users\aahad\ROADIX-Mobile for Web work. From the ROADIX-Web folder, install dependencies with npm install. Start the local site with npm run dev and open the local address printed in the terminal. Stop the server with Ctrl+C.

The lockfile pins the installed dependency tree. Do not delete package-lock.json or switch package managers without an approved migration.

### Environment variables

The app does not need credentials to render. If a separate ROADIX Web Supabase project is later approved:

1. Copy .env.example to .env in C:\Users\aahad\ROADIX-Web.
2. Add only the Web project's URL and publishable key to the VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY fields.
3. Keep the service-role key, database password, OAuth client secret, payment credentials, and Cloudinary API secret out of all VITE_ variables and source files.
4. Keep .env local and untracked. .gitignore excludes it.

No Supabase project, map token, payment gateway, media service, or OAuth provider is configured in this foundation.

## 2. Open ROADIX in Antigravity

1. Start Google Antigravity from the Windows Start menu.
2. Choose Open Folder or the equivalent workspace-open action.
3. Select exactly C:\Users\aahad\ROADIX-Web.
4. Confirm the file tree shows README.md, AGENTS.md, 00_PROJECT_DISCOVERY, 01_DOCUMENTATION, 05_DEVELOPMENT, and 06_ANTIGRAVITY.
5. Open the built-in terminal and confirm its current directory is C:\Users\aahad\ROADIX-Web before running commands.

Antigravity's workspace rules documentation says it discovers AGENTS.md/GEMINI.md at the workspace and parent/repository levels. This root AGENTS.md points the agent at the project's detailed instructions. Still explicitly ask the agent to read the documentation listed there; do not rely on hidden conversation memory.

## 3. Supply project context

Before the first code task, open these files or ask the agent to read them:

1. 00_PROJECT_DISCOVERY/DISCOVERY_REPORT.md
2. 00_PROJECT_DISCOVERY/OPEN_QUESTIONS.md
3. 01_DOCUMENTATION/PROJECT_OVERVIEW.md
4. 01_DOCUMENTATION/PRODUCT_REQUIREMENTS.md
5. 01_DOCUMENTATION/FEATURE_SPECIFICATION.md
6. 01_DOCUMENTATION/DESIGN_SYSTEM.md
7. 01_DOCUMENTATION/TECHNICAL_ARCHITECTURE.md
8. 01_DOCUMENTATION/TECH_STACK_DECISION.md
9. 01_DOCUMENTATION/DECISIONS_AND_ASSUMPTIONS.md
10. 06_ANTIGRAVITY/MASTER_PROJECT_INSTRUCTIONS.md

For a focused feature, also read related open questions and source material. Treat copied source files as read-only references. Separate the Flutter/mobile SRS constraints from Web acceptance criteria.

## 4. AI agent instructions

Antigravity should follow root AGENTS.md on every task and use 06_ANTIGRAVITY/MASTER_PROJECT_INSTRUCTIONS.md as its full project brief. Keep the initial prompt in the next section as an inspection-only task. It must not generate the whole product or infer unresolved requirements.

Use source documents and product requirements for evidence. Use TECH_STACK_DECISION.md for the initial technology baseline. Use DESIGN_SYSTEM.md for provisional visual rules and clearly note that the brand is awaiting final approval.

## 5. Recommended development workflow

1. Read project context and the relevant source of truth.
2. Confirm the requested feature and measurable acceptance conditions.
3. Inspect the existing code, dependencies, callers, and current Git changes.
4. Plan a small implementation in clear stages and identify security/privacy boundaries.
5. Implement only the agreed scope.
6. Run the relevant lint, build, and tests; do not claim live services work unless they were safely exercised against a designated test environment.
7. Inspect the UI at the intended viewport and fix issues.
8. Update affected requirements, architecture notes, and CHANGELOG.md.
9. Summarize changed files, actual checks, unresolved issues, and next step.

Never deploy, touch Mobile infrastructure, send live notifications, or create real payments from a local task. Ask before any action that changes a remote database or service.

## 6. First development session checklist

- [ ] Open C:\Users\aahad\ROADIX-Web in Antigravity.
- [ ] Confirm the open folder is ROADIX-Web, not ROADIX-Mobile.
- [ ] Ask the agent to read AGENTS.md and the ten context documents above.
- [ ] Ask for a source-grounded summary of scope, conflicts, and open decisions.
- [ ] Run npm install if dependencies are not present.
- [ ] Run npm run lint and npm run build.
- [ ] Run npm run dev and view the static foundation screen.
- [ ] Review OPEN_QUESTIONS.md and decide the Web MVP scope before requesting a user flow.
- [ ] Keep .env blank/uncreated until a separate Web backend is approved.
- [ ] After agreeing the product decisions, request one thin first journey, with acceptance criteria and failure states.

### First prompt to paste into Antigravity

> You are starting in the ROADIX Web project. First inspect and report; do not edit or generate an application feature yet.
>
> Read AGENTS.md, 00_PROJECT_DISCOVERY/DISCOVERY_REPORT.md, 00_PROJECT_DISCOVERY/OPEN_QUESTIONS.md, all relevant files in 01_DOCUMENTATION, and 06_ANTIGRAVITY/MASTER_PROJECT_INSTRUCTIONS.md. Then inspect the current Web source files, package scripts, Git status, and runnable foundation.
>
> Treat the copied source documents as read-only. Keep ROADIX Web separate from ROADIX Mobile. Do not reuse Mobile code, credentials, schema, Supabase project, or release plan. Do not create mock integrations, infer missing product rules, or implement speculative features.
>
> Return: (1) a concise confirmed Web product summary, (2) conflicts between Web materials and the mobile SRS or later Mobile decisions, (3) the open product decisions that block the first user journey, (4) the current foundation and exact checks you ran, and (5) a proposed small first milestone with acceptance criteria. Do not modify files during this first review.

After the review, resolve the Web scope questions. Then ask Antigravity to implement only the approved first milestone.

## Official Antigravity references

- Getting Started: https://antigravity.google/docs/getting-started/
- Rules and workspace discovery: https://antigravity.google/docs/rules/
- Node/Vite compatibility: https://vite.dev/guide/
