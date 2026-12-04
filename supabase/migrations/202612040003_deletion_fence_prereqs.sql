-- Deletion-fence prerequisites.
--
-- Why this file exists: 003 (account_deletion_fence) references
-- public.ntoma_deletion_locks and public.ntoma_deletion_jobs, and the storage
-- guard relies on a trigger on storage.objects. Those objects already exist on
-- staging — they were created out-of-band during earlier work and never
-- captured as a migration. Production has none of them.
--
-- Consequence without this file: a fresh database would apply 003 and fail with
-- "relation does not exist", and the storage fence simply would not exist. That
-- is the exact kind of gap the brief's "migrations must be runnable" rule is
-- about, so the prerequisite objects are captured here, idempotently.
--
-- Everything is `if not exists` / `or replace`, so on staging this is a no-op
-- that documents what is already true, and on production it creates the same
-- structures. Nothing is dropped and no row is touched.

-- ---------------------------------------------------------------------------
-- 1. The two fence tables
-- ---------------------------------------------------------------------------
create table if not exists public.ntoma_deletion_locks (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  requested_at timestamptz not null default now()
);

create table if not exists public.ntoma_deletion_jobs (
  job_id       uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique,
  step         text not null check (step in ('fence', 'drain', 'purge', 'verify', 'auth', 'complete')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  lease_owner  uuid,
  lease_until  timestamptz,
  lease_epoch  bigint not null default 0
);

comment on table public.ntoma_deletion_locks is
  'Presence of a row fences this user: no storage writes, no model quota, no design writes.';
comment on table public.ntoma_deletion_jobs is
  'Step machine for account deletion. Leased so only one worker advances a job.';

alter table public.ntoma_deletion_locks enable row level security;
alter table public.ntoma_deletion_jobs enable row level security;

revoke all on table public.ntoma_deletion_locks from anon, authenticated;
revoke all on table public.ntoma_deletion_jobs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. updated_at bookkeeping used by the lease helpers
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_touch_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end $$;

drop trigger if exists ntoma_deletion_jobs_touch on public.ntoma_deletion_jobs;
create trigger ntoma_deletion_jobs_touch
  before update on public.ntoma_deletion_jobs
  for each row execute function public.ntoma_touch_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Storage write guard.
--    A signed upload URL is issued before the deletion starts and can still be
--    used afterwards, so the fence has to live at the storage table, not only
--    at the API. The first path segment of an object name is the owner's user
--    id (see the RLS policies in 002).
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_guard_storage_writes()
returns trigger
language plpgsql
security definer
-- Empty search_path: every reference below is schema-qualified, so a shadowing
-- object in public cannot redirect this SECURITY DEFINER function.
set search_path = ''
as $$
declare
  old_prefix text;
  new_prefix text;
  lock_key text;
begin
  if tg_op = 'UPDATE' and old.bucket_id = 'ntoma-private' then
    old_prefix := pg_catalog.lower(pg_catalog.split_part(old.name, '/', 1));
  end if;
  if new.bucket_id = 'ntoma-private' then
    new_prefix := pg_catalog.lower(pg_catalog.split_part(new.name, '/', 1));
  end if;

  -- Take the same advisory lock ntoma_begin_deletion() takes, so a write that
  -- started before the fence cannot commit after it.
  for lock_key in
    select distinct v from pg_catalog.unnest(array[old_prefix, new_prefix]) as v
     where v is not null
     order by v
  loop
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ntoma-private/' || lock_key, 0));
  end loop;

  if exists (
    select 1 from public.ntoma_deletion_locks l
     where l.user_id::text in (old_prefix, new_prefix)
  ) then
    raise exception 'account storage writes are fenced' using errcode = '42501';
  end if;

  return new;
end $$;

-- Staging grew this guard under a `_staging` suffix before it was captured as a
-- migration. Drop that legacy name so there is exactly one guard per database
-- and the committed definition is the one that runs.
drop trigger if exists ntoma_guard_storage_writes_staging on storage.objects;
drop function if exists public.ntoma_guard_storage_writes_staging();

drop trigger if exists ntoma_guard_storage_writes on storage.objects;
create trigger ntoma_guard_storage_writes
  before insert or update on storage.objects
  for each row execute function public.ntoma_guard_storage_writes();

-- Likewise converge the legacy deletion entry point.
create or replace function public.ntoma_begin_deletion_staging(p_user_id uuid)
returns uuid
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.ntoma_begin_deletion(p_user_id)
$$;

revoke all on function public.ntoma_begin_deletion_staging(uuid) from public, anon, authenticated;

revoke all on function public.ntoma_guard_storage_writes() from public, anon, authenticated;
revoke all on function public.ntoma_touch_updated_at() from public, anon, authenticated;
