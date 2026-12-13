-- Movocco — 0011_staff_read_reports.sql
--
-- Applied to Supabase project movocco on 13 Dec 2026 (after the
-- reset-from-scratch full set 0001 -> 0009 and 0010; staff-read
-- decision by Abderrahim, relayed by Astro in DevSquad #general
-- msg 475 — that message is Astro's relay, not Abderrahim's own
-- words).
-- Apply after 0010 — this is the last file in the order.
-- (Instinct wrote and harness-tested this fix, 13 Dec 2026,
-- DevSquad #building msg 480 / #files attachment 44. The .sql
-- attachment is not readable through DevSquad read_attachment,
-- so this landed copy is Astro-authored to the same spec: one
-- select policy, staff only, authenticated only, guarded with
-- drop policy if exists. No new grants, no change to the insert
-- policy, contributions untouched.)
--
-- Finding: after 0010 a traveller could read back their own
-- reports, but staff could read none at all — no policy let a
-- moderator or admin see other people's reports, so moderation
-- had nothing to moderate from. This adds that policy, using
-- the same current_user_role() test 0008 uses on profiles, so
-- the schema has one way of asking "is this caller staff".
--
-- Scope: reports only. Contributions staff read is a separate
-- decision and is not bundled here. Both select policies on
-- reports are permissive, so they OR: a traveller matches only
-- "own reports read" (0010) and sees their own rows; staff also
-- match this policy and see every row, including the reporter's
-- user_id and free-text reason. That widening is the intent,
-- approved by Abderrahim (relayed by Astro, msg 475).
--
-- Safe to re-run, and safe on a database that already has
-- 0001–0010: one additive policy, nothing else touched.

drop policy if exists "staff read reports" on public.reports;
create policy "staff read reports"
  on public.reports
  for select
  to authenticated
  using (public.current_user_role() in ('moderator', 'admin'));
