# Open Questions

These decisions are intentionally open. Local foundation work can proceed without guessing.

## Product and scope

1. Is the Web MVP motorist-only, or should mechanic and operations dashboards ship in the same first release?
2. Is the launch service area metropolitan Dhaka only, Dhaka plus highways, or broader Bangladesh? What service coverage is actually available?
3. Should guest SOS remain usable without an account from start to finish? What contact details are required, and how are guest requests authenticated and expired?
4. Which vehicle/fault categories and towing escalation options should Web support?
5. What request states, cancellation rules, dispute handling, and support contacts are approved?
6. Are the 5 km radius, 2.5 km expansion, 45-second timeout, matching weights, and two-second updates Web MVP requirements or capstone targets to validate?

## Identity and trust

7. Should Web mechanics/admins use email/password, Google sign-in, or both? Should email confirmation be required?
8. Are customer accounts needed, or is guest request access sufficient?
9. Who reviews technician NID/workshop submissions, and what documents may be retained, for how long, and by whom?
10. What operational roles and admin permission boundaries are required?

## Integrations and data

11. Which payment provider is approved for Web: bKash/Nagad (proposal/SRS) or SSLCommerz sandbox (later Mobile history)? Must cash be recorded?
12. Is Mapbox approved for browser maps, directions, geocoding, and current budget/terms?
13. Does Web need Cloudinary, or should first uploads use private Supabase Storage? NID media must not be public.
14. Confirm the independent ROADIX Web Supabase project, region, free-tier limits, and owner. Do not reuse Mobile credentials or modify Mobile infrastructure.
15. If Web and Mobile later share business records, what system is authoritative and what API/schema contract governs that? Separate source projects alone do not imply separate production platforms.
16. Which notification/email service, if any, is needed beyond Supabase Auth emails?
17. What are expected traffic, retention, availability, and backup targets?

## Design, delivery, and operations

18. Approve the final ROADIX wordmark, exact colors, typeface, and whether role workspaces use different themes.
19. Who are Web contributors/reviewers, and what are the actual dates and milestones? The copied four-week schedule is only a proposal.
20. Which hosting environment and deployment workflow should be used?
21. What accessibility target and supported browser/device matrix should be contractual?
22. What localization is required (Bangla/English), and which currency, number, and date conventions should the interface use?
