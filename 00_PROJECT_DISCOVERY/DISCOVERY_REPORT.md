# ROADIX Web Project Discovery Report

**Discovery date:** 12 December 2026  
**Workspace selected:** C:\Users\aahad\ROADIX-Web  
**Status:** accessible ROADIX-specific sources reviewed; scope and search limitations are recorded below.

## Executive findings

- The dedicated ROADIX-Web folder existed and was empty before setup. It is the Web workspace used here.
- ROADIX-Mobile is a distinct active Flutter project at C:\Users\aahad\ROADIX-Mobile. It was inspected only for project identity and a visually verified shared logo asset; no mobile project files were edited.
- ROADIX is described in project sources as an emergency-first roadside assistance and mechanic dispatch platform focused on Bangladesh, especially metropolitan Dhaka and connecting routes.
- The proposal and presentation describe a mobile-first responsive website as the first client; the SRS is specifically a Flutter mobile application specification. These are different client scopes.
- The website plan is a four-week proposal that adds a Web workstream alongside Android. It is not a confirmed calendar or committed delivery date.
- A red ROADIX mark is present in the mobile assets and visually matches the mark in the survey report and capstone presentation. A copy is placed in this Web workspace as a shared identity reference.
- No official Web UI kit, logo wordmark file, Web wireframes, or Web source code was found in the inspected ROADIX-Web root. Existing Stitch UI screens are mobile references.

## Accessible conversation and memory sources reviewed

The Codex app exposed recent and paged conversation history. ROADIX-related records located and reviewed included:

- “Remember ROADIX Project” (ChatGPT): broad project history, problem framing, target users, Bangladesh/Dhaka and highway context, emergency types, survey direction, and product vision.
- “Create ROADIX Form Prompt” (ChatGPT): the survey content and user preference to reduce open-ended questions and favor shorter closed-choice responses. This informs future research forms, not application behavior.
- “Create ROADIX requirements specification” (Codex): request for a React, TypeScript, Supabase roadside platform, including guest requests, location, mechanic matching, tracking, quotes/payment, provider workflows, and administration.
- “Set up ROADIX in Antigravity” (Codex): prior advice to keep source material separate from the app workspace and the earlier React-web versus Flutter-mobile conflict.
- “Compile ROADIX sources and prompts” (Codex): later ROADIX Mobile setup request; it records a mobile-only decision to skip phone OTP, consider email/password and Google sign-in, use an SSLCommerz sandbox, and keep development free. These are not silently imposed on ROADIX Web.
- “Inspect ROADIX Edge Function secrets” (Codex): ROADIX Mobile Supabase inspection record. It is treated as mobile history; no secrets were read or copied.
- “Review ROADIX-Mobile project” (Codex): confirms a Flutter application, documentation, and an admin-web folder in Mobile.
- “Rebuild ROADIX Presentation” and “Upgrade ROADIX presentation” (ChatGPT/Codex): presentation history and the available capstone presentation.
- Older ROADIX-related Codex history from September–December 2026 was consulted where available.

Memory lookup found an older ROADIX Antigravity setup note. It explicitly described its layout and platform decision as proposed guidance, not a verified setup. This discovery rechecked actual folders instead of treating old paths as facts.

**Access limits:** app history tools expose summaries and selected turns, not a guaranteed export of every account conversation or attachment. All 342 entries returned by active ChatGPT history were searched; the archived ChatGPT listing returned no records. The accessible Codex history page returned 21 entries. This does not prove there is no deleted, external, or unindexed ROADIX conversation. Memory is not a complete transcript archive. No passwords or credential values were sought or included.

## PC folders and files inspected

### ROADIX Web and Mobile

- C:\Users\aahad\ROADIX-Web: empty before initialization; selected as the Web root.
- C:\Users\aahad\ROADIX-Mobile: top-level project identity and filenames only. It contains Flutter, Android/iOS, assets, Supabase, docs, tests, and local configuration. Secret-bearing .env contents were deliberately not read. No source files were edited.
- C:\Users\aahad\Downloads\stitch_roadix_mobile_ui_flow: folder inventory only. It contains mobile screen flows and a high-contrast mobile design reference; no files were copied into the Web app.

### ROADIX source archive and prior deliverables

- C:\Users\aahad\.codex\.chatgpt-projects\g-p-6acd3e926e84819197b3cf13844a2aea\sources: proposal, SRS, survey/system analysis report, executive presentation, and speaking script. Content was reviewed using text extraction and contact-sheet images.
- C:\Users\aahad\.codex\.chatgpt-projects\g-p-6acd3e926e84819197b3cf13844a2aea\roadix_review_extract: extracted text and images used to inspect the image-heavy report and presentation. Generated extraction files were review aids, not originals.
- C:\Users\aahad\Documents\Codex\2026-11-29\c-users-aahad-roadix-mobile-hey\outputs: ROADIX Website Four-Week Development Plan in DOCX and PDF. DOCX paragraphs and tables were reviewed.
- C:\Users\aahad\Documents\Codex\2026-09-08\referenced-chatgpt-conversation-this-is-an: earlier ROADIX presentation source location found by filename search.
- C:\Users\aahad\Documents\Codex\2026-11-25 and 2026-11-29: ROADIX-Mobile-related task directories; relevant names/context only, not Web source code.

Search scope prioritized Codex project folders, user-root folders named ROADIX, ROADIX-Web, ROADIX-Mobile, the ROADIX Downloads reference folder, and Codex workspaces. Online visual/market references were also checked (see 07_RESEARCH/competitor-research). It did not recursively read unrelated personal documents or scan browser profiles, email, cloud drives, or every disk sector.

## Source findings

### Proposal and presentation

The proposal calls ROADIX “Real-Time On-Demand Roadside Assistance and Smart Mechanic Dispatch Platform.” It identifies unverified provider search, response delays, two-wheeler vulnerability, personal safety, and price disputes as central problems. It positions a browser-based mobile-first Web app as the initial client and native apps as a later phase.

The sources describe three roles: motorist, field mechanic, and operations dispatcher. Proposed capabilities include guest SOS, browser geolocation/manual pin adjustment, vehicle/fault selection and optional photos, a 5 km initial search, ranked dispatch, live tracking, explicit quotation approval, payment/cash records, NID vetting, provider availability, and an operations radar/override queue. These are requirements, not implemented features.

The presentation describes React, TypeScript, Vite, Tailwind, Supabase, PostgreSQL/PostGIS, Mapbox, and Cloudinary. Its proposed matching weights are proximity 40%, specialization 25%, trust/rating 15%, and availability/performance 20%. The source does not define score normalization or tie-breaking.

### SRS

The formal SRS title and front matter identify it as a Flutter cross-platform mobile application. Its requirements cover motorist, mechanic, dispatch engine, and admin responsibilities. It specifies a 5 km initial search radius, 2.5 km expansions, a 45-second mechanic acceptance timeout, two-second telemetry interval, and less than 300 ms telemetry target. It also includes device hardware, native notifications, and navigation requirements that do not automatically transfer to browser Web.

The SRS lists PostgreSQL 15/PostGIS and Supabase Auth/RLS/Realtime, Mapbox, Cloudinary, and bKash/Nagad sandboxes. Quantitative targets such as 1.5-second launch and 99.5% uptime require Web-specific feasibility and measurement review before becoming acceptance criteria.

### Survey/system analysis and brand evidence

The report contact sheet shows a sample count of 50 and summarizes respondent and mechanic data. It reports indicators including 66% active commuters, 28% workshop units, 6% UI evaluators, breakdown categories, arrival-time ranges, and adoption blockers. These are the report’s stated sample results; raw responses and a full statistical methodology review were not found.

The report documents a motorist interface and dispatch scope. Its imagery identifies a red ROADIX mark and a white/light surface with dark slate and red accents. The report also includes a QR code and respondent/identity content; those page images were not copied into Web assets.

### Four-week Website plan

The plan proposes a four-week window for a browser client with motorist, mechanic, and operations journeys. It says dates and contributor allocations are assumptions, recommends confirming framework/backend boundaries and ownership, and asks that maps, dispatch, verification, tracking, or payments be labelled simulated when not live. It suggests coordinating interfaces with Android. This initialization keeps Web project management and environments independent; shared product/API rules require a separate decision.

## Confirmed, conflicting, and recommended information

### Confirmed by sources

- ROADIX is an emergency roadside assistance platform concept for Bangladesh.
- Motorists, mechanics/service providers, and administrators/dispatchers are the named groups.
- Sources intend rapid guest SOS, location-aware matching, provider verification, live status, transparent quotes, and operations oversight.
- The formal SRS is mobile/Flutter scope. Separate presentation/proposal materials describe a Web client.
- The provided ROADIX mark is a red symbol and can be referenced in the Web workspace.

### Conflicts

- Web proposal/presentation versus Flutter mobile SRS: different client artifacts and scope; do not combine their implementation constraints.
- Older proposal/SRS mention bKash/Nagad; later Mobile history specifies SSLCommerz sandbox. Web payment provider is undecided.
- The Website plan suggests a shared backend contract, while the current user instruction requires independent Web and Mobile projects. Shared implementation/service/database is not assumed.
- Older source documents list Node/Express or Node v20, while presentation/SRS also rely on Supabase services. The Web recommendation selects one initial boundary and documents the alternative.
- A four-week Web plan and a 12-week capstone schedule are different source proposals; neither is a confirmed schedule for this independent Web project.

### Recommendations, not confirmed product decisions

- Use React/TypeScript, Vite, Tailwind, and a dedicated Supabase project for this Web workstream.
- Use PostgreSQL/PostGIS for relational records and spatial search; do not use MongoDB for the core transactional domain.
- Start without a separate Express server. Use Supabase services and bounded Edge Functions; reassess if measured workloads require another service.
- Prefer private Supabase Storage for initial media; defer Cloudinary until transformation needs and sensitive NID handling are approved.
- Do not implement product flows until Web-specific acceptance criteria and integration choices are agreed.

## Existing assets and documents

Original source files were copied unchanged into 00_PROJECT_DISCOVERY/source_materials. Original locations are listed in SOURCE_REGISTER.md. The only copied image is the ROADIX red mark at 02_BRANDING_AND_ASSETS/logos/roadix-mark.png; it came from Mobile assets and visually matches the survey/presentation mark. No Mobile source code, backend functions, schema, screenshots, or secrets were copied.

The Stitch folder provides mobile screen-flow HTML and design notes; it is a mobile-only reference, not approved Web wireframing. No Web-specific wireframe or brand font file was found.

## Unknowns and verification limits

Web launch geography, role/auth rules, guest SOS access model, provider availability, payment, map/geocoding provider and budget, media retention/privacy, support process, availability promise, hosting, and ownership remain unknown. See OPEN_QUESTIONS.md.

This report confirms the accessible files/history listed above. It does not claim a complete inventory of every personal folder, deleted/archived conversation, or external account. Original source materials were not modified. Raw survey responses and primary image licenses were unavailable.
