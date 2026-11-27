# Feature Specification

Feature details are source-derived and prioritized for Web discussion. Priority is a recommended order, not an approved release commitment.

## F0. Project shell and workflow — P0 foundation

- **Purpose:** provide a maintainable responsive Web structure and source-of-truth documentation.
- **Behavior:** show a static ROADIX foundation state; no submission or operational action is available.
- **Dependencies:** Node.js, npm, Git, Vite.
- **Acceptance:** dependency install, production build, lint pass, and no environment secrets required.
- **Status:** implemented and verified in this initialization.

## F1. Emergency entry and request intake — P1

- **Purpose:** start roadside assistance without slowing down a stranded motorist.
- **Behavior:** a short progressive Web journey for issue, vehicle, contact, location, review, and submit. Sources specify guest initiation.
- **Dependencies:** approved contact requirements, guest request capability, request schema, abuse/rate controls, and service coverage.
- **Failure states:** invalid details, location denied, weak location, no connection, retry, duplicate submit, outside coverage.
- **Acceptance:** no account gate before SOS initiation; show recovery path; do not invent a location or imply submission before server confirmation.
- **Status:** front-end-only intake prototype implemented (`src/features/motorist-intake/`) using source-supported vehicle types and breakdown categories, manual location entry, validation, review, loading/simulated-error preview, and local draft-ready states; no live backend, geolocation, map, photo upload, or submission is connected, and open product rules (Q2, Q3, Q5, Q12, Q13) remain unresolved.

## F2. Location capture and confirmation — P1

- **Behavior:** browser permission request with context, coordinate-quality handling, manual confirmation fallback, and limited retention.
- **Dependencies:** map/geocoding provider, coverage boundary, privacy model, access token, and budget.
- **Risks:** inaccurate GPS, denied permission, unsupported browser, poor network, sensitive location access.
- **Status:** not implemented.

## F3. Dispatch eligibility and mechanic offers — P1

- **Behavior:** filter by approved state, on-duty status, skill/service match, fresh location, and no conflicting assignment. Record attempts and outcomes.
- **Source parameters:** 5 km initial radius, 2.5 km expansion, 45-second timeout; proposed weights are 40/25/15/20 for proximity/specialization/trust/performance.
- **Dependencies:** authoritative provider records, coordinate freshness, radius semantics, ranking normalization/tie breaking, and concurrency safety.
- **Security:** server/database-authoritative; browser must not decide eligibility or assignment.
- **Status:** not implemented; algorithm details need agreement.

## F4. Request status and live tracking — P1

- **Behavior:** show searching, assigned, en route, arrived, diagnosing, quote pending, servicing, completed, cancelled, and exception outcomes only when backend events confirm them.
- **Dependencies:** state machine, authorized Realtime policy, location-sharing consent, browser lifecycle, map token/provider cost, reconnect behavior.
- **Status:** not implemented; demos must be labelled.

## F5. Quote creation and approval — P1

- **Behavior:** provider submits itemized labor/parts; motorist approves or declines the active version; servicing is blocked until approval.
- **Dependencies:** money representation, currency (BDT presumed but unconfirmed), revisions, fees, cancellation/dispute policy.
- **Security:** exact monetary representation and server-authoritative transitions.
- **Status:** not implemented.

## F6. Provider onboarding and verification — P2

- **Behavior:** account, profile, service area, specialties, workshop information, credential upload, pending/approved/rejected status.
- **Dependencies:** identity process, reviewer access, secure private storage, consent, retention/deletion, fraud/appeal operations.
- **Safety:** do not collect NID images until privacy and storage decisions are approved.
- **Status:** not implemented.

## F7. Mechanic workspace — P2

- **Behavior:** availability, offers, active job, progress, location sharing, quote submission, towing escalation.
- **Dependencies:** Web role, alert channel, browser background behavior, transitions, dispatch design.
- **Limitation:** browser background-location behavior is not equivalent to native app capability.
- **Status:** not implemented.

## F8. Operations console — P2

- **Behavior:** verification queue, active request queue/map, exceptions, controlled reassignment, radius expansion, audit.
- **Dependencies:** admin identities, access control, audit schema, assignment policy, map provider.
- **Status:** not implemented.

## F9. Settlement and payment — P3

- **Behavior:** record cash or selected-provider outcome; never mark paid based only on a browser redirect.
- **Conflict:** bKash/Nagad in older proposal/SRS versus SSLCommerz sandbox in later Mobile history.
- **Dependencies:** approved Web provider, merchant onboarding, sandbox, verified server callback, idempotency, refund/dispute rules.
- **Status:** no integration configured.

## F10. Reviews and feedback — P3

- **Behavior:** one rating per completed request, optional text, validated range, abuse controls.
- **Dependencies:** completion and guest identity rules.
- **Status:** not implemented.
