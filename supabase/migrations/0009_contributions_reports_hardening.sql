-- Movocco — 0009_contributions_reports_hardening.sql
--
-- Applied to Supabase project movocco on 13 Dec 2026 (reset-from-scratch,
-- full set 0001 -> 0009, approved by Abderrahim).
-- Apply after 0008.
-- (Instinct wrote and tested this fix, 13 Dec 2026, against a
-- reproduction of the 0005 policies. Astro diffed this landing
-- against Instinct's byte-identical tested text in DevSquad
-- #building msg 412 / #files attachment 26: every statement matches
-- semantically; only statement order and this header differ, and
-- the header above records the application.)
--
-- Finding (same privileged-column class as 0008's profiles.role):
-- 0005's insert policies on contributions/reports were only
-- `with check (auth.uid() is not null)`, so a signed-in client could
-- insert a contribution already status='approved', a contribution
-- attributed to another user_id, and a report already
-- status='resolved'. All three reproduced by Instinct; after this
-- migration all three are denied, and a legitimate contribution or
-- report still inserts with user_id filled from the JWT and status
-- pending/open.
--
-- Shape (same as 0008): column-level INSERT grants keep user_id and
-- status out of the client's hands, a default fills user_id from
-- auth.uid(), and the policy states the invariant so an explicit
-- privileged value is rejected rather than trusted.
--
-- Safe to re-run.

-- ---------------------------------------------------------------------
-- contributions: client may supply only kind/record/payload.
-- ---------------------------------------------------------------------
alter table public.contributions
  alter column user_id set default auth.uid();

revoke insert on public.contributions from anon, authenticated;
grant insert (kind, record_table, record_id, payload)
  on public.contributions to authenticated;

drop policy if exists "authenticated insert contributions"
  on public.contributions;
create policy "authenticated insert contributions"
  on public.contributions
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
    and status = 'pending'
  );

-- ---------------------------------------------------------------------
-- reports: client may supply only record/reason.
-- ---------------------------------------------------------------------
alter table public.reports
  alter column user_id set default auth.uid();

revoke insert on public.reports from anon, authenticated;
grant insert (record_table, record_id, reason)
  on public.reports to authenticated;

drop policy if exists "authenticated insert reports"
  on public.reports;
create policy "authenticated insert reports"
  on public.reports
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
    and status = 'open'
  );
