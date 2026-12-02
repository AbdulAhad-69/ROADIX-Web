-- ROADIX Web — OAuth Account Linking Sync & Profile Self-Healing Migration
-- Target: Dedicated ROADIX Web Supabase project ONLY (qxintplwknofnzdzhqhh).
-- Ensures linked OAuth identities (Google, GitHub, Facebook) sync avatar/email
-- and authenticated users can self-heal missing profile rows without role escalation.

-- 1. Sync updated auth.users email / OAuth metadata (e.g. account linking)
create or replace function public.handle_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_candidate_name text;
  v_avatar_url text;
begin
  v_candidate_name := trim(coalesce(
    nullif(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'user_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'preferred_username', '')), ''),
    ''
  ));

  v_avatar_url := nullif(trim(coalesce(
    nullif(trim(coalesce(new.raw_user_meta_data->>'avatar_url', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'picture', '')), ''),
    ''
  )), '');

  update public.profiles
  set email = coalesce(new.email, public.profiles.email),
      avatar_url = coalesce(v_avatar_url, public.profiles.avatar_url),
      full_name = case
        when public.profiles.full_name = 'ROADIX User' and char_length(v_candidate_name) >= 2
          then v_candidate_name
        else public.profiles.full_name
      end
  where id = new.id;

  return new;
end;
$$;

revoke all on function public.handle_user_updated() from public, anon, authenticated;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, raw_user_meta_data on auth.users
  for each row execute function public.handle_user_updated();

-- 2. Idempotent self-healing profile RPC for authenticated sessions
create or replace function public.ensure_user_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_user record;
  v_raw_requested text;
  v_requested_role public.app_role;
  v_full_name text;
  v_phone text;
  v_workshop_name text;
  v_avatar_url text;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select id, email, raw_user_meta_data
  into v_user
  from auth.users
  where id = v_uid;

  if not found then
    raise exception 'Authenticated user record not found' using errcode = 'P0002';
  end if;

  v_raw_requested := lower(trim(coalesce(v_user.raw_user_meta_data->>'requested_role', 'motorist')));
  if v_raw_requested = 'mechanic' then
    v_requested_role := 'mechanic';
  else
    v_requested_role := 'motorist';
  end if;

  v_full_name := trim(coalesce(
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'full_name', '')), ''),
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'name', '')), ''),
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'user_name', '')), ''),
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'preferred_username', '')), ''),
    nullif(split_part(coalesce(v_user.email, ''), '@', 1), ''),
    'ROADIX User'
  ));
  if char_length(v_full_name) < 2 then
    v_full_name := 'ROADIX User';
  end if;

  v_phone := nullif(trim(coalesce(v_user.raw_user_meta_data->>'phone', '')), '');
  v_workshop_name := nullif(trim(coalesce(v_user.raw_user_meta_data->>'workshop_name', '')), '');
  v_avatar_url := nullif(trim(coalesce(
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'avatar_url', '')), ''),
    nullif(trim(coalesce(v_user.raw_user_meta_data->>'picture', '')), ''),
    ''
  )), '');

  insert into public.profiles (id, email, full_name, phone, avatar_url, role, requested_role)
  values (v_user.id, v_user.email, v_full_name, v_phone, v_avatar_url, 'motorist', v_requested_role)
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
      v_user.id,
      v_workshop_name,
      'pending',
      false
    )
    on conflict (user_id) do nothing;
  end if;
end;
$$;

revoke all on function public.ensure_user_profile() from public, anon;
grant execute on function public.ensure_user_profile() to authenticated;
