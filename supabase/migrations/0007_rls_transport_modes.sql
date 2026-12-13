-- Movocco — 0007_rls_transport_modes.sql
--
-- Applied to Supabase project movocco on 13 Dec 2026 (reset-from-scratch,
-- full set 0001 -> 0009, approved by Abderrahim).
--
-- Fix for Supabase security advisor warning (issues as of 08 Nov 2026,
-- emailed 10 Nov 2026): public.transport_modes was the only app table
-- without Row-Level Security enabled. It holds only the static list of
-- 8 transport modes (id, name_en, name_fr) — no user or sensitive data —
-- and was left without RLS by design in 0002_transport.sql, but without
-- RLS anyone with the project URL could in theory edit/delete those rows.
--
-- This enables RLS and adds the same public read-only policy the other
-- reference tables use (e.g. hubs, stops, operators in 0002), so the
-- app's anon-key read of the 8 modes keeps working and writes stay blocked.
-- Apply once in the Supabase SQL Editor for project movocco
-- (rfsuqexwujgusxexiqyn), then re-check Database > Advisors.

alter table public.transport_modes enable row level security;

drop policy if exists "public read transport_modes" on public.transport_modes;
create policy "public read transport_modes" on public.transport_modes
  for select using (true);
