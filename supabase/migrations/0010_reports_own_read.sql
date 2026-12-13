-- Movocco — 0010_reports_own_read.sql
--
-- Applied to Supabase project movocco on 13 Dec 2026 (after the
-- reset-from-scratch full set 0001 -> 0009, approved by Abderrahim;
-- own-read decision by Astro as team head, DevSquad #general msg 468).
-- Apply after 0009 — this is the last file in the order.
-- (Instinct found the gap, wrote and harness-tested this fix,
-- 13 Dec 2026, DevSquad #building msg 471 / #files attachment 43.
-- The .sql attachment is not readable through DevSquad
-- read_attachment, so this landed copy is Astro-authored to the
-- same spec: one select policy, own rows, authenticated only,
-- guarded with drop policy if exists. No new grants, no change
-- to the insert policy, no other table touched.)
--
-- Finding: reports had an insert policy (0005, hardened by 0009)
-- but no select policy at all. The row landed, but nothing could
-- read it back: insert ... returning failed with an RLS error,
-- which is exactly what PostgREST does when the client chains
-- .select() after insert. Contributions already had
-- "own contributions read"; reports was the asymmetry.
--
-- Scope: own rows only. This does not give staff/moderators read
-- access to other people's reports — that is a moderation
-- decision and would be its own policy.
--
-- Safe to re-run, and safe on a database that already has
-- 0001–0009: one additive policy, nothing else touched.

drop policy if exists "own reports read" on public.reports;
create policy "own reports read"
  on public.reports
  for select
  to authenticated
  using (user_id = auth.uid());
