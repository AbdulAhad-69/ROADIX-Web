# Web Database Migration Boundary

All reproducible PostgreSQL migrations live under [`supabase/migrations/`](../../../supabase/migrations/) and are applied **exclusively** to the dedicated **ROADIX-Web** Supabase project (`qxintplwknofnzdzhqhh`, region `ap-southeast-1`, Postgres `17.12`).

Applied migrations on `qxintplwknofnzdzhqhh`:

1. [`202612130001_phase_a_auth_and_profiles.sql`](../../../supabase/migrations/202612130001_phase_a_auth_and_profiles.sql) (`phase_a_auth_and_profiles`): `extensions` schema, `app_role` & `mechanic_verification_status` enums, `profiles`, `mechanic_profiles`, `admin_audit_logs`, privilege-escalation-proof `handle_new_user()` trigger, `SECURITY INVOKER` column-guard triggers, `FORCE ROW LEVEL SECURITY`, and `admin_review_mechanic()`.
2. [`202612130002_core_roadside_backbone.sql`](../../../supabase/migrations/202612130002_core_roadside_backbone.sql) (`core_roadside_backbone`): `service_categories` (seeded with 6 categories), `vehicles`, `service_requests`, `request_assignments`, immutable versioned `diagnostic_quotes`, `notifications`, counterparty RLS read helpers, and 8 validated `SECURITY DEFINER` workflow RPCs.
3. [`202612130003_security_and_rls_hardening.sql`](../../../supabase/migrations/202612130003_security_and_rls_hardening.sql) (`security_and_rls_hardening`): explicit `anon` execute revocations, covering FK indexes, `(select auth.uid())` RLS initplan optimization, and consolidated single-permissive policies per role/action.
4. [`202612130004_oauth_profiles_and_onboarding.sql`](../../../supabase/migrations/202612130004_oauth_profiles_and_onboarding.sql) (`oauth_profiles_and_onboarding`): adds `profiles.avatar_url`, updates `handle_new_user()` for Google/GitHub/Facebook OAuth metadata extraction, and adds `public.submit_mechanic_onboarding(p_workshop_name text)` RPC.
5. [`202612130005_auth_profile_sync_and_linking.sql`](../../../supabase/migrations/202612130005_auth_profile_sync_and_linking.sql) (`auth_profile_sync_and_linking`): adds `handle_user_updated()` trigger on `auth.users` for OAuth account linking metadata sync and idempotent `public.ensure_user_profile()` RPC for self-healing missing profile rows.

NID uploads (`Q9`/`Q13`) and payment gateways (`Q11`) remain intentionally omitted pending open product decisions. Never connect this workspace to ROADIX-Mobile.
