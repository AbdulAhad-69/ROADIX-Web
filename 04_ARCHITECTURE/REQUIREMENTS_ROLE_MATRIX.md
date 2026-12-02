# ROADIX Web — Requirements-to-Role Matrix & Implementation Plan

**Source authority:** `00_PROJECT_DISCOVERY/source_materials/Roadix SRS.pdf` (§1.4, §2.3, §3.1, ERD pp. 16–17) and `00_PROJECT_DISCOVERY/OPEN_QUESTIONS.md`.  
**Scope:** ROADIX Web only (`C:\Users\aahad\ROADIX-Web`). Mobile-only platform requirements from the SRS (Flutter runtime, native 85 dB acoustic alarm, native foreground GPS background-service, Mapbox Mobile Navigation SDK) are explicitly excluded unless separately approved.

---

## 1. Authoritative User Roles

The finalized SRS specifies **three authenticated user classes** (`USERS.role`) plus unauthenticated guest entry for emergency intake:

| Role | SRS Origin | Signup & Privilege Rule | Default Authenticated Route |
|---|---|---|---|
| **Motorist / Customer (`motorist`)** | SRS §1.4, §2.3, §3.1.1 (`FR-M01`–`FR-M09`) | Self-service signup allowed. Every new signup starts with `profiles.role = 'motorist'`. | `/app/motorist` |
| **Mechanic / Service Provider (`mechanic`)** | SRS §1.4, §2.3, §3.1.3 (`FR-T01`–`FR-T08`) | Self-service **onboarding request** allowed (`requested_role = 'mechanic'`), which leaves `profiles.role = 'motorist'` and creates `mechanic_profiles.verification_status = 'pending'`. Only an `admin` can promote to `'verified'` and update `profiles.role = 'mechanic'`. | `/app/mechanic` (restricted pending/rejected banner until verified) |
| **Administrator / Operations (`admin`)** | SRS §1.4, §2.3, §3.1.4 (`FR-A01`–`FR-A04`) | **Never self-registrable.** Client signup metadata requesting `'admin'` is coerced to `'motorist'`. Assignable only via privileged database/service-role provisioning. | `/app/admin` |

> **Note on Towing Partner:** Mentioned in SRS sequence diagrams as a third-party dispatch escalation target when on-site repairs fail (`FR-T08` / towing escalation), not as a `USERS.role` account class. Treated as an unresolved external operations decision in `OPEN_QUESTIONS.md`.

---

## 2. Requirements-to-Role Mapping

### 2.1 Public / Unauthenticated Entry
| Capability | Route / Component | Persistence & Status |
|---|---|---|
| Emergency-first landing, 999 distinction, service discovery (`6` categories) | `/`, `PublicHomePage` | Implemented (M1–M2) |
| Guest breakdown intake draft (without login barrier) | `/#request-intake-section`, `MotoristIntakeFlow` | Front-end local state prototype |
| Transparent lifecycle & quote approval walkthrough | `/#lifecycle-demo`, `RequestLifecycleDemo` | Front-end local state prototype |
| Login, Registration, Unauthorized access barrier | `/login`, `/register`, `/unauthorized` | **Implemented (Phase A)** — wired to real `@supabase/supabase-js` Auth; awaits dedicated `.env` project credentials |

### 2.2 Motorist (`motorist`)
| SRS ID | Requirement | Target Route(s) | Database Entities | Security / RLS Boundary | Status |
|---|---|---|---|---|---|
| `FR-M01`, `FR-M02` | Register / sign in, manage saved vehicles (`car`, `motorcycle`, `light_commercial_vehicle`) | `/register`, `/login`, `/app/motorist/vehicles` | `profiles`, `vehicles` (Phase B) | Own-row `auth.uid() = user_id` | Auth & shell in **Phase A**; Vehicles CRUD in **Phase B** |
| `FR-M03`, `FR-M04` | Create & track breakdown request (category, notes, location) | `/app/motorist/requests`, `/app/motorist` | `service_requests` (Phase B) | Own requests only; cannot alter mechanic dispatch fields directly | Shell in **Phase A**; Persistence in **Phase B** |
| `FR-M05`, `FR-M06` | View assigned verified mechanic profile & live progress state | `/app/motorist/requests/:id` | `service_requests`, verified `mechanic_profiles` (Phase B) | Assigned party read-only access | Planned **Phase B** |
| `FR-M07` | Review itemized diagnostic quote (`labor + parts`) and explicitly approve or request revision before repair starts | `/app/motorist/requests/:id` | Versioned `diagnostic_quotes` (Phase B) | Only request owner can approve active quote version; previous versions immutable | UI rules prototyped in M3; DB enforcement planned **Phase B** |
| `FR-M08`, `FR-M09` | Request history, itemized invoice/settlement view, 1–5 star post-service rating | `/app/motorist/requests`, `/app/motorist` | `payments`, `reviews` (Phase B/E) | Own request only; `1` review per completed request; payment provider pending `OPEN_QUESTIONS.md` Q11 | Planned **Phase B/E** |

### 2.3 Mechanic / Service Provider (`mechanic`)
| SRS ID | Requirement | Target Route(s) | Database Entities | Security / RLS Boundary | Status |
|---|---|---|---|---|---|
| `FR-T01` | Submit mechanic onboarding application & view verification state | `/register`, `/app/mechanic/verification` | `profiles`, `mechanic_profiles` | Own-row read/create (`verification_status = 'pending'`, `is_online = false`); **cannot self-verify**; NID upload deferred pending Q9/Q13 | **Implemented (Phase A)** |
| `FR-T02` | Toggle On-Duty / Off-Duty availability (`is_online`) | `/app/mechanic` | `mechanic_profiles` | DB CHECK constraint (`not is_online or verification_status = 'verified'`) + `BEFORE UPDATE` trigger + UI gate | Gate enforced in **Phase A**; live queue in **Phase C** |
| `FR-T03`, `FR-T04` | Receive incoming dispatch offers (when verified & online), accept or decline | `/app/mechanic` | `service_requests`, `dispatch_attempts` (Phase C) | Requires `role = 'mechanic'` and `verification_status = 'verified'` | Planned **Phase C** |
| `FR-T05`, `FR-T06` | Advance sequential job workflow (`accepted -> en_route -> arrived -> diagnosing -> servicing -> completed`) | `/app/mechanic/jobs` | `service_requests` (Phase C) | Only assigned verified mechanic; server/DB state machine blocks invalid jumps or starting `servicing` before quote approval | Planned **Phase C** |
| `FR-T07`, `FR-T08` | Submit itemized diagnostic quote / revision; escalate unresolvable stalls to towing; inspect job history | `/app/mechanic/jobs`, `/app/mechanic/history` | Versioned `diagnostic_quotes`, `service_requests` (Phase C) | Previous quote versions immutable (`superseded`); `approved` quote locks totals | Planned **Phase C** |

### 2.4 Administrator / Operations (`admin`)
| SRS ID | Requirement | Target Route(s) | Database Entities | Security / RLS Boundary | Status |
|---|---|---|---|---|---|
| `FR-A02` | Review pending mechanic onboarding applications (`verified` / `rejected` with reason) | `/app/admin/verifications` | `mechanic_profiles`, `profiles`, `admin_audit_logs` | Only `current_user_role() = 'admin'` via `admin_review_mechanic()` `SECURITY DEFINER` RPC; writes append-only `admin_audit_logs` | DB RPC + shell in **Phase A**; UI management in **Phase D** |
| `FR-A01`, `FR-A03` | Operations overview, monitor active requests/queues, manual dispatch reassignment with reason | `/app/admin`, `/app/admin/requests` | `service_requests`, `admin_audit_logs` (Phase D) | Admin-only RLS + mandatory `admin_audit_logs` entry | Shell in **Phase A**; Operations in **Phase D** |
| `FR-A04` | User oversight, service-category governance, audit log inspection | `/app/admin/users`, `/app/admin/audit` | `profiles`, `admin_audit_logs` | Admin-only read; `admin_audit_logs` append-only (`UPDATE`/`DELETE` forbidden) | Shell in **Phase A**; Operations in **Phase D** |

---

## 3. Schema Adaptations & Security Baseline (SRS ERD → Web)

1. **Supabase Auth (`auth.users`) ↔ `public.profiles`:** Replaced standalone `USERS.password_hash` with a `1:1` `public.profiles(id)` foreign key (`ON DELETE CASCADE`) referencing `auth.users(id)` so Supabase Auth owns credential hashing, session refresh, and password recovery.
2. **Versioned Quotations:** Instead of SRS's `1:1` `UNIQUE(request_id)` on `DIAGNOSTIC_QUOTES`, ROADIX Web uses versioned immutable quote rows (`active | superseded | approved`) so quote revisions preserve full audit history.
3. **Audit Accountability:** Added `public.admin_audit_logs` (append-only via RLS) for all verification approvals/rejections and future manual dispatch overrides.
4. **Deferred Open Questions (Never Guessed):**
   - **Q9 / Q13:** NID image collection, private Supabase Storage bucket policies, and retention timeline remain omitted from `mechanic_profiles` until formally approved.
   - **Q11:** Gateway selection (bKash/Nagad vs SSLCommerz) remains deferred until Phase E.
   - **Q12:** Mapbox GL JS tokens and browser geolocation contract remain deferred until an independent project & token budget are approved.

---

## 4. Phased Delivery Plan

- **Phase A (Current Increment):** Requirements-to-role matrix, Supabase Auth integration (`@supabase/supabase-js`), reproducible Phase A SQL migration + strict RLS (`profiles`, `mechanic_profiles`, `admin_audit_logs`, `handle_new_user`, column guards, `admin_review_mechanic`), `react-router` route guards, `/login`, `/register`, `/unauthorized`, shared `AppShell`, and distinct role workspace foundations (`/app/motorist`, `/app/mechanic`, `/app/admin`).
- **Phase B:** Motorist CRUD (`vehicles`, `service_requests`, `diagnostic_quotes` review/approval, request history).
- **Phase C:** Mechanic onboarding details, verification workflow UI, verified dispatch offer queue, sequential job state progression, quote submission/revision.
- **Phase D:** Admin operations console (`admin_review_mechanic` UI, active request monitor, manual assignment override + `admin_audit_logs` viewer).
- **Phase E:** End-to-end role authorization tests, PostGIS dispatch/geospatial integration (pending Q12), payment decision (pending Q11), and release hardening.
