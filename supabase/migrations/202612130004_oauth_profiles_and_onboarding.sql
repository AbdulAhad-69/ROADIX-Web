-- ROADIX Web — OAuth Profile Support & Mechanic Onboarding RPC
-- Target: Dedicated ROADIX Web Supabase project ONLY (qxintplwknofnzdzhqhh).

-- 1. Persist OAuth profile avatars safely
alter table public.profiles
  add column if not exists avatar_url text;

-- 2. Upgrade signup trigger to normalize Google, GitHub, Facebook & email metadata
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
  v_avatar_url text;
begin
  v_raw_requested := lower(trim(coalesce(new.raw_user_meta_data->>'requested_role', 'motorist')));
  if v_raw_requested = 'mechanic' then
    v_requested_role := 'mechanic';
  else
    v_requested_role := 'motorist';
  end if;

  v_full_name := trim(coalesce(
    nullif(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'user_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'preferred_username', '')), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'ROADIX User'
  ));
  if char_length(v_full_name) < 2 then
    v_full_name := 'ROADIX User';
  end if;

  v_phone := nullif(trim(coalesce(new.raw_user_meta_data->>'phone', '')), '');
  v_workshop_name := nullif(trim(coalesce(new.raw_user_meta_data->>'workshop_name', '')), '');
  v_avatar_url := nullif(trim(coalesce(
    nullif(trim(coalesce(new.raw_user_meta_data->>'avatar_url', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'picture', '')), ''),
    ''
  )), '');

  insert into public.profiles (id, email, full_name, phone, avatar_url, role, requested_role)
  values (new.id, new.email, v_full_name, v_phone, v_avatar_url, 'motorist', v_requested_role)
  on conflict (id) do update
  set email = coalesce(excluded.email, public.profiles.email),
      avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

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

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- 3. Authenticated Motorist / OAuth User -> Submit Mechanic Onboarding Application
create or replace function public.submit_mechanic_onboarding(p_workshop_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_workshop text := trim(coalesce(p_workshop_name, ''));
  v_current_role public.app_role;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if char_length(v_workshop) < 2 then
    raise exception 'Workshop or mobile unit name must be at least 2 characters'
      using errcode = '22023';
  end if;

  select role into v_current_role
  from public.profiles
  where id = v_uid
  for update;

  if not found then
    raise exception 'Account profile not found' using errcode = 'P0002';
  end if;

  if v_current_role = 'admin' then
    raise exception 'Administrator accounts cannot convert to mechanic onboarding'
      using errcode = '42501';
  end if;

  update public.profiles
  set requested_role = 'mechanic'
  where id = v_uid;

  insert into public.mechanic_profiles (
    user_id,
    workshop_name,
    verification_status,
    is_online
  )
  values (
    v_uid,
    v_workshop,
    'pending',
    false
  )
  on conflict (user_id) do update
  set workshop_name = excluded.workshop_name,
      verification_status = case
        when public.mechanic_profiles.verification_status = 'verified' then 'verified'::public.mechanic_verification_status
        else 'pending'::public.mechanic_verification_status
      end,
      is_online = case
        when public.mechanic_profiles.verification_status = 'verified' then public.mechanic_profiles.is_online
        else false
      end,
      rejection_reason = case
        when public.mechanic_profiles.verification_status = 'verified' then public.mechanic_profiles.rejection_reason
        else null
      end;
end;
$$;

revoke all on function public.submit_mechanic_onboarding(text) from public, anon;
grant execute on function public.submit_mechanic_onboarding(text) to authenticated;
