-- Account-deletion fence, part two (see 003 for the tables it builds on).
--
-- Context — verified against the live databases, not assumed:
--   • Production (rpvgbmbarzsbelhbzxni) currently has only public.ntoma_designs.
--     None of the quota, catalogue or deletion objects exist there yet.
--   • Staging (hylagvuwivgayyeiioxx) already has ntoma_account_locks,
--     ntoma_deletion_locks, ntoma_deletion_jobs, ntoma_begin_deletion_staging()
--     and ntoma_writes_unlocked().
--   => This migration EXTENDS that existing design. It does not introduce a
--      second, competing fence.
--
-- Two real gaps, both found by reading the deployed definitions:
--
-- Gap 1 — the gateway ignores the deletion fence.
--   ntoma_gateway_reserve() consults only ntoma_account_locks. An account with
--   a deletion job in flight (ntoma_deletion_locks) but no account-lock row is
--   still admitted: it can spend model quota, and a signed upload can start
--   while its storage prefix is being drained. ntoma_user_fenced() below unifies
--   the two, and reserve()/is_locked() are redefined to use it.
--
-- Gap 2 — nothing stops the same address re-registering mid-deletion.
--   Both lock tables cascade from auth.users, so the fence vanishes exactly when
--   the account row does. The tombstone is keyed on a one-way hash of the email,
--   survives the cascade, and lets the gateway refuse to restore access while a
--   deletion is unfinished.
--
-- Gap 3 — the existing ntoma_* policies on ntoma_designs are PERMISSIVE, so a
--   locked account could still read and write its own rows. RESTRICTIVE policies
--   below make either lock win over every permissive policy without replacing
--   them.
--
-- Everything here is additive or a redefinition whose behaviour only becomes
-- stricter. No customer row is read, moved or deleted. Applying this is
-- reversible by dropping the two functions/policies and the tombstone table.

-- ---------------------------------------------------------------------------
-- 1. Unify "is this identity fenced?"
--    Depends on both lock tables, so it must follow them. Staging has them;
--    a fresh environment creates them in 001.
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_user_fenced(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.ntoma_account_locks where user_id = p_user)
      or exists (select 1 from public.ntoma_deletion_locks where user_id = p_user)
$$;

comment on function public.ntoma_user_fenced(uuid) is
  'True when either the account lock or an in-flight deletion job marks this user.';

-- ntoma_is_locked() must agree with the fence. The deployed version consulted
-- only ntoma_account_locks, so an account with a deletion job but no lock row
-- reported "not locked" while being refused by reserve(). Verified on staging:
-- before this change is_locked=false and user_fenced=true for the same user.
create or replace function public.ntoma_is_locked(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.ntoma_user_fenced(p_user)
$$;

revoke all on function public.ntoma_user_fenced(uuid) from public, anon, authenticated;
revoke all on function public.ntoma_is_locked(uuid) from public, anon, authenticated;
grant execute on function public.ntoma_is_locked(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 2. Tombstones
-- ---------------------------------------------------------------------------
create table if not exists public.ntoma_account_tombstones (
  email_hash   text primary key,
  user_id      uuid not null,
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  reason       text not null default 'user-request',
  constraint ntoma_account_tombstones_hash_format check (email_hash ~ '^[0-9a-f]{64}$')
);

comment on table public.ntoma_account_tombstones is
  'One-way hashes for deleted/deleting accounts. Survives auth.users deletion. Never stores an address.';
comment on column public.ntoma_account_tombstones.email_hash is
  'sha256(lower(trim(email))) as hex. Not reversible by a reader of this table.';

alter table public.ntoma_account_tombstones enable row level security;
revoke all on table public.ntoma_account_tombstones from anon, authenticated;

create or replace function public.ntoma_account_tombstone_add(p_user uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_user is null or p_email is null or length(trim(p_email)) = 0 then
    raise exception 'user and email are required' using errcode = '22023';
  end if;
  insert into public.ntoma_account_tombstones (email_hash, user_id, requested_at)
  values (encode(sha256(lower(trim(p_email))::bytea), 'hex'), p_user, now())
  on conflict (email_hash) do update
    set user_id = excluded.user_id,
        requested_at = now(),
        completed_at = null;
end $$;

create or replace function public.ntoma_account_tombstone_complete(p_user uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.ntoma_account_tombstones
     set completed_at = now()
   where user_id = p_user and completed_at is null
$$;

/** True when a deletion for this address has not finished. Safe to call on signup. */
create or replace function public.ntoma_account_deletion_pending(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.ntoma_account_tombstones
     where email_hash = encode(sha256(lower(trim(p_email))::bytea), 'hex')
       and completed_at is null
  )
$$;

revoke all on function public.ntoma_account_tombstone_add(uuid, text) from public, anon, authenticated;
revoke all on function public.ntoma_account_tombstone_complete(uuid) from public, anon, authenticated;
revoke all on function public.ntoma_account_deletion_pending(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Begin a deletion: same advisory lock and fence insert as the staging
--    helper, plus the tombstone as an atomic first step.
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_begin_deletion(p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_job uuid;
  v_email text;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'unknown user' using errcode = '22023';
  end if;

  select email into v_email from auth.users where id = p_user_id;

  -- Serialise on the storage prefix so a signed upload in flight cannot
  -- interleave with the storage drain.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ntoma-private/' || p_user_id::text, 0));

  insert into public.ntoma_deletion_locks (user_id) values (p_user_id) on conflict (user_id) do nothing;
  insert into public.ntoma_deletion_jobs (job_id, user_id, step)
  values (pg_catalog.gen_random_uuid(), p_user_id, 'fence')
  on conflict (user_id) do nothing;

  if v_email is not null then
    perform public.ntoma_account_tombstone_add(p_user_id, v_email);
  end if;

  select job_id into strict v_job from public.ntoma_deletion_jobs where user_id = p_user_id;
  return v_job;
end $$;

revoke all on function public.ntoma_begin_deletion(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Restrictive policies: either lock now wins over the permissive policies.
-- ---------------------------------------------------------------------------
drop policy if exists ntoma_lock_blocks_designs on public.ntoma_designs;
create policy ntoma_lock_blocks_designs on public.ntoma_designs
  as restrictive for all to authenticated
  using (not public.ntoma_user_fenced(auth.uid()))
  with check (not public.ntoma_user_fenced(auth.uid()));

drop policy if exists ntoma_lock_blocks_assets on storage.objects;
create policy ntoma_lock_blocks_assets on storage.objects
  as restrictive for all to authenticated
  using (
    bucket_id <> 'ntoma-private'
    or not public.ntoma_user_fenced(auth.uid())
  )
  with check (
    bucket_id <> 'ntoma-private'
    or not public.ntoma_user_fenced(auth.uid())
  );

-- Policies evaluate the helper as the calling role, so it needs EXECUTE. It is
-- SECURITY DEFINER and returns a single boolean — it exposes no rows.
grant execute on function public.ntoma_user_fenced(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Redefine reserve() so the fence is honoured BEFORE quota is consumed.
--    Otherwise identical to the deployed function.
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_gateway_reserve(
  p_user uuid,
  p_user_limit integer default 8,
  p_global_limit integer default 150,
  p_concurrency integer default 1
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_day date := public.ntoma_utc_day();
  v_locked boolean;
  v_user_requests integer := 0;
  v_global_requests integer := 0;
  v_in_flight integer := 0;
begin
  if p_user is null then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_user', 'locked', false, 'concurrent', 0);
  end if;

  select public.ntoma_user_fenced(p_user) into v_locked;
  if v_locked then
    return jsonb_build_object('allowed', false, 'reason', 'account_locked', 'locked', true, 'concurrent', 0,
      'user_used', 0, 'user_limit', p_user_limit, 'global_used', 0, 'global_limit', p_global_limit);
  end if;

  insert into public.ntoma_ai_user_usage as u (day, user_id, requests, in_flight)
  values (v_day, p_user, 0, 0)
  on conflict (day, user_id) do update set updated_at = now()
  returning u.requests, u.in_flight into v_user_requests, v_in_flight;

  insert into public.ntoma_ai_usage as g (day, requests)
  values (v_day, 0)
  on conflict (day) do update set updated_at = now()
  returning g.requests into v_global_requests;

  if v_in_flight >= p_concurrency then
    return jsonb_build_object('allowed', false, 'reason', 'concurrent', 'locked', false, 'concurrent', v_in_flight,
      'user_used', v_user_requests, 'user_limit', p_user_limit, 'global_used', v_global_requests, 'global_limit', p_global_limit);
  end if;
  if v_user_requests >= p_user_limit then
    return jsonb_build_object('allowed', false, 'reason', 'user_limit', 'locked', false, 'concurrent', v_in_flight,
      'user_used', v_user_requests, 'user_limit', p_user_limit, 'global_used', v_global_requests, 'global_limit', p_global_limit);
  end if;
  if v_global_requests >= p_global_limit then
    return jsonb_build_object('allowed', false, 'reason', 'global_limit', 'locked', false, 'concurrent', v_in_flight,
      'user_used', v_user_requests, 'user_limit', p_user_limit, 'global_used', v_global_requests, 'global_limit', p_global_limit);
  end if;

  update public.ntoma_ai_user_usage
    set requests = requests + 1, in_flight = in_flight + 1, updated_at = now()
    where day = v_day and user_id = p_user;
  update public.ntoma_ai_usage set requests = requests + 1, updated_at = now() where day = v_day;

  return jsonb_build_object('allowed', true, 'reason', 'ok', 'locked', false, 'concurrent', v_in_flight,
    'user_used', v_user_requests + 1, 'user_limit', p_user_limit,
    'global_used', v_global_requests + 1, 'global_limit', p_global_limit);
end;
$$;

revoke all on function public.ntoma_gateway_reserve(uuid, integer, integer, integer) from public, anon, authenticated;

-- sha256() comes from pgcrypto, which Supabase installs in the extensions schema.
create extension if not exists pgcrypto with schema extensions;
