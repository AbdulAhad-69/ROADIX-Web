# ROADIX Web

A responsive web workstream for ROADIX, a Dhaka-focused roadside assistance platform concept. This workspace is initialized for incremental development; it does not yet implement customer, mechanic, or operations workflows.

## Start here

1. Read 00_PROJECT_DISCOVERY/DISCOVERY_REPORT.md.
2. Read the product, architecture, design, and technology decisions in 01_DOCUMENTATION.
3. Follow 06_ANTIGRAVITY/ANTIGRAVITY_STARTUP_GUIDE.md.
4. In Antigravity, open this folder: C:\Users\aahad\ROADIX-Web.

The web project is independent from C:\Users\aahad\ROADIX-Mobile. Source PDFs and plans copied into 00_PROJECT_DISCOVERY/source_materials are references, not a merge of the projects.

## Current foundation

The browser app uses React 19, TypeScript, Vite 8, Tailwind CSS 4, self-hosted `Plus Jakarta Sans` and `Inter` fonts, and the Supabase JavaScript client package. It currently provides the Milestone 1 design system, Milestone 2 emergency-first homepage (hero with 999 safety distinction, 6 color-coded interactive service discovery cards wired to real preselection, 4-stage workflow overview, transparent quote approval standard), the 3-step local motorist request-intake prototype, and the Milestone 3 interactive 6-stage synthetic request lifecycle and quotation approval/revision demonstration. Supabase, maps, geolocation, uploads, dispatch, sign-in, notifications, and payments are not configured or connected.

## Local development

Requirements and exact steps are in 06_ANTIGRAVITY/ANTIGRAVITY_STARTUP_GUIDE.md. In short: install Node.js LTS and Git, run npm install, then run npm run dev. The .env file is optional and is only needed after a separate Web backend is approved.

Do not put service secrets in browser variables. Only public Supabase URL/publishable key belong in VITE_ variables.
