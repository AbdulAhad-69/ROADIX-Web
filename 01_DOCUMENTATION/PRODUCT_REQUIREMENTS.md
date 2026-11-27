# Product Requirements

**Status:** source-derived working baseline for ROADIX Web; Web acceptance criteria require product review.

## Product context

ROADIX is a Bangladesh roadside assistance concept. The problem, roles, location matching, provider verification, transparent quotes, live status, and operations oversight are consistently described across the proposal, SRS, survey report, presentation, and Web plan. The detailed SRS is Flutter mobile scope; browser requirements here are limited to concepts that plausibly transfer across clients.

## Functional requirements

### Motorist

- **M-WEB-01, high, source-derived:** provide a clear entry to begin a roadside assistance request. Sources call for low-friction SOS without an initial login barrier.
- **M-WEB-02, high, recommended:** request browser geolocation with a clear purpose and explain how to continue if permission is denied or accuracy is poor.
- **M-WEB-03, high, source-derived:** allow the motorist to confirm or adjust the incident location on a map or a defined manual alternative.
- **M-WEB-04, high, source-derived:** capture vehicle class and breakdown/service category. Sources include passenger car, motorcycle, light commercial vehicle, battery/electrical issue, puncture, overheating/engine failure, fuel, and towing.
- **M-WEB-05, medium, source-derived:** allow optional diagnostic photos if media policy, file limits, and privacy handling are defined.
- **M-WEB-06, high, source-derived:** display request states, assigned provider details, and arrival information. Live tracking is a source goal; provider, update frequency, browser permission, cost, and feasibility require validation.
- **M-WEB-07, high, source-derived:** present an itemized provider quote and require approval of the current quote before repair work begins.
- **M-WEB-08, unresolved:** record settlement/payment outcome. Sources conflict on payment providers; wait for a Web decision.
- **M-WEB-09, medium, source-derived:** offer post-service rating/feedback if review rules and abuse prevention are defined.

### Mechanic/service provider

- **P-WEB-01, high, source-derived:** support provider registration/onboarding and pending/verified states; Web authentication and document process are unresolved.
- **P-WEB-02, high, source-derived:** let eligible providers control on-duty availability.
- **P-WEB-03, high, source-derived:** show eligible job offers and explicit accept/decline/timeout outcomes.
- **P-WEB-04, high, source-derived:** allow sequential job progress updates with validated transitions.
- **P-WEB-05, high, source-derived:** allow itemized labor and parts entry for a quote.
- **P-WEB-06, medium, source-derived:** escalate an unresolvable repair to an approved towing partner while preserving request context.
- **P-WEB-07, high, privacy-dependent:** collect identity/workshop credentials only after retention, reviewer access, encryption, deletion, and secure storage rules are approved. NID images are sensitive.

### Operations administrator

- **O-WEB-01, high, source-derived:** review and approve/reject provider onboarding submissions.
- **O-WEB-02, high, source-derived:** monitor active requests and unassigned queues.
- **O-WEB-03, medium, source-derived:** resolve no-match, provider rejection, timeout, and other dispatch exceptions.
- **O-WEB-04, medium, source-derived:** allow authorized manual reassignment or radius changes with a reason and audit event.
- **O-WEB-05, high, recommended:** enforce least privilege and record sensitive administrative actions.

## User journeys

These journeys are implied by source materials; exact Web screens and transitions remain to be approved.

1. **Motorist request:** open Web app → start guest SOS → enter contact/vehicle/fault details → locate incident with browser permission or manual fallback → review → submit → see searching/no-match/assigned states.
2. **Provider fulfillment:** onboard → await verification → set availability → receive eligible offer → accept → update en route/arrival → diagnose → submit itemized quote → wait for approval → perform service → mark completion.
3. **Quote approval:** motorist opens active request → reviews current itemized quote → explicitly approves or declines → only approval unlocks servicing.
4. **Operations:** review provider → inspect active queue → handle dispatch exception → reassign/escalate with reason → preserve audit history.
5. **Settlement and review:** after completion, record a supported settlement outcome and optionally collect a rating after provider and guest rules are approved.

## Business rules

- Only approved, on-duty, qualified, unassigned mechanics with a fresh location may be eligible. This rule is in the Website plan; freshness threshold is unspecified.
- Use a transaction-safe state model. An expired/declined offer must not also become accepted.
- Repair work must not begin until the customer approves the currently active quote.
- Quote revisions invalidate earlier approvals; customer approval is required for the latest version. This is a recommended safety rule derived from the quote gate.
- Limit sensitive location access to parties involved in an active request and revoke it at closure.
- Do not collect account data or exact location beyond what is needed to place a request.
- Clearly label any simulated maps, mechanics, verification, tracking, dispatch, or payment.
- Do not claim a dispatch SLA, ETA accuracy, provider verification, or payment completion without live evidence.

## Non-functional requirements

- **Responsive:** support phone, tablet, and desktop browsers. Native mobile app is a separate product.
- **Accessibility:** keyboard access, clear focus, semantic structure, sufficient contrast, and emergency controls sized for touch. Validate a Web-specific WCAG target rather than copying mobile metrics.
- **Performance:** optimize emergency entry for ordinary mobile connections. Source target is under 1.5 seconds on 4G, but define the metric/device/test method before treating it as a Web SLA.
- **Privacy/security:** HTTPS, least privilege, Supabase RLS, server-side validation for trusted operations, limited location exposure, no secret keys in browser, safe error messages.
- **Reliability:** handle network loss, location denial, stale offers, no matches, duplicate submissions, and recoverable failures. Source offline-sync targets need a Web-specific design.
- **Maintainability:** typed boundaries, documented state transitions, migrations, small components, reproducible lockfile, and repeatable checks.
- **Scale:** proposal targets of 5,000 active requests and 99.5% uptime are unvalidated sizing hypotheses, not current guarantees.

## User roles

Motorist/guest, registered motorist if required, mechanic/provider, towing partner if modeled separately, operations administrator, and possibly support staff. Only motorist, mechanic, and administrator are consistently named; other roles are unresolved.

## Exclusions until confirmed

No live dispatch algorithm, SMS/WhatsApp notifications, push, payments, NID intake, vehicle history, subscriptions, fleet contracts, AI diagnostics, operational analytics, or production integrations are implemented in this foundation.
