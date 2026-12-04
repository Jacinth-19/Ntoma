-- Ntoma catalogue: designer-submitted looks with enforced rights records.
--
-- Publication rules are enforced by CHECK constraints, not by convention:
--   * rights_verified can only be true when source, licence and verified_at are
--     all present;
--   * match='verified-exact' additionally requires an edition_key AND
--     rights_print_level=true. There is no path to claiming print identity
--     without a recorded cloth edition.
--
-- Anyone may read published rows. Only an author may insert/update their own
-- look, and an author can never set verified/print-level flags themselves —
-- those transitions require service_role (the review process).

create table if not exists public.ntoma_catalogue (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_by uuid references auth.users(id) on delete set null,

  title text not null check (char_length(title) between 3 and 120),
  designer text not null check (char_length(designer) between 2 and 120),
  place text,
  description text check (description is null or char_length(description) <= 1200),
  occasions text[] not null default '{}',
  garment_types text[] not null default '{}',
  styles text[] not null default '{}',
  fabric_families text[] not null default '{}',

  image_url text not null check (image_url ~ '^https://'),
  image_alt text not null check (char_length(image_alt) between 3 and 300),
  image_credit text,

  rights_source text not null check (rights_source ~ '^https?://'),
  rights_licence text not null check (char_length(rights_licence) between 3 and 200),
  rights_verified boolean not null default false,
  rights_print_level boolean not null default false,
  rights_verified_at timestamptz,

  match text not null default 'designer-submitted'
    check (match in ('verified-exact', 'designer-submitted', 'verified-open', 'generated-inspiration')),
  edition_key text,

  published boolean not null default false,
  withdrawal_reason text,

  constraint rights_verified_requires_record check (
    rights_verified = false
    or (rights_source is not null and rights_licence is not null and rights_verified_at is not null)
  ),
  constraint verified_exact_requires_edition check (
    match <> 'verified-exact'
    or (edition_key is not null and rights_print_level = true and rights_verified = true)
  )
);

alter table public.ntoma_catalogue enable row level security;

drop policy if exists ntoma_catalogue_read_published on public.ntoma_catalogue;
create policy ntoma_catalogue_read_published on public.ntoma_catalogue
  for select to anon, authenticated using (published = true);

drop policy if exists ntoma_catalogue_author_insert on public.ntoma_catalogue;
create policy ntoma_catalogue_author_insert on public.ntoma_catalogue
  for insert to authenticated with check (
    submitted_by = auth.uid()
    and published = false
    and rights_verified = false
    and rights_print_level = false
    and match = 'designer-submitted'
  );

drop policy if exists ntoma_catalogue_author_update_title on public.ntoma_catalogue;
create policy ntoma_catalogue_author_update_title on public.ntoma_catalogue
  for update to authenticated
  using (submitted_by = auth.uid() and published = false)
  with check (
    submitted_by = auth.uid()
    and published = false
    and rights_verified = false
    and rights_print_level = false
    and match = 'designer-submitted'
  );

-- Clients may submit, never publish or self-verify: the review process runs as
-- service_role. Column-level grants make the intent explicit.
revoke all on table public.ntoma_catalogue from anon, authenticated;
grant select on table public.ntoma_catalogue to anon, authenticated;
grant insert (
  title, designer, place, description, occasions, garment_types, styles,
  fabric_families, image_url, image_alt, image_credit, rights_source,
  rights_licence, submitted_by
) on table public.ntoma_catalogue to authenticated;
grant update (
  title, designer, place, description, occasions, garment_types, styles,
  fabric_families, image_url, image_alt, image_credit, rights_source,
  rights_licence
) on table public.ntoma_catalogue to authenticated;
grant all on table public.ntoma_catalogue to service_role;

create or replace function public.ntoma_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists ntoma_catalogue_touch on public.ntoma_catalogue;
create trigger ntoma_catalogue_touch before update on public.ntoma_catalogue
  for each row execute function public.ntoma_touch_updated_at();

-- Lightweight likes: one row per user per look, used by the app's favourites.
create table if not exists public.ntoma_look_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  look_id uuid not null references public.ntoma_catalogue(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, look_id)
);

alter table public.ntoma_look_likes enable row level security;
drop policy if exists ntoma_likes_own on public.ntoma_look_likes;
create policy ntoma_likes_own on public.ntoma_look_likes
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on table public.ntoma_look_likes from anon;
grant select, insert, delete on table public.ntoma_look_likes to authenticated;
