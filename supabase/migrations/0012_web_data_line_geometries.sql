create table if not exists public.web_data(key text primary key, payload jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.line_geometries(id bigint generated always as identity primary key, ref text, osm_relation bigint unique, name text, from_name text, to_name text, operator text, length_km numeric, geometry jsonb not null, stops jsonb not null default '[]', source text not null default 'OpenStreetMap (ODbL)', updated_at timestamptz not null default now());
alter table public.web_data enable row level security;
alter table public.line_geometries enable row level security;
drop policy if exists "public read web_data" on public.web_data;
create policy "public read web_data" on public.web_data for select to public using (true);
drop policy if exists "public read line_geometries" on public.line_geometries;
create policy "public read line_geometries" on public.line_geometries for select to public using (true);
grant select on public.web_data, public.line_geometries to anon, authenticated;
create index if not exists line_geometries_ref_idx on public.line_geometries(ref);
-- Seed (applied 2026-12-19 via Management API, not in repo):
-- web_data keys bootstrap/guides/explore/wisdom migrated verbatim from the
-- former bundled data.js + app.js content arrays; line_geometries loaded
-- from OpenStreetMap route relations (79 ALSA + Amalway, ODbL), ways
-- stitched by endpoint graph, gaps >60 m left as MultiLineString segments.
-- The website has no bundled dataset anymore: API answers 503
-- {source:'unavailable'} when the database cannot be read.
