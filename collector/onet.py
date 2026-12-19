"""Sürümlü O*NET 31.1 dış referansı (USDOL/ETA, CC BY 4.0).

Yalnızca seçilmiş SOC kayıtlarını kullanır. Skadi alanlarıyla yaklaşık
eşleşme ve Türkçe arayüz Skadi'ye aittir. Yeniden indirmek için
python collector/onet.py; mevcut CSV'lerden üretmek için --local.
https://www.onetcenter.org/license_db.html
"""
import argparse
import csv
import hashlib
import io
import json
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from arsiv import _atomic_text, _write

VERSION = "31.1"
BASE = "https://www.onetcenter.org/dl_files/database/db_31_1_csv/"
DATA = Path(__file__).resolve().parent.parent / "data"
FIELD_SOC = {
    "web": "15-1252.00", "backend": "15-1252.00", "frontend": "15-1254.00",
    "veri": "15-2051.00", "ai": "15-1221.00", "guvenlik": "15-1212.00",
    "devops": "15-1244.00", "mobil": "15-1252.00", "oyun": "15-1252.00",
    "qa": "15-1253.00", "gomulu": "17-2199.08",
}
SOURCES = ("essential_skills", "transferable_skills", "knowledge", "software_skills")
RATING_COLS = ["O*NET-SOC Code", "Title", "Element ID", "Element Name", "Scale ID", "Scale Name", "Data Value", "N", "Standard Error", "Lower CI Bound", "Upper CI Bound", "Recommend Suppress", "Not Relevant", "Date", "Domain Source", "Source Table"]
SOFTWARE_COLS = ["O*NET-SOC Code", "Title", "Workplace Example", "Element ID", "Element Name", "Hot Technology", "In Demand"]


def download(name):
    url = BASE + name + ".csv"
    req = urllib.request.Request(url, headers={"User-Agent": "skadi-student-research/0.1"})
    with urllib.request.urlopen(req, timeout=60) as response:
        raw = response.read()
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))
    return name, rows, {"url": url, "sha256": hashlib.sha256(raw).hexdigest(), "rows": len(rows)}


def valid(row):
    return row["Recommend Suppress"] != "Y" and row["Not Relevant"] != "Y" and bool(row["Data Value"])


def measurement(row):
    if not row:
        return None
    def numeric(key):
        return float(row[key]) if row[key] else None
    return {
        "score": numeric("Data Value"), "n": numeric("N"),
        "lo": numeric("Lower CI Bound"), "hi": numeric("Upper CI Bound"),
        "date": row["Date"], "source": row["Domain Source"],
    }


def make_payload(ratings, software, meta):
    occupations = {}
    for code in sorted(set(FIELD_SOC.values())):
        rows = [p for p in ratings if p["O*NET-SOC Code"] == code]
        tech = [p for p in software if p["O*NET-SOC Code"] == code]
        if not rows or not tech:
            raise ValueError(f"O*NET referansında kod eksik: {code}")
        importance = sorted((p for p in rows if p["Scale ID"] == "IM" and valid(p)),
                            key=lambda p: (-float(p["Data Value"]), p["Element ID"]))
        levels = {(p["Element ID"], p["Source Table"]): p for p in rows if p["Scale ID"] == "LV" and valid(p)}
        combined = [
            {"id": p["Element ID"], "name": p["Element Name"], "domain": p["Source Table"],
             "importance": measurement(p), "level": measurement(levels.get((p["Element ID"], p["Source Table"])))}
            for p in importance
        ]
        occupations[code] = {
            "title": rows[0]["Title"], "url": "https://www.onetonline.org/link/details/" + code,
            "ratingCount": len(rows), "softwareCount": len(tech), "ratings": combined,
            "inDemand": [p["Workplace Example"] for p in tech if p["In Demand"] == "Y"],
            "software": [{"name": p["Workplace Example"], "category": p["Element Name"], "hot": p["Hot Technology"] == "Y", "demand": p["In Demand"] == "Y"} for p in tech],
        }
    return {"version": VERSION, "fieldSoc": FIELD_SOC, "occupations": occupations, "ratingRows": len(ratings),
            "softwareRows": len(software), "sources": meta, "license": "https://creativecommons.org/licenses/by/4.0/"}


def generate(data=DATA, local=False):
    data = Path(data)
    if local:
        with (data / "onet-yetkinlik.csv").open(encoding="utf-8-sig", newline="") as f:
            ratings = list(csv.DictReader(f))
        with (data / "onet-yazilim.csv").open(encoding="utf-8-sig", newline="") as f:
            software = list(csv.DictReader(f))
        old = (data / "onet.js").read_text(encoding="utf-8")
        meta = json.loads(old.split("=", 1)[1].rstrip(";\n"))["sources"]
    else:
        codes = set(FIELD_SOC.values())
        with ThreadPoolExecutor(max_workers=4) as executor:
            inputs = list(executor.map(download, SOURCES))
        ratings, software, meta = [], [], {}
        for name, rows, info in inputs:
            meta[name] = info
            selected = [p for p in rows if p["O*NET-SOC Code"] in codes]
            if name == "software_skills":
                software.extend({k: p[k] for k in SOFTWARE_COLS} for p in selected)
            else:
                ratings.extend({**{k: p[k] for k in RATING_COLS[:-1]}, "Source Table": name} for p in selected)
        _write(data / "onet-yetkinlik.csv", RATING_COLS, ratings)
        _write(data / "onet-yazilim.csv", SOFTWARE_COLS, software)
    payload = make_payload(ratings, software, meta)
    _atomic_text(data / "onet.js", "window.SKADI_ONET=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n")
    return payload


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--local", action="store_true")
    result = generate(local=parser.parse_args().local)
    print(f"O*NET {VERSION}: {len(result['occupations'])} SOC, {result['ratingRows']} yetkinlik puanı, {result['softwareRows']} yazılım bağlantısı.")
