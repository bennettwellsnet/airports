#!/usr/bin/env python3
"""
Refresh US airport snapshot from FAA ArcGIS + OurAirports enrichment.

Sources:
  - FAA US_Airport FeatureServer (locations, type, public/private, IAP, chart flags)
  - OurAirports airports.csv + runways.csv (IATA, scheduled service, wikipedia, runway length)

Usage:
  python3 scripts/refresh-faa-airports.py

Suggested cadence: monthly (or when FAA 28-day NASR cycle matters for your use).
"""

from __future__ import annotations

import csv
import json
import os
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import date
from pathlib import Path

BASE = (
    "https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/"
    "US_Airport/FeatureServer/0/query"
)
OA_AIRPORTS = "https://davidmegginson.github.io/ourairports-data/airports.csv"
OA_RUNWAYS = "https://davidmegginson.github.io/ourairports-data/runways.csv"
OUT = Path(__file__).resolve().parents[1] / "public" / "data" / "us-airports.json"


def fetch_faa(offset: int, count: int = 1000) -> dict:
    params = {
        "where": "1=1",
        "outFields": (
            "IDENT,NAME,ICAO_ID,TYPE_CODE,SERVCITY,STATE,COUNTRY,"
            "OPERSTATUS,PRIVATEUSE,MIL_CODE,ELEVATION,IAPEXISTS,US_HIGH,US_LOW"
        ),
        "returnGeometry": "true",
        "outSR": "4326",
        "resultOffset": str(offset),
        "resultRecordCount": str(count),
        "f": "json",
        "orderByFields": "OBJECTID",
    }
    url = BASE + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "us-airports-map/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode())


def download(url: str, path: str) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "us-airports-map/1.0"})
    with urllib.request.urlopen(req, timeout=180) as r:
        Path(path).write_bytes(r.read())


def main() -> None:
    print("Fetching FAA…")
    all_feats: list = []
    offset = 0
    while True:
        data = fetch_faa(offset)
        feats = data.get("features") or []
        print(f"  offset {offset}: {len(feats)}")
        if not feats:
            break
        all_feats.extend(feats)
        if not data.get("exceededTransferLimit"):
            break
        offset += len(feats)
        time.sleep(0.12)

    print("Downloading OurAirports…")
    download(OA_AIRPORTS, "/tmp/oa_airports.csv")
    download(OA_RUNWAYS, "/tmp/oa_runways.csv")

    oa_by_key: dict = {}
    with open("/tmp/oa_airports.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row.get("iso_country") != "US":
                continue
            rec = {
                "iata": (row.get("iata_code") or "").strip().upper(),
                "scheduled": (row.get("scheduled_service") or "").lower() == "yes",
                "wikipedia": (row.get("wikipedia_link") or "").strip(),
                "home": (row.get("home_link") or "").strip(),
            }
            for k in ("icao_code", "gps_code", "local_code", "ident"):
                v = (row.get(k) or "").strip().upper()
                if v and v not in oa_by_key:
                    oa_by_key[v] = rec

    max_rw: dict = defaultdict(int)
    with open("/tmp/oa_runways.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            ident = (row.get("airport_ident") or "").strip().upper()
            try:
                length = int(float(row.get("length_ft") or 0))
            except ValueError:
                length = 0
            if ident and length > max_rw[ident]:
                max_rw[ident] = length

    sites = []
    for f in all_feats:
        a = f.get("attributes") or {}
        g = f.get("geometry") or {}
        lat, lng = g.get("y"), g.get("x")
        if lat is None or lng is None:
            continue
        country = (a.get("COUNTRY") or "").strip().upper()
        if country and "UNITED STATES" not in country and country not in ("US", "USA"):
            continue
        ident = (a.get("IDENT") or "").strip().upper()
        icao = (a.get("ICAO_ID") or "").strip().upper()
        oa = None
        for key in (
            icao,
            ident,
            f"K{ident}" if len(ident) == 3 and not ident.startswith("K") else "",
        ):
            if key and key in oa_by_key:
                oa = oa_by_key[key]
                break
        longest = 0
        for key in (icao, ident):
            if key and key in max_rw:
                longest = max(longest, max_rw[key])
        if len(ident) == 3 and f"K{ident}" in max_rw:
            longest = max(longest, max_rw[f"K{ident}"])

        us_high = bool(a.get("US_HIGH"))
        private = bool(a.get("PRIVATEUSE"))
        iap = bool(a.get("IAPEXISTS"))
        tcode = (a.get("TYPE_CODE") or "AD").strip()
        status = a.get("OPERSTATUS") or ""
        scheduled = bool(oa and oa["scheduled"])
        iata = (oa["iata"] if oa else "") or ""
        major = (
            tcode == "AD"
            and not private
            and status == "OPERATIONAL"
            and (
                scheduled
                or (us_high and iap and bool(icao))
                or (longest >= 8000 and iap and bool(icao))
            )
        )
        sites.append(
            {
                "id": a.get("IDENT") or str(a.get("OBJECTID")),
                "name": a.get("NAME") or "",
                "icao": icao,
                "iata": iata,
                "type": tcode,
                "city": a.get("SERVCITY") or "",
                "state": (a.get("STATE") or "").strip().upper(),
                "status": status,
                "private": private,
                "military": a.get("MIL_CODE") or "",
                "elevFt": a.get("ELEVATION"),
                "iap": iap,
                "usHigh": us_high,
                "usLow": bool(a.get("US_LOW")),
                "scheduled": scheduled,
                "longestRunwayFt": longest or None,
                "majorHub": major,
                "wikipedia": (oa["wikipedia"] if oa else "") or "",
                "homeLink": (oa["home"] if oa else "") or "",
                "lat": round(float(lat), 5),
                "lng": round(float(lng), 5),
            }
        )

    majors = sum(1 for s in sites if s["majorHub"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "source": "FAA US_Airport FeatureServer + OurAirports enrichment",
        "attribution": "Federal Aviation Administration; OurAirports",
        "updated": date.today().isoformat(),
        "count": len(sites),
        "majorHubCount": majors,
        "airports": sites,
    }
    with OUT.open("w") as f:
        json.dump(payload, f, separators=(",", ":"))
    print(f"Wrote {len(sites)} airports ({majors} major hubs) → {OUT}")
    print(f"Size: {os.path.getsize(OUT):,} bytes")


if __name__ == "__main__":
    main()
