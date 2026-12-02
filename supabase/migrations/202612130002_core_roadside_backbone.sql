-- ROADIX Web — Phase B–D Core Roadside Backbone Migration
-- Target: Dedicated ROADIX Web PostgreSQL / Supabase project ONLY.
-- Grounded in Roadix SRS.pdf & OPEN_QUESTIONS.md (NID storage & billing gateways omitted pending Q9/Q11/Q13).

-- ---------------------------------------------------------------------------
-- 1. Service Categories (Authoritative 6 ROADIX Web / SRS Categories)
-- ---------------------------------------------------------------------------
create table if not exists public.service_categories (
  id text primary key,
  label text not null check (char_length(trim(label)) >= 2),
  description text not null,
  color_token text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.service_categories (id, label, description, color_token, is_active, sort_order)
values
  ('battery_electrical', 'Battery & electrical', 'Jump-start, dead 12V battery diagnostics, alternator or starter checks.', 'battery', true, 1),
  ('puncture', 'Flat tire / puncture', 'Spare wheel installation, puncture assessment, or valve stem service.', 'tire', true, 2),
  ('overheating_engine', 'Engine & overheating', 'Coolant leak inspection, overheating diagnostics, or no-start triage.', 'engine', true, 3),
  ('fuel', 'Out of fuel', 'Safe emergency petrol/diesel delivery to reach the nearest station.', 'fuel', true, 4),
  ('towing', 'Towing & recovery', 'Flatbed or recovery dispatch when roadside repair cannot resolve a stall.', 'towing', true, 5),
  ('other', 'Other mechanical issue', 'Brakes, belts, locks, or unexpected mechanical fault needing assessment.', 'other', true, 6)
on conflict (id) do update
set label = excluded.label,
    description = excluded.description,
    color_token = excluded.color_token,
    sort_order = excluded.sort_order;

alter table public.service_categories enable row level security;
alter table public.service_categories force row level security;

drop policy if exists "service_categories_select_all" on public.service_categories;
create policy "service_categories_select_all"
  on public.service_categories for select
  to anon, authenticated
  using (true);

drop policy if exists "service_categories_admin_write" on public.service_categories;
create policy "service_categories_admin_write"
  on public.service_categories for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ---------------------------------------------------------------------------
-- 2. Motorist Vehicles (SRS FR-M02)
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_type text not null check (vehicle_type in ('passenger_car', 'motorcycle', 'light_commercial_vehicle')),
  make text not null check (char_length(trim(make)) >= 1),
  model text not null check (char_length(trim(model)) >= 1),
  year int check (year is null or (year >= 1950 and year <= 2100)),
  license_plate text not null check (char_length(trim(license_plate)) >= 2),
  color text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vehicles_owner on public.vehicles(owner_id, created_at desc);

drop trigger if exists trg_vehicles_set_updated_at on public.vehicles;
create trigger trg_vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

create or replace function public.sync_primary_vehicle()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_primary then
    update public.vehicles
    set is_primary = false
    where owner_id = new.owner_id
      and id <> new.id
      and is_primary = true;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_vehicles_sync_primary on public.vehicles;
create trigger trg_vehicles_sync_primary
  after insert or update of is_primary on public.vehicles
  for each row
  when (new.is_primary = true)
  execute function public.sync_primary_vehicle();

alter table public.vehicles enable row level security;
alter table public.vehicles force row level security;

drop policy if exists "vehicles_select_own" on public.vehicles;
create policy "vehicles_select_own"
  on public.vehicles for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "vehicles_select_admin" on public.vehicles;
create policy "vehicles_select_admin"
  on public.vehicles for select
  to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "vehicles_insert_own" on public.vehicles;
create policy "vehicles_insert_own"
  on public.vehicles for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "vehicles_update_own" on public.vehicles;
create policy "vehicles_update_own"
  on public.vehicles for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "vehicles_delete_own" on public.vehicles;
create policy "vehicles_delete_own"
  on public.vehicles for delete
  to authenticated
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- 3. Service Requests (SRS FR-M03–M06, FR-T03–T06, FR-A01, FR-A03)
-- ---------------------------------------------------------------------------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  motorist_id uuid not null references public.profiles(id) on delete restrict,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  assigned_mechanic_id uuid references public.profiles(id) on delete set null,
  category_id text not null references public.service_categories(id),
  vehicle_type text not null check (vehicle_type in ('passenger_car', 'motorcycle', 'light_commercial_vehicle')),
  status text not null default 'requested' check (
    status in (
      'requested',
      'assigned',
      'en_route',
      'arrived',
      'diagnosing',
      'quote_pending',
      'quote_approved',
      'servicing',
      'completed',
      'cancelled',
      'escalated_towing'
    )
  ),
  location_description text not null check (char_length(trim(location_description)) >= 5),
  landmark_notes text,
  issue_notes text,
  latitude double precision,
  longitude double precision,
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  cancelled_at timestamptz
);

create index if not exists idx_service_requests_motorist
  on public.service_requests(motorist_id, created_at desc);

create index if not exists idx_service_requests_mechanic_status
  on public.service_requests(assigned_mechanic_id, status);

create index if not exists idx_service_requests_status_created
  on public.service_requests(status, created_at desc);

drop trigger if exists trg_service_requests_set_updated_at on public.service_requests;
create trigger trg_service_requests_set_updated_at
  before update on public.service_requests
  for each row execute function public.set_updated_at();

create or replace function public.validate_service_request_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.vehicle_id is not null then
    if not exists (
      select 1
      from public.vehicles v
      where v.id = new.vehicle_id
        and v.owner_id = new.motorist_id
    ) then
      raise exception 'Selected vehicle does not belong to motorist'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_validate_service_request_insert on public.service_requests;
create trigger trg_validate_service_request_insert
  before insert on public.service_requests
  for each row execute function public.validate_service_request_insert();

create or replace function public.is_verified_mechanic(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.mechanic_profiles mp on mp.user_id = p.id
    where p.id = p_user_id
      and p.role = 'mechanic'
      and mp.verification_status = 'verified'
  );
$$;

revoke all on function public.is_verified_mechanic(uuid) from public;
grant execute on function public.is_verified_mechanic(uuid) to authenticated;

alter table public.service_requests enable row level security;
alter table public.service_requests force row level security;

drop policy if exists "service_requests_select_motorist" on public.service_requests;
create policy "service_requests_select_motorist"
  on public.service_requests for select
  to authenticated
  using (auth.uid() = motorist_id);

drop policy if exists "service_requests_select_verified_mechanic" on public.service_requests;
create policy "service_requests_select_verified_mechanic"
  on public.service_requests for select
  to authenticated
  using (
    public.is_verified_mechanic(auth.uid())
    and (
      status = 'requested'
      or assigned_mechanic_id = auth.uid()
    )
  );

drop policy if exists "service_requests_select_admin" on public.service_requests;
create policy "service_requests_select_admin"
  on public.service_requests for select
  to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "service_requests_insert_motorist" on public.service_requests;
create policy "service_requests_insert_motorist"
  on public.service_requests for insert
  to authenticated
  with check (
    auth.uid() = motorist_id
    and status = 'requested'
    and assigned_mechanic_id is null
  );

-- Direct UPDATE/DELETE disabled on `service_requests`; mutations go through validated RPCs.

-- Allow request counterparties (motorist <-> assigned verified mechanic) to read safe profile context
create or replace function public.can_view_counterparty_profile(p_target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.service_requests sr
    where (sr.motorist_id = auth.uid() and sr.assigned_mechanic_id = p_target_user_id)
       or (sr.assigned_mechanic_id = auth.uid() and sr.motorist_id = p_target_user_id)
  );
$$;

revoke all on function public.can_view_counterparty_profile(uuid) from public;
grant execute on function public.can_view_counterparty_profile(uuid) to authenticated;

drop policy if exists "profiles_select_counterparty" on public.profiles;
create policy "profiles_select_counterparty"
  on public.profiles for select
  to authenticated
  using (public.can_view_counterparty_profile(id));

drop policy if exists "mechanic_profiles_select_assigned_motorist" on public.mechanic_profiles;
create policy "mechanic_profiles_select_assigned_motorist"
  on public.mechanic_profiles for select
  to authenticated
  using (
    verification_status = 'verified'
    and public.can_view_counterparty_profile(user_id)
  );

-- ---------------------------------------------------------------------------
-- 4. Request Assignments & Dispatch Log
-- ---------------------------------------------------------------------------
create table if not exists public.request_assignments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  mechanic_id uuid not null references public.profiles(id) on delete restrict,
  status text not null check (status in ('offered', 'accepted', 'declined', 'reassigned', 'expired')),
  assigned_by uuid references public.profiles(id) on delete set null,
  reason text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

create index if not exists idx_request_assignments_request
  on public.request_assignments(request_id, created_at desc);

alter table public.request_assignments enable row level security;
alter table public.request_assignments force row level security;

drop policy if exists "request_assignments_select_authorized" on public.request_assignments;
create policy "request_assignments_select_authorized"
  on public.request_assignments for select
  to authenticated
  using (
    mechanic_id = auth.uid()
    or public.current_user_role() = 'admin'
    or exists (
      select 1
      from public.service_requests sr
      where sr.id = request_id
        and sr.motorist_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 5. Versioned Immutable Diagnostic Quotations
-- ---------------------------------------------------------------------------
create table if not exists public.diagnostic_quotes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  mechanic_id uuid not null references public.profiles(id) on delete restrict,
  version int not null check (version >= 1),
  status text not null default 'active' check (status in ('active', 'superseded', 'approved', 'revision_requested')),
  currency text not null default 'BDT',
  line_items jsonb not null default '[]'::jsonb check (jsonb_typeof(line_items) = 'array'),
  labor_total numeric(10, 2) not null check (labor_total >= 0),
  parts_total numeric(10, 2) not null check (parts_total >= 0),
  service_fee numeric(10, 2) not null default 0 check (service_fee >= 0),
  total_amount numeric(10, 2) generated always as (labor_total + parts_total + service_fee) stored,
  mechanic_notes text,
  revision_note text,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (request_id, version)
);

create unique index if not exists idx_diagnostic_quotes_one_active
  on public.diagnostic_quotes(request_id)
  where status = 'active';

create index if not exists idx_diagnostic_quotes_request
  on public.diagnostic_quotes(request_id, version desc);

create or replace function public.guard_quote_immutability()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.request_id is distinct from old.request_id
     or new.mechanic_id is distinct from old.mechanic_id
     or new.version is distinct from old.version
     or new.currency is distinct from old.currency
     or new.line_items is distinct from old.line_items
     or new.labor_total is distinct from old.labor_total
     or new.parts_total is distinct from old.parts_total
     or new.service_fee is distinct from old.service_fee then
    raise exception 'Diagnostic quote amounts and line items are immutable once created'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_quote_immutability on public.diagnostic_quotes;
create trigger trg_guard_quote_immutability
  before update on public.diagnostic_quotes
  for each row execute function public.guard_quote_immutability();

alter table public.diagnostic_quotes enable row level security;
alter table public.diagnostic_quotes force row level security;

drop policy if exists "diagnostic_quotes_select_authorized" on public.diagnostic_quotes;
create policy "diagnostic_quotes_select_authorized"
  on public.diagnostic_quotes for select
  to authenticated
  using (
    mechanic_id = auth.uid()
    or public.current_user_role() = 'admin'
    or exists (
      select 1
      from public.service_requests sr
      where sr.id = request_id
        and sr.motorist_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 6. Notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid references public.service_requests(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient
  on public.notifications(recipient_id, is_read, created_at desc);

create or replace function public.guard_notification_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.recipient_id is distinct from old.recipient_id
     or new.request_id is distinct from old.request_id
     or new.kind is distinct from old.kind
     or new.title is distinct from old.title
     or new.body is distinct from old.body then
    raise exception 'Only is_read may be updated on notifications'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_notification_update on public.notifications;
create trigger trg_guard_notification_update
  before update on public.notifications
  for each row execute function public.guard_notification_update();

alter table public.notifications enable row level security;
alter table public.notifications force row level security;

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (auth.uid() = recipient_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

-- ---------------------------------------------------------------------------
-- 7. Validated Workflow RPCs (Enforced in PostgreSQL)
-- ---------------------------------------------------------------------------

-- 7.1 Mechanic accepts an open request
create or replace function public.mechanic_accept_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.service_requests%rowtype;
begin
  if v_uid is null or not public.is_verified_mechanic(v_uid) then
    raise exception 'Only verified mechanics can accept requests'
      using errcode = '42501';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_req.status <> 'requested' or v_req.assigned_mechanic_id is not null then
    raise exception 'Request is no longer available for assignment'
      using errcode = '22023';
  end if;

  if v_req.motorist_id = v_uid then
    raise exception 'Cannot accept your own motorist request'
      using errcode = '42501';
  end if;

  update public.service_requests
  set assigned_mechanic_id = v_uid,
      status = 'assigned'
  where id = p_request_id;

  insert into public.request_assignments (request_id, mechanic_id, status, assigned_by, responded_at)
  values (p_request_id, v_uid, 'accepted', v_uid, now());

  insert into public.notifications (recipient_id, request_id, kind, title, body)
  values (
    v_req.motorist_id,
    p_request_id,
    'mechanic_assigned',
    'Mechanic assigned to your request',
    'A verified ROADIX mechanic accepted your assistance request.'
  );
end;
$$;

-- 7.2 Mechanic logs decline of an open request
create or replace function public.mechanic_decline_request(
  p_request_id uuid,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
begin
  if v_uid is null or not public.is_verified_mechanic(v_uid) then
    raise exception 'Only verified mechanics can decline requests'
      using errcode = '42501';
  end if;

  select status into v_status
  from public.service_requests
  where id = p_request_id;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_status <> 'requested' then
    raise exception 'Only open requested jobs can be declined'
      using errcode = '22023';
  end if;

  insert into public.request_assignments (request_id, mechanic_id, status, reason, responded_at)
  values (p_request_id, v_uid, 'declined', nullif(trim(coalesce(p_reason, '')), ''), now());
end;
$$;

-- 7.3 Mechanic advances sequential service status (blocks servicing until approved quote)
create or replace function public.mechanic_update_request_status(
  p_request_id uuid,
  p_next_status text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.service_requests%rowtype;
  v_allowed boolean := false;
begin
  if v_uid is null or not public.is_verified_mechanic(v_uid) then
    raise exception 'Only verified mechanics can update request progress'
      using errcode = '42501';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_req.assigned_mechanic_id <> v_uid then
    raise exception 'Only the assigned mechanic can advance this request'
      using errcode = '42501';
  end if;

  v_allowed := case
    when v_req.status = 'assigned' and p_next_status = 'en_route' then true
    when v_req.status = 'en_route' and p_next_status = 'arrived' then true
    when v_req.status = 'arrived' and p_next_status = 'diagnosing' then true
    when v_req.status = 'quote_approved' and p_next_status = 'servicing' then exists (
      select 1 from public.diagnostic_quotes dq
      where dq.request_id = p_request_id and dq.status = 'approved'
    )
    when v_req.status = 'servicing' and p_next_status = 'completed' then true
    when v_req.status in ('diagnosing', 'quote_pending') and p_next_status = 'escalated_towing' then true
    else false
  end;

  if not v_allowed then
    raise exception 'Invalid status transition from % to %', v_req.status, p_next_status
      using errcode = '22023';
  end if;

  update public.service_requests
  set status = p_next_status,
      completed_at = case when p_next_status = 'completed' then now() else completed_at end
  where id = p_request_id;

  insert into public.notifications (recipient_id, request_id, kind, title, body)
  values (
    v_req.motorist_id,
    p_request_id,
    'status_updated',
    'Service status updated: ' || replace(p_next_status, '_', ' '),
    'Your assigned mechanic updated the assistance status to ' || replace(p_next_status, '_', ' ') || '.'
  );
end;
$$;

-- 7.4 Mechanic submits itemized diagnostic quote (versioned)
create or replace function public.mechanic_submit_quote(
  p_request_id uuid,
  p_line_items jsonb,
  p_labor_total numeric,
  p_parts_total numeric,
  p_service_fee numeric default 0,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.service_requests%rowtype;
  v_next_version int;
  v_quote_id uuid;
begin
  if v_uid is null or not public.is_verified_mechanic(v_uid) then
    raise exception 'Only verified mechanics can submit quotations'
      using errcode = '42501';
  end if;

  if p_labor_total < 0 or p_parts_total < 0 or coalesce(p_service_fee, 0) < 0 then
    raise exception 'Quote totals cannot be negative' using errcode = '22023';
  end if;

  if (p_labor_total + p_parts_total + coalesce(p_service_fee, 0)) <= 0 then
    raise exception 'Quote total must be greater than zero' using errcode = '22023';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_req.assigned_mechanic_id <> v_uid then
    raise exception 'Only the assigned mechanic can quote this request'
      using errcode = '42501';
  end if;

  if v_req.status not in ('arrived', 'diagnosing', 'quote_pending') then
    raise exception 'Quotes can only be submitted during diagnosis or revision (current status: %)', v_req.status
      using errcode = '22023';
  end if;

  update public.diagnostic_quotes
  set status = 'superseded'
  where request_id = p_request_id
    and status in ('active', 'revision_requested');

  select coalesce(max(version), 0) + 1 into v_next_version
  from public.diagnostic_quotes
  where request_id = p_request_id;

  insert into public.diagnostic_quotes (
    request_id,
    mechanic_id,
    version,
    status,
    line_items,
    labor_total,
    parts_total,
    service_fee,
    mechanic_notes
  )
  values (
    p_request_id,
    v_uid,
    v_next_version,
    'active',
    coalesce(p_line_items, '[]'::jsonb),
    p_labor_total,
    p_parts_total,
    coalesce(p_service_fee, 0),
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning id into v_quote_id;

  update public.service_requests
  set status = 'quote_pending'
  where id = p_request_id;

  insert into public.notifications (recipient_id, request_id, kind, title, body)
  values (
    v_req.motorist_id,
    p_request_id,
    'quote_received',
    'Quotation v' || v_next_version || ' received',
    'Review the itemized diagnostic quote before repairs can begin.'
  );

  return v_quote_id;
end;
$$;

-- 7.5 Motorist approves or requests revision of active quote
create or replace function public.motorist_respond_to_quote(
  p_quote_id uuid,
  p_action text,
  p_revision_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quote public.diagnostic_quotes%rowtype;
  v_req public.service_requests%rowtype;
  v_note text := nullif(trim(coalesce(p_revision_note, '')), '');
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_quote
  from public.diagnostic_quotes
  where id = p_quote_id
  for update;

  if not found then
    raise exception 'Quotation not found' using errcode = 'P0002';
  end if;

  select * into v_req
  from public.service_requests
  where id = v_quote.request_id
  for update;

  if v_req.motorist_id <> v_uid then
    raise exception 'Only the requesting motorist may respond to this quotation'
      using errcode = '42501';
  end if;

  if v_quote.status <> 'active' then
    raise exception 'Only the active quotation version can be approved or revised'
      using errcode = '22023';
  end if;

  if p_action = 'approve' then
    update public.diagnostic_quotes
    set status = 'approved',
        approved_by = v_uid,
        approved_at = now()
    where id = p_quote_id;

    update public.service_requests
    set status = 'quote_approved'
    where id = v_req.id;

    insert into public.notifications (recipient_id, request_id, kind, title, body)
    values (
      v_quote.mechanic_id,
      v_req.id,
      'quote_approved',
      'Quotation v' || v_quote.version || ' approved by motorist',
      'Motorist approved the quote. You may now begin servicing.'
    );
  elsif p_action = 'request_revision' then
    if v_note is null then
      raise exception 'A revision note is required when requesting quote changes'
        using errcode = '22023';
    end if;

    update public.diagnostic_quotes
    set status = 'revision_requested',
        revision_note = v_note
    where id = p_quote_id;

    update public.service_requests
    set status = 'diagnosing'
    where id = v_req.id;

    insert into public.notifications (recipient_id, request_id, kind, title, body)
    values (
      v_quote.mechanic_id,
      v_req.id,
      'quote_revision_requested',
      'Quote revision requested (v' || v_quote.version || ')',
      v_note
    );
  else
    raise exception 'Invalid quote action: %', p_action using errcode = '22023';
  end if;
end;
$$;

-- 7.6 Motorist cancels own pre-servicing request
create or replace function public.motorist_cancel_request(
  p_request_id uuid,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.service_requests%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_req.motorist_id <> v_uid then
    raise exception 'Only the request owner can cancel this request'
      using errcode = '42501';
  end if;

  if v_req.status not in ('requested', 'assigned', 'en_route', 'arrived', 'diagnosing', 'quote_pending') then
    raise exception 'Cannot cancel request once servicing or closure has occurred (status: %)', v_req.status
      using errcode = '22023';
  end if;

  update public.service_requests
  set status = 'cancelled',
      cancelled_at = now(),
      cancellation_reason = nullif(trim(coalesce(p_reason, '')), '')
  where id = p_request_id;

  if v_req.assigned_mechanic_id is not null then
    insert into public.notifications (recipient_id, request_id, kind, title, body)
    values (
      v_req.assigned_mechanic_id,
      p_request_id,
      'request_cancelled',
      'Motorist cancelled request',
      coalesce(nullif(trim(coalesce(p_reason, '')), ''), 'The motorist cancelled the assistance request.')
    );
  end if;
end;
$$;

-- 7.7 Admin manual mechanic assignment / reassignment (with mandatory audit log)
create or replace function public.admin_reassign_request(
  p_request_id uuid,
  p_mechanic_user_id uuid,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_req public.service_requests%rowtype;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if v_actor is null or public.current_user_role() <> 'admin' then
    raise exception 'Only administrators may reassign assistance requests'
      using errcode = '42501';
  end if;

  if v_reason is null then
    raise exception 'An operational reason is required for manual reassignment'
      using errcode = '22023';
  end if;

  if not public.is_verified_mechanic(p_mechanic_user_id) then
    raise exception 'Target mechanic must have role mechanic and status verified'
      using errcode = '22023';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found' using errcode = 'P0002';
  end if;

  if v_req.status in ('completed', 'cancelled', 'escalated_towing') then
    raise exception 'Cannot reassign closed request (status: %)', v_req.status
      using errcode = '22023';
  end if;

  update public.service_requests
  set assigned_mechanic_id = p_mechanic_user_id,
      status = case when status = 'requested' then 'assigned' else status end
  where id = p_request_id;

  insert into public.request_assignments (request_id, mechanic_id, status, assigned_by, reason, responded_at)
  values (p_request_id, p_mechanic_user_id, 'reassigned', v_actor, v_reason, now());

  insert into public.admin_audit_logs (actor_id, action, target_type, target_id, reason, metadata)
  values (
    v_actor,
    'request_reassigned',
    'service_request',
    p_request_id,
    v_reason,
    jsonb_build_object(
      'previous_mechanic_id', v_req.assigned_mechanic_id,
      'new_mechanic_id', p_mechanic_user_id
    )
  );

  insert into public.notifications (recipient_id, request_id, kind, title, body)
  values
    (v_req.motorist_id, p_request_id, 'admin_reassigned', 'Operations updated mechanic assignment', v_reason),
    (p_mechanic_user_id, p_request_id, 'admin_assigned', 'Operations assigned a roadside request', v_reason);
end;
$$;

-- 7.8 Admin real-time counts RPC
create or replace function public.admin_get_overview_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.current_user_role() <> 'admin' then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'totalUsers', (select count(*) from public.profiles),
    'motoristCount', (select count(*) from public.profiles where role = 'motorist'),
    'verifiedMechanicCount', (select count(*) from public.mechanic_profiles where verification_status = 'verified'),
    'pendingMechanicCount', (select count(*) from public.mechanic_profiles where verification_status = 'pending'),
    'openRequestCount', (select count(*) from public.service_requests where status = 'requested'),
    'activeRequestCount', (select count(*) from public.service_requests where status in ('assigned','en_route','arrived','diagnosing','quote_pending','quote_approved','servicing')),
    'completedRequestCount', (select count(*) from public.service_requests where status = 'completed'),
    'auditLogCount', (select count(*) from public.admin_audit_logs)
  );
end;
$$;

revoke all on function public.mechanic_accept_request(uuid) from public;
grant execute on function public.mechanic_accept_request(uuid) to authenticated;

revoke all on function public.mechanic_decline_request(uuid, text) from public;
grant execute on function public.mechanic_decline_request(uuid, text) to authenticated;

revoke all on function public.mechanic_update_request_status(uuid, text) from public;
grant execute on function public.mechanic_update_request_status(uuid, text) to authenticated;

revoke all on function public.mechanic_submit_quote(uuid, jsonb, numeric, numeric, numeric, text) from public;
grant execute on function public.mechanic_submit_quote(uuid, jsonb, numeric, numeric, numeric, text) to authenticated;

revoke all on function public.motorist_respond_to_quote(uuid, text, text) from public;
grant execute on function public.motorist_respond_to_quote(uuid, text, text) to authenticated;

revoke all on function public.motorist_cancel_request(uuid, text) from public;
grant execute on function public.motorist_cancel_request(uuid, text) to authenticated;

revoke all on function public.admin_reassign_request(uuid, uuid, text) from public;
grant execute on function public.admin_reassign_request(uuid, uuid, text) to authenticated;

revoke all on function public.admin_get_overview_stats() from public;
grant execute on function public.admin_get_overview_stats() to authenticated;
