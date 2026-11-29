# Decisions and Assumptions

## Confirmed from the current task

- ROADIX Web is its own project and must not be merged with ROADIX Mobile.
- Use the existing ROADIX-Web folder.
- Complete discovery before feature implementation.
- Keep unknown requirements marked unknown.
- Do not put credentials or secrets in source or documentation.
- Milestone 2 explicitly includes all 6 breakdown categories in Web Service Discovery and `MotoristIntakeFlow` (`Battery / electrical issue`, `Puncture`, `Overheating / engine failure`, `Fuel`, `Towing`, and `Other mechanical issue`), mapped to the 6 approved semantic colors.
- Milestone 3 demonstrates the post-intake request lifecycle (Stages 1–6) and itemized quotation approval/revision workflow using strictly local synthetic demonstration state. All illustrative provider profiles and BDT quotation examples are visibly labeled synthetic and do not establish real ROADIX pricing, live mechanic availability, tracking, communication, or payment integrations.

## Verified project facts

- C:\Users\aahad\ROADIX-Web existed and was empty before setup.
- C:\Users\aahad\ROADIX-Mobile exists and is a Flutter project; no Mobile source was changed.
- Sources include an academic proposal, Flutter SRS, survey/system-analysis report, capstone presentation, speaking script, and a four-week Website plan.
- The formal SRS is mobile scope; separate materials propose a Web client.
- A ROADIX red mark was present in Mobile assets and matches source presentation/report imagery.

## Recommended technical decisions for this Web workspace

| Decision | Current recommendation | Reason / status |
|---|---|---|
| Web framework | React + TypeScript + Vite | Present in Web proposal/presentation and prior Web requirements |
| CSS | Tailwind CSS 4 through official Vite plugin | Requested candidate and straightforward Vite integration |
| Backend | Dedicated Supabase project | Fits PostgreSQL, Auth, RLS, Realtime, and PostGIS without unnecessary Express service |
| Database | PostgreSQL + PostGIS | Relational request/payment records plus location search |
| Runtime server | No separate Node/Express service initially | Vite uses Node; Edge Functions support bounded server operations |
| Media | None connected; private Supabase Storage candidate | Avoid duplicate services. NID uploads wait on privacy decision |
| Maps | Mapbox GL JS candidate, deferred | Listed in Web-facing sources; needs token, budget/terms, and location policy |
| Payments | No Web provider selected | bKash/Nagad and SSLCommerz conflict |
| Authentication | No flow implemented | Guest SOS and mechanic/admin sign-in need Web scope |
| Repository | Local Git initialized with uncommitted setup baseline | Keeps Web history separate |

These recommendations support the scaffold and are revisable. They are not immutable business decisions.

## Assumptions used only to prepare the foundation

- The Web app will be responsive and mobile-first.
- A local browser shell is useful before product workflows are fully specified.
- Existing ROADIX mark and palette may be used as shared identity references.
- A Web Supabase environment will be provisioned separately from Mobile if a database is approved.

## Cross-project decisions that do not automatically transfer

- Email/password, Google sign-in, and skipping phone OTP were requested in a later Mobile conversation. Web confirmation is pending.
- SSLCommerz sandbox is a later Mobile payment decision. Web provider remains open; older sources specify bKash/Nagad.
- Existing Supabase project IDs, functions, secrets, schema, auth configuration, and deployments belong to Mobile and must not be used or changed by Web.
- A previous Web plan suggested shared backend rules; the current separation requirement governs this setup. A future shared service boundary needs its own architecture decision.

## Unresolved questions

See 00_PROJECT_DISCOVERY/OPEN_QUESTIONS.md.
