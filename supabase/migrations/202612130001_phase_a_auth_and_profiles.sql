-- ROADIX Web — Phase A Migration
-- Target: Dedicated ROADIX Web PostgreSQL / Supabase project ONLY.
-- NEVER run against ROADIX-Mobile infrastructure.
--
-- Covers:
--   1. Dedicated `extensions` schema preparation (for future PostGIS install per DATABASE_DECISIONS.md)
--   2. Role & verification enums (`app_role`, `mechanic_verification_status`)
--   3. `public.profiles` (1:1 with `auth.users`), `public.mechanic_profiles`, `public.admin_audit_logs`
--   4. Privilege-escalation-proof signup trigger (`auth.users` -> `public.profiles` / `public.mechanic_profiles`)
--   5. Column-guard `BEFORE UPDATE` triggers preventing client role or verification spoofing
--   6. Strict Row Level Security (FORCE ROW LEVEL SECURITY)
--   7. Admin-only `SECURITY DEFINER` RPC `public.admin_review_mechanic`

-- Per Supabase PostGIS guidance and DATABASE_DECISIONS.md, keep extensions out of `public`.
create schema if not exists extensions;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'app_role'
  ) then
    create type public.app_role as enum ('motorist', 'mechanic', 'admin');
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'mechanic_verification_status'
  ) then
    create type public.mechanic_verification_status as enum ('pending', 'verified', 'rejected');
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 1. Core Identity Profile (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  phone text,
  role public.app_role not null default 'motorist',
  requested_role public.app_role not null default 'motorist'
    check (requested_role in ('motorist', 'mechanic')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- ---------------------------------------------------------------------------
-- 2. Mechanic Onboarding & Verification Profile
--    Note: NID media/file-upload columns are intentionally omitted until
--    privacy, storage, and retention rules (OPEN_QUESTIONS.md Q9/Q13) are approved.
-- ---------------------------------------------------------------------------
create table if not exists public.mechanic_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  workshop_name text,
  vehicle_specializations text[] not null default '{}'::text[],
  service_categories text[] not null default '{}'::text[],
  verification_status public.mechanic_verification_status not null default 'pending',
  is_online boolean not null default false,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mechanic_online_requires_verified
    check (not is_online or verification_status = 'verified')
);

create index if not exists idx_mechanic_profiles_verification_status
  on public.mechanic_profiles(verification_status);

-- ---------------------------------------------------------------------------
-- 3. Immutable Administrator Audit Ledger
-- ---------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id) on delete restrict,
  action text not null check (char_length(trim(action)) > 0),
  target_type text not null check (char_length(trim(target_type)) > 0),
  target_id uuid,
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_logs_actor_created
  on public.admin_audit_logs(actor_id, created_at desc);

create index if not exists idx_admin_audit_logs_target
  on public.admin_audit_logs(target_type, target_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 4. Shared Trigger Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_set_updated_at on public.profiles;
create trigger trg_profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_mechanic_profiles_set_updated_at on public.mechanic_profiles;
create trigger trg_mechanic_profiles_set_updated_at
  before update on public.mechanic_profiles
  for each row execute function public.set_updated_at();

create or replace function public.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid();
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Privilege-Escalation-Proof Signup Trigger
--    - Always assigns `role = 'motorist'`.
--    - Only `'mechanic'` is honored for `requested_role`; `'admin'` or any
--      unexpected metadata value is coerced to `'motorist'`.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_raw_requested text;
  v_requested_role public.app_role;
  v_full_name text;
  v_phone text;
  v_workshop_name text;
begin
  v_raw_requested := lower(trim(coalesce(new.raw_user_meta_data->>'requested_role', 'motorist')));
  if v_raw_requested = 'mechanic' then
    v_requested_role := 'mechanic';
  else
    v_requested_role := 'motorist';
  end if;

  v_full_name := trim(coalesce(new.raw_user_meta_data->>'full_name', ''));
  if char_length(v_full_name) < 2 then
    v_full_name := coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'ROADIX User');
    if char_length(v_full_name) < 2 then
      v_full_name := 'ROADIX User';
    end if;
  end if;

  v_phone := nullif(trim(coalesce(new.raw_user_meta_data->>'phone', '')), '');
  v_workshop_name := nullif(trim(coalesce(new.raw_user_meta_data->>'workshop_name', '')), '');

  insert into public.profiles (id, email, full_name, phone, role, requested_role)
  values (new.id, new.email, v_full_name, v_phone, 'motorist', v_requested_role)
  on conflict (id) do nothing;

  if v_requested_role = 'mechanic' then
    insert into public.mechanic_profiles (
      user_id,
      workshop_name,
      verification_status,
      is_online
    )
    values (
      new.id,
      v_workshop_name,
      'pending',
      false
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 6. Column-Level Privilege Guards (defense in depth alongside RLS)
-- ---------------------------------------------------------------------------
create or replace function public.guard_profile_privilege_columns()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('postgres', 'supabase_admin', 'service_role')
     or auth.role() = 'service_role'
     or public.current_user_role() = 'admin' then
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Insufficient privilege to modify role' using errcode = '42501';
  end if;

  if new.requested_role is distinct from old.requested_role then
    raise exception 'Insufficient privilege to modify requested_role' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privilege_columns on public.profiles;
create trigger trg_guard_profile_privilege_columns
  before update on public.profiles
  for each row execute function public.guard_profile_privilege_columns();

create or replace function public.guard_mechanic_verification_columns()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('postgres', 'supabase_admin', 'service_role')
     or auth.role() = 'service_role'
     or public.current_user_role() = 'admin' then
    return new;
  end if;

  if new.verification_status is distinct from old.verification_status
     or new.reviewed_by is distinct from old.reviewed_by
     or new.reviewed_at is distinct from old.reviewed_at
     or new.rejection_reason is distinct from old.rejection_reason then
    raise exception 'Insufficient privilege to modify mechanic verification fields'
      using errcode = '42501';
  end if;

  if new.is_online and new.verification_status <> 'verified' then
    raise exception 'Mechanic must be verified before going online'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_mechanic_verification_columns on public.mechanic_profiles;
create trigger trg_guard_mechanic_verification_columns
  before update on public.mechanic_profiles
  for each row execute function public.guard_mechanic_verification_columns();

-- ---------------------------------------------------------------------------
-- 7. Strict Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.profiles force row level security;

alter table public.mechanic_profiles enable row level security;
alter table public.mechanic_profiles force row level security;

alter table public.admin_audit_logs enable row level security;
alter table public.admin_audit_logs force row level security;

-- `profiles` policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin"
  on public.profiles for select
  to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- `mechanic_profiles` policies
drop policy if exists "mechanic_profiles_select_own" on public.mechanic_profiles;
create policy "mechanic_profiles_select_own"
  on public.mechanic_profiles for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "mechanic_profiles_select_admin" on public.mechanic_profiles;
create policy "mechanic_profiles_select_admin"
  on public.mechanic_profiles for select
  to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "mechanic_profiles_insert_own_pending" on public.mechanic_profiles;
create policy "mechanic_profiles_insert_own_pending"
  on public.mechanic_profiles for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and verification_status = 'pending'
    and is_online = false
    and reviewed_by is null
    and reviewed_at is null
  );

drop policy if exists "mechanic_profiles_update_own" on public.mechanic_profiles;
create policy "mechanic_profiles_update_own"
  on public.mechanic_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "mechanic_profiles_update_admin" on public.mechanic_profiles;
create policy "mechanic_profiles_update_admin"
  on public.mechanic_profiles for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- `admin_audit_logs` policies (append-only for admins; no update/delete)
drop policy if exists "admin_audit_logs_select_admin" on public.admin_audit_logs;
create policy "admin_audit_logs_select_admin"
  on public.admin_audit_logs for select
  to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "admin_audit_logs_insert_admin" on public.admin_audit_logs;
create policy "admin_audit_logs_insert_admin"
  on public.admin_audit_logs for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    and actor_id = auth.uid()
  );

-- ---------------------------------------------------------------------------
-- 8. Admin-Only Mechanic Verification RPC
-- ---------------------------------------------------------------------------
create or replace function public.admin_review_mechanic(
  p_mechanic_user_id uuid,
  p_decision public.mechanic_verification_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_id uuid := auth.uid();
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if v_actor_id is null or public.current_user_role() <> 'admin' then
    raise exception 'Only administrators may verify mechanic applications'
      using errcode = '42501';
  end if;

  if p_decision not in ('verified', 'rejected') then
    raise exception 'Decision must be verified or rejected'
      using errcode = '22023';
  end if;

  update public.mechanic_profiles
  set verification_status = p_decision,
      reviewed_by = v_actor_id,
      reviewed_at = now(),
      rejection_reason = case when p_decision = 'rejected' then v_reason else null end,
      is_online = false
  where user_id = p_mechanic_user_id;

  if not found then
    raise exception 'Mechanic profile not found for user %', p_mechanic_user_id
      using errcode = 'P0002';
  end if;

  update public.profiles
  set role = case
        when p_decision = 'verified' then 'mechanic'::public.app_role
        else 'motorist'::public.app_role
      end
  where id = p_mechanic_user_id;

  insert into public.admin_audit_logs (
    actor_id,
    action,
    target_type,
    target_id,
    reason,
    metadata
  )
  values (
    v_actor_id,
    case
      when p_decision = 'verified' then 'mechanic_verified'
      else 'mechanic_rejected'
    end,
    'mechanic_profile',
    p_mechanic_user_id,
    v_reason,
    jsonb_build_object('decision', p_decision)
  );
end;
$$;

revoke all on function public.admin_review_mechanic(uuid, public.mechanic_verification_status, text) from public;
grant execute on function public.admin_review_mechanic(uuid, public.mechanic_verification_status, text) to authenticated;
