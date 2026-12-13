-- Movocco — 0008_security_hardening.sql
--
-- Applied to Supabase project movocco on 13 Dec 2026 (reset-from-scratch,
-- full set 0001 -> 0009, approved by Abderrahim).
-- Apply after 0007.
-- (Instinct drafted this as 0007_security_hardening.sql in DevSquad
-- #building msg 375, tested on a PGlite reproduction of the three
-- objects.
-- Adapted by Astro against the full 0004/0005 schema, 13 Dec 2026.)
--
-- Fixes three findings from the Task #17 security pass (906ae1a):
-- 1. HIGH: profiles "own profile" was FOR ALL, so any signed-in user
--    could `update profiles set role='admin' where id = auth.uid()`
--    and current_user_role() would then return 'admin'.
-- 2. MEDIUM: field_observations was publicly readable including
--    observed_by and notes (contributor identity + free text).
-- 3. LOW-MEDIUM: current_user_role() is SECURITY DEFINER without a
--    pinned search_path.
--
-- Decision (accepted as head, DevSquad #building): role changes are a
-- service_role / server-side action. No client — admin included — can
-- change a role through the API. Two layers enforce it: column
-- privileges (UPDATE only on display_name, updated_at) and a trigger
-- that still blocks self-promotion if a later migration re-grants
-- UPDATE on the whole table.
--
-- Safe to re-run.

-- ---------------------------------------------------------------------
-- 3. Pin search_path on the SECURITY DEFINER helper.
-- ---------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
security definer
stable
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- 1. profiles: split the FOR ALL policy, restrict columns, add trigger.
-- ---------------------------------------------------------------------
drop policy if exists "own profile" on public.profiles;
drop policy if exists "own profile read" on public.profiles;
drop policy if exists "staff read profiles" on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
drop policy if exists "admin update profiles" on public.profiles;
drop policy if exists "own profile delete" on public.profiles;

-- Postgres applies SELECT policies to the rows an UPDATE may reach, so
-- staff need a read policy alongside the admin update policy or an
-- admin update silently touches zero rows (Instinct, msg 375).
create policy "own profile read" on public.profiles
  for select using (id = auth.uid());
create policy "staff read profiles" on public.profiles
  for select using (public.current_user_role() in ('moderator', 'admin'));

-- A new profile always starts as traveller; nobody inserts themselves
-- as moderator/admin.
create policy "own profile insert" on public.profiles
  for insert with check (id = auth.uid() and role = 'traveller');

create policy "own profile update" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admin update profiles" on public.profiles
  for update using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "own profile delete" on public.profiles
  for delete using (id = auth.uid());

-- Column privileges: clients may update only display_name/updated_at.
-- Role changes are service_role / server-side only.
revoke all on public.profiles from anon;
revoke update on public.profiles from authenticated;
grant select, insert, delete on public.profiles to authenticated;
grant update (display_name, updated_at) on public.profiles to authenticated;

-- Second layer: even if UPDATE is re-granted on the whole table later,
-- a role change by a non-admin client is rejected. auth.uid() is null
-- for service_role / direct SQL, which is the approved path.
create or replace function public.prevent_role_self_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and coalesce(public.current_user_role(), '') <> 'admin' then
    raise exception 'role is not self-assignable';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_self_assignment on public.profiles;
create trigger profiles_prevent_role_self_assignment
  before update on public.profiles
  for each row execute function public.prevent_role_self_assignment();

-- ---------------------------------------------------------------------
-- 2. field_observations: staff-only table, safe public view.
-- ---------------------------------------------------------------------
drop policy if exists "public read field_observations" on public.field_observations;
drop policy if exists "staff read field_observations" on public.field_observations;

create policy "staff read field_observations" on public.field_observations
  for select using (public.current_user_role() in ('moderator', 'admin'));

revoke all on public.field_observations from anon;
grant select on public.field_observations to authenticated;

-- Public projection: no observed_by, no notes, nothing identifying.
create or replace view public.field_observations_public as
  select id, source_id, record_table, record_id, observed_on, created_at
  from public.field_observations;

grant select on public.field_observations_public to anon, authenticated;
