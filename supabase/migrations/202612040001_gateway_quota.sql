-- Ntoma gateway: durable quota, concurrency and lock admission.
--
-- Applied to staging first, then reviewed before production. Everything here is
-- server-only: EXECUTE is granted to service_role and revoked from anon and
-- authenticated, so a browser session can never call it directly.
--
-- Counters are keyed by UTC day. The single INSERT ... ON CONFLICT statement is
-- atomic, so concurrent requests from different Cloudflare locations observe
-- one row per day and cannot both slip past a limit.

create table if not exists public.ntoma_ai_usage (
  day date primary key,
  requests integer not null default 0 check (requests >= 0),
  updated_at timestamptz not null default now()
);

alter table public.ntoma_ai_usage enable row level security;
-- No policies on purpose: nothing but service_role may read or write this table.
-- Supabase grants table privileges to anon/authenticated by default; revoke them
-- so RLS is not the only barrier (verified on staging 2026-12-04).

create table if not exists public.ntoma_ai_user_usage (
  day date not null,
  user_id uuid not null,
  requests integer not null default 0 check (requests >= 0),
  in_flight integer not null default 0 check (in_flight >= 0),
  updated_at timestamptz not null default now(),
  primary key (day, user_id)
);

alter table public.ntoma_ai_user_usage enable row level security;

-- Permanent account-deletion locks. Deliberately NOT a foreign key to
-- auth.users: the tombstone must outlive auth deletion, which the old draft
-- (ON DELETE CASCADE) could not do.
create table if not exists public.ntoma_account_locks (
  user_id uuid primary key,
  locked_at timestamptz not null default now(),
  reason text not null default 'requested',
  request_source text
);

alter table public.ntoma_account_locks enable row level security;

create or replace function public.ntoma_utc_day()
returns date
language sql
stable
as $$ select (now() at time zone 'utc')::date $$;

revoke all on table public.ntoma_ai_usage from anon, authenticated;
revoke all on table public.ntoma_ai_user_usage from anon, authenticated;
revoke all on table public.ntoma_account_locks from anon, authenticated;

revoke all on function public.ntoma_utc_day() from public, anon, authenticated;

/**
 * Reserve one generation slot.
 *  - fails if the account is locked for deletion
 *  - enforces a per-user daily limit and a global daily limit
 *  - enforces a per-user in-flight ceiling (released by ntoma_gateway_release)
 * Returns a single json object; no row data is exposed.
 */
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

  select exists(select 1 from public.ntoma_account_locks l where l.user_id = p_user) into v_locked;
  if v_locked then
    return jsonb_build_object('allowed', false, 'reason', 'account_locked', 'locked', true, 'concurrent', 0,
      'user_used', 0, 'user_limit', p_user_limit, 'global_used', 0, 'global_limit', p_global_limit);
  end if;

  -- Serialise reservation per user, then check the global row.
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

create or replace function public.ntoma_gateway_release(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_day date := public.ntoma_utc_day();
begin
  update public.ntoma_ai_user_usage
    set in_flight = greatest(in_flight - 1, 0), updated_at = now()
    where day = v_day and user_id = p_user;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.ntoma_gateway_refund(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_day date := public.ntoma_utc_day();
begin
  update public.ntoma_ai_user_usage
    set requests = greatest(requests - 1, 0), updated_at = now()
    where day = v_day and user_id = p_user;
  update public.ntoma_ai_usage
    set requests = greatest(requests - 1, 0), updated_at = now()
    where day = v_day;
  return jsonb_build_object('ok', true);
end;
$$;

/** True while an account is locked for deletion. Service-role only. */
create or replace function public.ntoma_is_locked(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$ select exists(select 1 from public.ntoma_account_locks where user_id = p_user) $$;

revoke all on function public.ntoma_gateway_reserve(uuid, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.ntoma_gateway_release(uuid) from public, anon, authenticated;
revoke all on function public.ntoma_gateway_refund(uuid) from public, anon, authenticated;
revoke all on function public.ntoma_is_locked(uuid) from public, anon, authenticated;

grant execute on function public.ntoma_gateway_reserve(uuid, integer, integer, integer) to service_role;
grant execute on function public.ntoma_gateway_release(uuid) to service_role;
grant execute on function public.ntoma_gateway_refund(uuid) to service_role;
grant execute on function public.ntoma_is_locked(uuid) to service_role;
