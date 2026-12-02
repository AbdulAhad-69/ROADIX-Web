-- ROADIX Web — Security & RLS Performance Hardening Migration

-- 1. Explicitly revoke anon / client execution on triggers and RPCs
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_primary_vehicle() from public, anon, authenticated;

revoke all on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated;

revoke all on function public.is_verified_mechanic(uuid) from public, anon;
grant execute on function public.is_verified_mechanic(uuid) to authenticated;

revoke all on function public.can_view_counterparty_profile(uuid) from public, anon;
grant execute on function public.can_view_counterparty_profile(uuid) to authenticated;

revoke all on function public.admin_review_mechanic(uuid, public.mechanic_verification_status, text) from public, anon;
grant execute on function public.admin_review_mechanic(uuid, public.mechanic_verification_status, text) to authenticated;

revoke all on function public.mechanic_accept_request(uuid) from public, anon;
grant execute on function public.mechanic_accept_request(uuid) to authenticated;

revoke all on function public.mechanic_decline_request(uuid, text) from public, anon;
grant execute on function public.mechanic_decline_request(uuid, text) to authenticated;

revoke all on function public.mechanic_update_request_status(uuid, text) from public, anon;
grant execute on function public.mechanic_update_request_status(uuid, text) to authenticated;

revoke all on function public.mechanic_submit_quote(uuid, jsonb, numeric, numeric, numeric, text) from public, anon;
grant execute on function public.mechanic_submit_quote(uuid, jsonb, numeric, numeric, numeric, text) to authenticated;

revoke all on function public.motorist_respond_to_quote(uuid, text, text) from public, anon;
grant execute on function public.motorist_respond_to_quote(uuid, text, text) to authenticated;

revoke all on function public.motorist_cancel_request(uuid, text) from public, anon;
grant execute on function public.motorist_cancel_request(uuid, text) to authenticated;

revoke all on function public.admin_reassign_request(uuid, uuid, text) from public, anon;
grant execute on function public.admin_reassign_request(uuid, uuid, text) to authenticated;

revoke all on function public.admin_get_overview_stats() from public, anon;
grant execute on function public.admin_get_overview_stats() to authenticated;

-- 2. Covering indexes for foreign keys
create index if not exists idx_diagnostic_quotes_approved_by
  on public.diagnostic_quotes(approved_by);

create index if not exists idx_diagnostic_quotes_mechanic_id
  on public.diagnostic_quotes(mechanic_id);

create index if not exists idx_mechanic_profiles_reviewed_by
  on public.mechanic_profiles(reviewed_by);

create index if not exists idx_notifications_request_id
  on public.notifications(request_id);

create index if not exists idx_request_assignments_assigned_by
  on public.request_assignments(assigned_by);

create index if not exists idx_request_assignments_mechanic_id
  on public.request_assignments(mechanic_id);

create index if not exists idx_service_requests_category_id
  on public.service_requests(category_id);

create index if not exists idx_service_requests_vehicle_id
  on public.service_requests(vehicle_id);

-- 3. Consolidate permissive policies & wrap auth.uid() in (select auth.uid())

-- `profiles`
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_admin" on public.profiles;
drop policy if exists "profiles_select_counterparty" on public.profiles;
create policy "profiles_select_authorized"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or public.current_user_role() = 'admin'
    or public.can_view_counterparty_profile(id)
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- `mechanic_profiles`
drop policy if exists "mechanic_profiles_select_own" on public.mechanic_profiles;
drop policy if exists "mechanic_profiles_select_admin" on public.mechanic_profiles;
drop policy if exists "mechanic_profiles_select_assigned_motorist" on public.mechanic_profiles;
create policy "mechanic_profiles_select_authorized"
  on public.mechanic_profiles for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.current_user_role() = 'admin'
    or (
      verification_status = 'verified'
      and public.can_view_counterparty_profile(user_id)
    )
  );

drop policy if exists "mechanic_profiles_insert_own_pending" on public.mechanic_profiles;
create policy "mechanic_profiles_insert_own_pending"
  on public.mechanic_profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and verification_status = 'pending'
    and is_online = false
    and reviewed_by is null
    and reviewed_at is null
  );

drop policy if exists "mechanic_profiles_update_own" on public.mechanic_profiles;
drop policy if exists "mechanic_profiles_update_admin" on public.mechanic_profiles;
create policy "mechanic_profiles_update_authorized"
  on public.mechanic_profiles for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.current_user_role() = 'admin'
  )
  with check (
    (select auth.uid()) = user_id
    or public.current_user_role() = 'admin'
  );

-- `admin_audit_logs`
drop policy if exists "admin_audit_logs_insert_admin" on public.admin_audit_logs;
create policy "admin_audit_logs_insert_admin"
  on public.admin_audit_logs for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    and actor_id = (select auth.uid())
  );

-- `service_categories` (keep select open, split admin mutations)
drop policy if exists "service_categories_admin_write" on public.service_categories;
drop policy if exists "service_categories_admin_insert" on public.service_categories;
create policy "service_categories_admin_insert"
  on public.service_categories for insert
  to authenticated
  with check (public.current_user_role() = 'admin');

drop policy if exists "service_categories_admin_update" on public.service_categories;
create policy "service_categories_admin_update"
  on public.service_categories for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "service_categories_admin_delete" on public.service_categories;
create policy "service_categories_admin_delete"
  on public.service_categories for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- `vehicles`
drop policy if exists "vehicles_select_own" on public.vehicles;
drop policy if exists "vehicles_select_admin" on public.vehicles;
create policy "vehicles_select_authorized"
  on public.vehicles for select
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or public.current_user_role() = 'admin'
  );

drop policy if exists "vehicles_insert_own" on public.vehicles;
create policy "vehicles_insert_own"
  on public.vehicles for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "vehicles_update_own" on public.vehicles;
create policy "vehicles_update_own"
  on public.vehicles for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "vehicles_delete_own" on public.vehicles;
create policy "vehicles_delete_own"
  on public.vehicles for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- `service_requests`
drop policy if exists "service_requests_select_motorist" on public.service_requests;
drop policy if exists "service_requests_select_verified_mechanic" on public.service_requests;
drop policy if exists "service_requests_select_admin" on public.service_requests;
create policy "service_requests_select_authorized"
  on public.service_requests for select
  to authenticated
  using (
    (select auth.uid()) = motorist_id
    or public.current_user_role() = 'admin'
    or (
      public.is_verified_mechanic((select auth.uid()))
      and (
        status = 'requested'
        or assigned_mechanic_id = (select auth.uid())
      )
    )
  );

drop policy if exists "service_requests_insert_motorist" on public.service_requests;
create policy "service_requests_insert_motorist"
  on public.service_requests for insert
  to authenticated
  with check (
    (select auth.uid()) = motorist_id
    and status = 'requested'
    and assigned_mechanic_id is null
  );

-- `request_assignments`
drop policy if exists "request_assignments_select_authorized" on public.request_assignments;
create policy "request_assignments_select_authorized"
  on public.request_assignments for select
  to authenticated
  using (
    mechanic_id = (select auth.uid())
    or public.current_user_role() = 'admin'
    or exists (
      select 1
      from public.service_requests sr
      where sr.id = request_id
        and sr.motorist_id = (select auth.uid())
    )
  );

-- `diagnostic_quotes`
drop policy if exists "diagnostic_quotes_select_authorized" on public.diagnostic_quotes;
create policy "diagnostic_quotes_select_authorized"
  on public.diagnostic_quotes for select
  to authenticated
  using (
    mechanic_id = (select auth.uid())
    or public.current_user_role() = 'admin'
    or exists (
      select 1
      from public.service_requests sr
      where sr.id = request_id
        and sr.motorist_id = (select auth.uid())
    )
  );

-- `notifications`
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = recipient_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = recipient_id)
  with check ((select auth.uid()) = recipient_id);
