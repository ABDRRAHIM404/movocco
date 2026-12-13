#!/usr/bin/env python3
"""Movocco step 8 seed: load ALSA + Amalway data into Supabase.

Sources (committed beside this script):
  movocco-alsa-stops-v2.csv  Instinct dataset v2 (prices), DevSquad #files att 9
  movocco-alsa-stops.csv     Instinct dataset v1 (core), DevSquad #files att 6
  movocco-alsa-lines.csv     41 lines, DevSquad #files att 7
  README-v2.md               dataset README, DevSquad #files att 11

Known dataset defect (found 2026-12-13, flagged to Instinct): the v2 stops
file contains 1,176 rows, not the 1,226 its README claims. The 50 missing
stops (49 outside, 1 uncertain, alphabetical T-Z chunk) are present in v1
with core fields identical to v2 for all 1,176 common stops, so this loader
merges: v2 row when present, v1 core row otherwise (price columns blank).
Nothing is invented; the merge is recorded in evidence notes.

Owner rulings applied:
  - Anza/Tikiouine/Bensergao/Taddart outside Agadir (already in dataset).
  - Aghroud outside Agadir: the 2 inside + 2 uncertain Aghroud stops on L27
    are reclassified outside at load. Counts: 345/828/53 -> 343/832/51.
  - 200 m uncertain band stays uncertain.
  - City fare 5 DH is the owner's ground check (observed), not a tariff.
    Stale pre-January alsa.ma fares are kept only in evidence notes, never
    loaded as current fare_rules.

Deliberately NOT loaded (no honest schema home / not verified):
  - service_pattern_stops: dataset has line membership, no per-line stop
    order for ALSA; Amalway stations have no coordinates, so no
    boarding_points (location NOT NULL, exact position unverified).
  - departure_times / frequency_windows: 36 ALSA lines publish no timetable;
    5 publish first/last+headway with unknown direction; Amalway end time
    unconfirmed and frequency_windows.window_end is NOT NULL. All kept in
    evidence notes instead of inventing times.
  - Amalway 5-min peak headway (planned only) and ~22:30 end (unconfirmed).

Idempotent: deterministic uuid5 ids + INSERT ... ON CONFLICT DO UPDATE.
Re-running updates the same rows, never duplicates.

Usage:
  python3 load_step8.py --dry-run   # print counts, write SQL to /tmp/step8-sql/
  python3 load_step8.py             # execute batches via Supabase helper
"""
import csv
import os
import subprocess
import sys
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
REF = "rfsuqexwujgusxexiqyn"
HELPER = os.path.expanduser(
    "~/workspace/custom-connectors/custom.supabase/bin/client.py")
NS = uuid.UUID("6f9619ff-8b86-d011-b42d-00c04fc964ff")  # fixed seed namespace


def uid(kind, key):
    return str(uuid.uuid5(NS, f"movocco-step8:{kind}:{key}"))


def q(value):
    """SQL string literal or NULL."""
    if value is None or value == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def num(value):
    return "null" if value in (None, "") else str(float(value))


# ---------------------------------------------------------------- Amalway --
# Whole line approved by owner. Names are third-party (operator publishes
# none); no coordinates verified, so location stays NULL. Sequence is the
# published station order Port -> El Hajeb.
AMALWAY_STATIONS = [
    "Port", "La Marina", "Mohammed V", "Wilaya", "Place Al Amal",
    "Rue de la Foire", "Al Inbiaat", "La Résistance", "Abattoirs",
    "Al Kamra", "Hay El Hassani", "Souk El Had", "Amsernate", "Al Massira",
    "Al Fidiya", "Hassan I", "Dakhla", "Place Al Ouid", "Salam", "Facultés",
    "Al Houda", "L'Avenue", "Ajdir", "Place Argan", "Ahl Souss", "Tassila",
    "Targa", "Sidi Fares", "Azghar", "Assaka", "Souiri", "Souk Lakhmis",
    "Azzaitoune", "El Hajeb",
]
AMALWAY_UNVERIFIED = {"L'Avenue", "Ajdir"}  # Al Houda -> Place Argan segment


def slugify(text):
    out = []
    for ch in text.lower():
        out.append(ch if ch.isalnum() else "-")
    return "-".join(p for p in "".join(out).split("-") if p)


def load_stops():
    v1 = {r["stop_id"]: r for r in csv.DictReader(
        open(os.path.join(HERE, "movocco-alsa-stops.csv"), encoding="utf-8"))}
    v2 = {r["stop_id"]: r for r in csv.DictReader(
        open(os.path.join(HERE, "movocco-alsa-stops-v2.csv"), encoding="utf-8"))}
    stops, merged = [], 0
    for stop_id, core in v1.items():
        row = dict(core)
        if stop_id in v2:
            row.update(v2[stop_id])
            row["_source"] = "v2"
        else:
            row["_source"] = "v1-merge (missing from v2 file)"
            merged += 1
        stops.append(row)
    assert len(stops) == 1226, len(stops)
    # Owner ruling: Aghroud is outside Agadir city.
    moved = 0
    for row in stops:
        if "aghroud" in row["stop_name"].lower() and \
                row["inside_agadir"] in ("inside", "uncertain"):
            row["_classification_before_ruling"] = row["inside_agadir"]
            row["inside_agadir"] = "outside"
            row["area_excluded"] = "Aghroud"
            moved += 1
    counts = {}
    for row in stops:
        counts[row["inside_agadir"]] = counts.get(row["inside_agadir"], 0) + 1
    print(f"ALSA stops {len(stops)} merged-from-v1 {merged} "
          f"aghroud-moved {moved} classification {counts}")
    assert counts == {"inside": 343, "outside": 832, "uncertain": 51}, counts
    return stops


def main():
    dry = "--dry-run" in sys.argv
    stops = load_stops()
    lines = list(csv.DictReader(
        open(os.path.join(HERE, "movocco-alsa-lines.csv"), encoding="utf-8")))
    assert len(lines) == 41
    assert len(AMALWAY_STATIONS) == 34

    alsa_op, amalway_op = uid("operator", "alsa"), uid("operator", "amalway")
    batches = []

    # ---------------------------------------------------------- sources --
    sources = {
        "alsa-feed": ("ALSA Agadir line feed via alsa.ma/agadir/tarifs, "
                      "read 2026-12-13 12:09 and 12:46 UTC (Instinct dataset)",
                      "https://www.alsa.ma/agadir/tarifs", "operator"),
        "alsa-navette": ("ALSA airport shuttle page, read 2026-12-13 12:10 UTC",
                         "https://www.alsa.ma/navette-aeroport", "operator"),
        "osm-boundary": ("OpenStreetMap relation 2529624, Agadir commune "
                         "boundary, read 2026-12-13; 200 m uncertain band",
                         "https://www.openstreetmap.org/relation/2529624",
                         "open-data"),
        "owner-ground-check": ("Abderrahim ground check 2026-12-13: Agadir "
                               "city journey 5 DH, no 4 DH lines",
                               None, "field-observation"),
        "amalway": ("Amalway operator data (34 stations, 15 km, 10-min "
                    "headway from 06:00, fare 5 DH); station names "
                    "third-party, operator publishes none",
                    None, "operator"),
    }
    src_id = {k: uid("source", k) for k in sources}
    sql = ["begin;"]
    for key, (label, url, kind) in sources.items():
        sql.append(
            "insert into public.sources (id,label,url,source_kind) values "
            f"({q(src_id[key])},{q(label)},{q(url)},{q(kind)}) "
            "on conflict (id) do update set label=excluded.label,"
            "url=excluded.url,source_kind=excluded.source_kind;")
    # -------------------------------------------------------- operators --
    for oid, slug, name, mode, site in [
            (alsa_op, "alsa", "ALSA", "city-bus", "https://www.alsa.ma"),
            (amalway_op, "amalway", "Amalway", "city-bus", None)]:
        sql.append(
            "insert into public.operators (id,slug,name,mode_id,website_url) "
            f"values ({q(oid)},{q(slug)},{q(name)},{q(mode)},{q(site)}) "
            "on conflict (id) do update set slug=excluded.slug,"
            "name=excluded.name,mode_id=excluded.mode_id,"
            "website_url=excluded.website_url,updated_at=now();")
    # ------------------------------------------------- service patterns --
    pattern_id = {}
    for line in lines:
        code = line["line_code"]
        pid = uid("pattern", f"alsa-{code}")
        pattern_id[code] = pid
        status = "draft" if code == "L95" else "published"
        name = f"{code} — {line['official_name']}"
        sql.append(
            "insert into public.service_patterns "
            "(id,operator_id,mode_id,slug,name_en,name_fr,pattern_kind,status) "
            f"values ({q(pid)},{q(alsa_op)},'city-bus',"
            f"{q('alsa-' + code.lower())},{q(name)},{q(name)},'fixed',"
            f"{q(status)}) on conflict (id) do update set "
            "operator_id=excluded.operator_id,slug=excluded.slug,"
            "name_en=excluded.name_en,name_fr=excluded.name_fr,"
            "status=excluded.status,updated_at=now();")
    amalway_pattern = uid("pattern", "amalway-port-el-hajeb")
    sql.append(
        "insert into public.service_patterns "
        "(id,operator_id,mode_id,slug,name_en,name_fr,pattern_kind,direction,status) "
        f"values ({q(amalway_pattern)},{q(amalway_op)},'city-bus',"
        "'amalway-port-el-hajeb','Amalway — Port to El Hajeb',"
        "'Amalway — Port à El Hajeb','fixed','Port to El Hajeb','published') "
        "on conflict (id) do update set operator_id=excluded.operator_id,"
        "slug=excluded.slug,name_en=excluded.name_en,name_fr=excluded.name_fr,"
        "direction=excluded.direction,status=excluded.status,updated_at=now();")
    # -------------------------------------------------------- fare rules --
    fares = [
        # key, pattern, operator, min, max, basis, measurement, conditions
        ("alsa-city-observed", None, alsa_op, 5, 5, "per-person", "observed",
         "Inside Agadir city journey. Owner ground check 2026-12-13, not a "
         "published tariff. Outside/uncertain journeys not covered."),
        ("alsa-lae-single", pattern_id["L-AE"], alsa_op, 50, 50,
         "per-person", "published", "Airport shuttle single, per person."),
        ("alsa-lae-return", pattern_id["L-AE"], alsa_op, 80, 80,
         "per-person", "published",
         "Airport shuttle return, per person, valid 15 days."),
        ("amalway-single", amalway_pattern, amalway_op, 5, 5, "per-person",
         "published",
         "Single fare 5 DH. Card 10 DH, top-up max 10 trips."),
    ]
    fare_id = {}
    for key, pid, oid, lo, hi, basis, meas, cond in fares:
        fid = uid("fare", key)
        fare_id[key] = fid
        sql.append(
            "insert into public.fare_rules (id,service_pattern_id,operator_id,"
            "currency,amount_min,amount_max,basis,measurement,conditions) "
            f"values ({q(fid)},{q(pid)},{q(oid)},'MAD',{lo},{hi},"
            f"{q(basis)},{q(meas)},{q(cond)}) on conflict (id) do update set "
            "service_pattern_id=excluded.service_pattern_id,"
            "operator_id=excluded.operator_id,amount_min=excluded.amount_min,"
            "amount_max=excluded.amount_max,basis=excluded.basis,"
            "measurement=excluded.measurement,conditions=excluded.conditions,"
            "updated_at=now();")
    # --------------------------------------------------- duration estimates --
    for key, pid, mins, meas in [
            ("alsa-lae-duration", pattern_id["L-AE"], 50, "published"),
            ("amalway-duration", amalway_pattern, 45, "estimated")]:
        sql.append(
            "insert into public.duration_estimates "
            "(id,service_pattern_id,duration_min,duration_max,measurement) "
            f"values ({q(uid('duration', key))},{q(pid)},{mins},{mins},"
            f"{q(meas)}) on conflict (id) do update set "
            "service_pattern_id=excluded.service_pattern_id,"
            "duration_min=excluded.duration_min,"
            "duration_max=excluded.duration_max,"
            "measurement=excluded.measurement;")
    sql.append("commit;")
    batches.append(("01-operators-patterns-fares", "\n".join(sql)))

    # ------------------------------------------------------------- stops --
    def stop_sql(rows):
        out = ["begin;"]
        for slug, name, lat, lon in rows:
            loc = ("null" if lat is None else
                   f"ST_SetSRID(ST_MakePoint({lon},{lat}),4326)::geography")
            out.append(
                "insert into public.stops (id,slug,name_en,name_fr,location) "
                f"values ({q(uid('stop', slug))},{q(slug)},{q(name)},"
                f"{q(name)},{loc}) on conflict (id) do update set "
                "slug=excluded.slug,name_en=excluded.name_en,"
                "name_fr=excluded.name_fr,location=excluded.location,"
                "updated_at=now();")
        out.append("commit;")
        return "\n".join(out)

    alsa_rows = [(f"alsa-{r['stop_id']}", r["stop_name"],
                  float(r["lat"]), float(r["lon"])) for r in stops]
    for i in range(0, len(alsa_rows), 320):
        batches.append((f"02-alsa-stops-{i // 320 + 1}",
                        stop_sql(alsa_rows[i:i + 320])))
    amalway_rows = [(f"amalway-{i + 1:02d}-{slugify(name)}", name, None, None)
                    for i, name in enumerate(AMALWAY_STATIONS)]
    batches.append(("03-amalway-stops", stop_sql(amalway_rows)))

    # ---------------------------------------------------------- evidence --
    def evidence_sql(rows):
        out = ["begin;"]
        for src, table, rid, level, meas, fresh, observed, notes in rows:
            eid = uid("evidence", f"{table}:{rid}:{src}")
            out.append(
                "insert into public.evidence (id,source_id,record_table,"
                "record_id,evidence_level,measurement,freshness,observed_on,"
                f"notes) values ({q(eid)},{q(src_id[src])},{q(table)},"
                f"{q(rid)},{q(level)},{q(meas)},{q(fresh)},"
                f"{q(observed)},{q(notes)}) on conflict (id) do update set "
                "source_id=excluded.source_id,evidence_level="
                "excluded.evidence_level,measurement=excluded.measurement,"
                "freshness=excluded.freshness,observed_on=excluded.observed_on,"
                "notes=excluded.notes;")
        out.append("commit;")
        return "\n".join(out)

    ev = []
    for r in stops:
        notes = "; ".join(filter(None, [
            f"classification={r['inside_agadir']}",
            f"area_excluded={r['area_excluded']}" if r["area_excluded"] else "",
            (f"classification_before_aghroud_ruling="
             f"{r['_classification_before_ruling']}")
            if "_classification_before_ruling" in r else "",
            f"reason={r['reason']}" if r["reason"] else "",
            f"bucket_v1={r['bucket_v1']}",
            f"lines={r['lines']}",
            f"dataset={r['_source']}",
            (f"price_published_stale={r['price_published']}")
            if r.get("price_published") else "",
            (f"price_current_observed={r['price_current']}")
            if r.get("price_current") else "",
            f"price_note={r['price_note']}" if r.get("price_note") else "",
        ]))
        ev.append(("alsa-feed", "stops", uid("stop", f"alsa-{r['stop_id']}"),
                   "admin-verified", "published", "current",
                   "2026-12-13", notes))
    for i, name in enumerate(AMALWAY_STATIONS):
        slug = f"amalway-{i + 1:02d}-{slugify(name)}"
        notes = (f"sequence={i + 1} of 34; station name third-party "
                 "(operator publishes none); coordinates unknown")
        if name in AMALWAY_UNVERIFIED:
            notes += "; UNVERIFIED segment Al Houda to Place Argan"
        ev.append(("amalway", "stops", uid("stop", slug), "unconfirmed",
                   "unknown", "review-due", None, notes))
    for line in lines:
        notes = "; ".join(filter(None, [
            f"aller={line['aller_from']} -> {line['aller_to']} "
            f"({line['stops_aller']} stops)",
            f"retour={line['retour_from']} -> {line['retour_to']} "
            f"({line['stops_retour']} stops)",
            f"fare_shape={line['fare_shape']}",
            (f"published_stale_standard={line['fare_standard_dh']} "
             f"ikhlas={line['fare_ikhlas_dh']} "
             f"transfer={line['fare_transfer_dh']} return={line['fare_return_dh']}"
             if line["fare_standard_dh"] else "no published fare"),
            (f"zone_matrix_as_published={line['zone_matrix_as_published']}"
             if line["zone_matrix_as_published"] else ""),
            f"fare_note={line['fare_note']}",
            f"timetable_published={line['timetable_published']}",
            (f"timetable_as_published={line['timetable_as_published']} "
             "(first/last + headway, direction not stated)"
             if line["timetable_as_published"] else ""),
            "stop order unknown: membership only, in stop evidence notes",
            ("L95 direction/terminals uncertain: status draft"
             if line["line_code"] == "L95" else ""),
        ]))
        src = "alsa-navette" if line["line_code"] == "L-AE" else "alsa-feed"
        ev.append((src, "service_patterns", pattern_id[line["line_code"]],
                   "admin-verified", "published", "current",
                   "2026-12-13", notes))
    ev.append(("amalway", "service_patterns", amalway_pattern,
               "admin-verified", "published", "review-due", None,
               "34 stations, 15 km, 10-min headway from 06:00 (operator); "
               "5-min peak is planned only, not loaded; end ~22:30 "
               "unconfirmed, not loaded; runtime ~45 min; station names "
               "third-party; Al Houda to Place Argan segment unverified; "
               "no coordinates, no boarding points"))
    for key, src, level, meas, observed in [
            ("alsa-city-observed", "owner-ground-check", "admin-verified",
             "observed", "2026-12-13"),
            ("alsa-lae-single", "alsa-navette", "official", "published",
             "2026-12-13"),
            ("alsa-lae-return", "alsa-navette", "official", "published",
             "2026-12-13"),
            ("amalway-single", "amalway", "admin-verified", "published",
             None)]:
        ev.append((src, "fare_rules", fare_id[key], level, meas, "current",
                   observed, f"fare_rule={key}"))
    for i in range(0, len(ev), 160):
        batches.append((f"04-evidence-{i // 160 + 1}",
                        evidence_sql(ev[i:i + 160])))

    print(f"batches {len(batches)} evidence_rows {len(ev)}")
    outdir = "/tmp/step8-sql"
    os.makedirs(outdir, exist_ok=True)
    for name, text in batches:
        path = os.path.join(outdir, name + ".sql")
        open(path, "w", encoding="utf-8").write(text)
        print(name, len(text), "chars")
        if not dry:
            r = subprocess.run([sys.executable, HELPER, "query", REF, path],
                               capture_output=True, text=True, timeout=300)
            print(" ", r.stdout.strip()[:200], r.stderr.strip()[:200])
            if r.returncode != 0:
                raise SystemExit(f"batch {name} failed")


if __name__ == "__main__":
    main()
