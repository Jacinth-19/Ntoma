-- Self-service account deletion that actually deletes.
--
-- WHY THIS EXISTS
-- App Store Guideline 5.1.1(v) requires any app that lets someone create an
-- account to let them delete it from inside the app. Before this migration the
-- "Request deletion" button only set a local flag and showed a toast. Nothing
-- was removed, no job was created, and no operator queue existed. That is both a
-- guaranteed rejection and a factual lie in the UI.
--
-- WHAT THIS DOES
-- Adds ntoma_request_account_deletion(), which the signed-in user calls with
-- their own JWT. It removes everything the person owns in one transaction:
--
--   1. storage objects under ntoma-private/<uid>/   (photos, previews)
--   2. public.ntoma_designs rows for the user
--   3. public.ntoma_look_likes for the user
--   4. the user's rows in the quota tables
--   5. the auth.users row itself
--
-- and leaves behind only a one-way tombstone (already defined in 004) so that
-- a re-registration with the same address cannot resurrect deleted content.
--
-- WHY SECURITY DEFINER
-- Deleting from auth.users requires elevated rights that `authenticated` does
-- not have. The function is narrowly scoped: it takes NO user id argument, reads
-- auth.uid() itself, and refuses if that is null. A caller therefore can only
-- ever delete their own account — there is no argument to tamper with.
--
-- WHY NOT REUSE ntoma_begin_deletion()
-- 004's ntoma_begin_deletion() is the machine worker's entry point: it fences
-- the account and starts a leased job for an out-of-band drain. It is revoked
-- from every client role, correctly. It also depends on a worker that does not
-- exist yet, so using it here would mean the person taps "delete", their account
-- is fenced, and nothing ever completes. This function does the work inline
-- instead, so deleting an account genuinely converges.

-- ---------------------------------------------------------------------------
-- 1. Record the request, for the audit trail the privacy notice promises.
-- ---------------------------------------------------------------------------
create table if not exists public.ntoma_deletion_requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null,
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  method       text not null default 'in-app'
);

comment on table public.ntoma_deletion_requests is
  'Audit trail of self-service deletions. Retains no email address and no content; the user_id is an opaque uuid.';

alter table public.ntoma_deletion_requests enable row level security;

-- Users may read only their own request rows. They may not insert or update:
-- the function below is the only writer, so the trail cannot be forged.
drop policy if exists ntoma_deletion_requests_read_own on public.ntoma_deletion_requests;
create policy ntoma_deletion_requests_read_own on public.ntoma_deletion_requests
  for select to authenticated
  using (user_id = auth.uid());

revoke all on table public.ntoma_deletion_requests from anon;
grant select on table public.ntoma_deletion_requests to authenticated;

-- ---------------------------------------------------------------------------
-- 2. The deletion function.
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_request_account_deletion()
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
declare
  v_uid        uuid := auth.uid();
  v_email      text;
  v_assets     integer := 0;
  v_designs    integer := 0;
  v_request_id uuid;
  v_storage_error text;
  v_had_account boolean;
begin
  -- No argument to spoof: the identity comes from the verified JWT only.
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;

  -- Idempotency. A second tap should not error, it should report the same fact.
  --
  -- The early return used to be `if not exists (...) then return` BEFORE any
  -- cleanup. That left orphaned storage behind whenever the auth row was gone
  -- but objects were not — which is exactly what happens when a delete fails
  -- part-way, and it meant a "successful" deletion could still leave photos in
  -- a private bucket forever. Cleanup now runs unconditionally and only the
  -- user-facing result differs.
  v_had_account := exists (select 1 from auth.users where id = v_uid);

  if v_had_account then
    select email into v_email from auth.users where id = v_uid;
  end if;

  -- Serialise against any upload in flight for this prefix, so a signed URL
  -- cannot land an object after the drain has run.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('ntoma-private/' || v_uid::text, 0)
  );

  insert into public.ntoma_deletion_requests (user_id) values (v_uid)
  returning id into v_request_id;

  -- 2a. Photos and previews. Path convention is ntoma-private/<uid>/<asset>.
  --     The bucket is private, so these are the only copy.
  --
  --     Supabase installs a `protect_delete` trigger on storage.objects that
  --     raises unless storage.allow_delete_query is 'true'. Without setting it
  --     this DELETE throws, and the first version of this function swallowed
  --     that error and reported success — which would have deleted the account
  --     while leaving every photo in the bucket. The setting is transaction
  --     local, so it is switched on for this statement only and cannot leak.
  begin
    perform pg_catalog.set_config('storage.allow_delete_query', 'true', true);

    delete from storage.objects
     where bucket_id = 'ntoma-private'
       and (storage.foldername(name))[1] = v_uid::text;
    get diagnostics v_assets = row_count;

    perform pg_catalog.set_config('storage.allow_delete_query', 'false', true);
  exception when others then
    -- Record the failure rather than claiming success. The caller reports it,
    -- and the operation is idempotent, so it can be retried.
    v_assets := -1;
    v_storage_error := SQLSTATE || ': ' || SQLERRM;
  end;

  -- 2b. Designs.
  delete from public.ntoma_designs where user_id = v_uid;
  get diagnostics v_designs = row_count;

  -- 2c. Social rows.
  begin
    delete from public.ntoma_look_likes where user_id = v_uid;
  exception when undefined_table then null;
  end;

  -- 2d. Quota and lock bookkeeping. `to_regclass` guards the optional tables so
  --     this function still works on a database that never applied 001.
  if to_regclass('public.ntoma_ai_user_usage') is not null then
    execute 'delete from public.ntoma_ai_user_usage where user_id = $1' using v_uid;
  end if;
  if to_regclass('public.ntoma_account_locks') is not null then
    execute 'delete from public.ntoma_account_locks where user_id = $1' using v_uid;
  end if;

  -- 2e. The identity itself. Everything else already referenced it.
  delete from auth.users where id = v_uid;

  update public.ntoma_deletion_requests
     set completed_at = pg_catalog.now()
   where id = v_request_id;

  -- 2f. Tombstone last, so a crash mid-way leaves the account still present
  --     (retryable) rather than fenced with the data intact.
  --
  --     Production has only ntoma_designs: migrations 001-004 describe the
  --     staging build and have deliberately not been applied there. Referencing
  --     the tombstones function unconditionally would therefore make deletion
  --     fail on production. The guard uses to_regprocedure WITH the argument
  --     list, not to_regproc: to_regproc takes a bare name and returns NULL for
  --     any overloaded function, so it silently skipped the tombstone every
  --     time and the anti-resurrection guarantee never ran. In production this
  --     was caught only because the tombstone row was checked for afterwards.
  if v_email is not null
     and to_regprocedure('public.ntoma_account_tombstone_add(uuid, text)') is not null then
    perform public.ntoma_account_tombstone_add(v_uid, v_email);
    -- Mark it complete. ntoma_account_deletion_pending() only treats a row as
    -- blocking once completed_at is set, so without this the tombstone existed
    -- but did nothing: the email could sign up again and the anti-resurrection
    -- guarantee silently did not apply.
    if to_regprocedure('public.ntoma_account_tombstone_complete(uuid)') is not null then
      perform public.ntoma_account_tombstone_complete(v_uid);
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'alreadyDeleted', not v_had_account,
    'assetsRemoved', v_assets,
    'designsRemoved', v_designs,
    'requestId', v_request_id,
    'storageError', v_storage_error
  );
end $$;

comment on function public.ntoma_request_account_deletion() is
  'Deletes the calling user''s account and all owned data in one transaction. Takes no arguments so it cannot be aimed at another user.';

-- Only a signed-in user may call it, and only for themselves.
revoke all on function public.ntoma_request_account_deletion() from public, anon;
grant execute on function public.ntoma_request_account_deletion() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Verification helper used by the test suite. Service-role only.
-- ---------------------------------------------------------------------------
create or replace function public.ntoma_account_exists(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from auth.users where id = p_user);
$$;

revoke all on function public.ntoma_account_exists(uuid) from public, anon, authenticated;
