# Database Decisions

- **Engine & platform:** Independent free-tier Supabase PostgreSQL `17.12` project named **`ROADIX-Web`** (`ref: qxintplwknofnzdzhqhh`, region `ap-southeast-1`), strictly isolated from `ROADIX-Mobile`.
- **Applied migrations:**
  - `202612130001_phase_a_auth_and_profiles.sql`: `extensions` schema (future PostGIS home), `profiles` (`1:1` FK `auth.users`), `mechanic_profiles` (`CHECK (not is_online or verification_status = 'verified')`), `admin_audit_logs`, anti-escalation `handle_new_user()` trigger, `SECURITY INVOKER` column guards, `FORCE ROW LEVEL SECURITY`, and `admin_review_mechanic()`.
  - `202612130002_core_roadside_backbone.sql`: `service_categories` (6 seeded categories), `vehicles` (atomic single-primary trigger), `service_requests`, `request_assignments`, versioned immutable `diagnostic_quotes` (single active partial unique index + immutability trigger), `notifications` (`is_read`-only update guard), counterparty RLS helpers (`can_view_counterparty_profile`), and 8 `SECURITY DEFINER` RPCs enforcing state transitions and quote approval before servicing.
  - `202612130003_security_and_rls_hardening.sql`: explicit `anon` execute revocations on all functions, covering indexes on 8 FKs, `(select auth.uid())` initplan wrapping, and consolidated RLS policies.
  - `202612130004_oauth_profiles_and_onboarding.sql`: added `profiles.avatar_url`, upgraded `handle_new_user()` for Google/GitHub/Facebook OAuth metadata normalization, and added `public.submit_mechanic_onboarding(p_workshop_name text)` RPC.
  - `202612130005_auth_profile_sync_and_linking.sql`: added `handle_user_updated()` trigger (`AFTER UPDATE` on `auth.users`) for OAuth metadata linking sync (`email`, `avatar_url`, fallback `full_name`) and idempotent self-healing `public.ensure_user_profile()` RPC (`authenticated`-only, role-escalation safe).
- **Verified live checks on `qxintplwknofnzdzhqhh`:**
  - `supabase:get_advisors` (`security` + `performance`): `0` `anon_security_definer`, `0` `auth_rls_initplan`, `0` `multiple_permissive_policies`, `0` `unindexed_foreign_keys`.
  - Rollback-safe SQL/RLS suite run under `SET LOCAL ROLE authenticated` + JWT claims verified anti-escalation, unverified mechanic dispatch lock, servicing-before-approval rejection, quote revision/immutability, and admin audit stats.
- **Deferred items pending `OPEN_QUESTIONS.md`:** NID storage/columns (`Q9`/`Q13`), payment tables/provider (`Q11`), PostGIS map token (`Q12`).
