# ROADIX Web — Relational Database Schema

NeonDB (PostgreSQL) managed with **Drizzle ORM** (`src/server/db/schema/`) and versioned SQL migrations (`src/server/db/migrations/`).

## Tables (16 Normalized Tables)

| Module | Tables | Purpose |
|---|---|---|
| `users.ts` | `users`, `sessions`, `accounts`, `verifications`, `mechanic_profiles` | Better Auth identity, avatar/workshop Cloudinary fields, mechanic verification state |
| `catalog.ts` | `service_categories`, `vehicles` | 6 canonical breakdown categories + motorist saved vehicles |
| `requests.ts` | `service_requests`, `request_photos`, `request_assignments` | Authenticated motorist SOS requests (`motorist_id NOT NULL`), up to 3 Cloudinary diagnostic photos, dispatch ledger |
| `quotes.ts` | `diagnostic_quotes`, `quote_line_items` | Versioned BDT diagnostic quotes with normalized labor/part/fee line items |
| `post_service.ts` | `settlements`, `reviews` | Cash/offline settlement tracking (with future gateway hooks) + 1–5 star motorist ratings |
| `system.ts` | `notifications`, `admin_audit_logs` | User notifications + append-only admin operations audit ledger |

## Key Enforced PostgreSQL Constraints

- `chk_users_requested_role_non_admin`: users may only request `motorist` or `mechanic` (never self-request `admin`).
- `chk_mechanic_online_requires_verified`: unverified mechanics cannot set `is_online = true`.
- `uidx_vehicles_one_primary_per_owner`: partial unique index allowing at most 1 primary vehicle per user.
- `chk_request_not_self_assigned` & coordinate bounds `CHECK`: prevents self-dispatch and invalid GPS coordinates.
- `uidx_diagnostic_quotes_one_active`, `uq_diagnostic_quotes_request_version`, `chk_quote_exact_total`, `chk_line_item_total_exact`: guarantees 1 active quote per request with exact monetary math.
- `chk_settlement_amount_positive` & `chk_review_rating_bounds` (`1..5`) with unique `request_id` (1 settlement and 1 review per request).
