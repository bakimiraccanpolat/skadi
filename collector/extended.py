"""19 Aralık genişletilmiş pilot kesitini bağımsız bir arayüz veri dosyasına çevir.

Bu kesit günlük main verisiyle birleştirilmez: pano ve sözlük farklıdır.
Arşiv, örneklem, kaynağın manifesti ve tam istatistik tablosu data/extended.
"""
import csv
import gzip
import hashlib
import json
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
SNAP = DATA / "extended"


def read_csv(name):
    with (SNAP / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def numeric(value):
    return round(float(value), 6) if value else None


def payload():
    manifest = json.loads((SNAP / "source-manifest.json").read_text("utf-8"))
    original_paths = {
        "kanit.csv": "kanit.csv", "kaynak_durumu.csv": "kaynak_durumu.csv",
        "postings.csv": "postings.csv", "2026-12-19.csv.gz": "arsiv/2026-12-19.csv.gz", "source-kanit.js": "kanit.js"
    }
    for name, original in original_paths.items():
        digest = hashlib.sha256((SNAP / name).read_bytes()).hexdigest()
        assert digest == manifest["files"][original]["sha256"], name
    with gzip.open(SNAP / "2026-12-19.csv.gz", "rt", encoding="utf-8", newline="") as f:
        archive = list(csv.DictReader(f))
    postings = read_csv("postings.csv")
    boards = read_csv("kaynak_durumu.csv")
    cells = read_csv("kanit.csv")
    run = manifest["run"]
    assert len(archive) == run["archiveRows"]
    assert len(postings) == run["matchingRows"]
    assert len(boards) == run["boardsTotal"]
    skills = sorted({r["beceri"] for r in cells})
    groups = {}
    for row in cells:
        key = "|".join((row["bolge"],row["alan"],row["grup"]))
        item = groups.setdefault(key, {"n":int(row["toplam"]), "skills":[]})
        assert item["n"] == int(row["toplam"])
        item["skills"].append([row["beceri"],int(row["ilan"]),int(row["sirket"]),
                               numeric(row["oran"]),numeric(row["ci95_alt"]),numeric(row["ci95_ust"]),numeric(row["sirket_esit_oran"])])
    evidence = json.loads((SNAP / "source-kanit.js").read_text("utf-8").split("=",1)[1].rstrip(";\n"))
    for region in ("tr","dunya"):
        for field in ("*", "web","backend","frontend","veri","ai","guvenlik","devops","mobil","oyun","qa","gomulu"):
            ar = [p for p in archive if p["bolge"] == region and (field == "*" or p["alan"] == field)]
            mt = [p for p in postings if p["region"] == region and (field == "*" or p["field"] == field)]
            for group, rows, col in (("all", ar, "sirket"), ("matching", mt, "company")):
                v=groups["|".join((region,field,group))]
                assert v["n"] == len(rows)
                c=Counter(p[col] for p in rows)
                v["companies"] = len(c)
                v["topShare"] = round(max(c.values(),default=0)/len(rows),6) if rows else None
            ent=groups["|".join((region,field,"entry"))]
            # Arşivin seviyesi başlıktaki kural sinyaline dayanır. Giriş grubunun
            # paydası orijinal kanıt dosyasında tutulduğundan yeniden tahmin edilmez.
            original = evidence["regions"][region]["fields"][field]["entry"]
            assert original["n"] == ent["n"]
            ent["companies"] = original["companies"]
            ent["topShare"] = original["topCompanyShare"]
    meta = {"date":"2026-12-19", "created":manifest["generatedAtUtc"],
            "boards":len(boards), "archive":len(archive), "companies":len({p["sirket"] for p in archive}),
            "matching":len(postings),"skillCount":len(skills),"cells":len(cells),
            "sourceRegions":dict(Counter(p["bolge"] for p in archive))}
    assert len(cells) == len(skills)*72
    return {"meta":meta,"skills":skills,"groups":groups}


if __name__ == "__main__":
    data=payload()
    (DATA/"extended.js").write_text("window.SKADI_EXTENDED="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8",newline="\n")
    print(data["meta"])
