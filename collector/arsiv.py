"""Araştırma arşivi: her günün bütün teknik ilanları, ilan ömrü kaydı ve günlük beceri serisi.

data/arsiv/YYYY-MM-DD.csv.gz  o gün açık olan bütün teknik ilanlar (metin yok, yalnızca olgular)
data/kayit.csv                 görülen her ilanın ilk ve son görüldüğü gün
data/seri.csv                  gün × bölge × alan × beceri sayıları (uzun biçim)
data/ozet.js                   sitenin okuduğu özet (window.SKADI_OZET)

Seri ve kayıt her çalıştırmada büyür; aynı gün iki kez çalışırsa o günün satırları yenilenir.
"""
import csv
import datetime as dt
import gzip
import hashlib
import io
import json
import os
import statistics
from collections import Counter, defaultdict
from pathlib import Path

COLS = ["id", "tarih", "kaynak", "sirket", "baslik", "konum", "ulke", "bolge", "alan", "seviye", "calisma",
        "deneyim_yil", "derece", "dengi_kabul", "ucret_min", "ucret_max", "para", "ilan_tarihi", "beceriler", "url"]
KAYIT = ["id", "sirket", "kaynak", "baslik", "bolge", "alan", "ilk_gorulme", "son_gorulme"]
SERI = ["tarih", "bolge", "alan", "beceri", "ilan", "toplam"]


def pid(url):
    return hashlib.sha1(url.encode()).hexdigest()[:12]


def _row(p, today):
    return {"id": pid(p["url"]), "tarih": today, "kaynak": p["source"], "sirket": p["company"], "baslik": p["title"],
            "konum": p["location"], "ulke": p["ulke"], "bolge": p["region"], "alan": p["field"], "seviye": p["seviye"],
            "calisma": p["calisma"], "deneyim_yil": p["deneyim_yil"] if p["deneyim_yil"] is not None else "",
            "derece": p["derece"], "dengi_kabul": int(p["dengi_kabul"]), "ucret_min": p["ucret_min"] or "",
            "ucret_max": p["ucret_max"] or "", "para": p["para"], "ilan_tarihi": p["date"],
            "beceriler": "; ".join(p["skills"]), "url": p["url"]}


def _read(path):
    if not path.exists():
        return []
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def _atomic_bytes(path, data):
    tmp = path.with_name(f".{path.name}.tmp")
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, path)


def _atomic_text(path, text, encoding="utf-8"):
    _atomic_bytes(path, text.encode(encoding))


def _write(path, cols, rows):
    buf = io.StringIO()
    w = csv.DictWriter(buf, cols)
    w.writeheader()
    w.writerows(rows)
    _atomic_text(path, buf.getvalue(), encoding="utf-8-sig")


def _share(n, t):
    return round(100 * n / t) if t else 0


def write(found, data, today=None, failed_companies=None):
    today = today or dt.date.today().isoformat()
    failed = set(failed_companies or ())
    (data / "arsiv").mkdir(parents=True, exist_ok=True)
    rows = [_row(p, today) for p in found]

    # 1) günlük anlık görüntü (atomik yazma)
    buf = io.StringIO()
    w = csv.DictWriter(buf, COLS)
    w.writeheader()
    w.writerows(rows)
    gz_buf = io.BytesIO()
    with gzip.GzipFile(fileobj=gz_buf, mode="wb", compresslevel=9, mtime=0) as f:
        f.write(buf.getvalue().encode("utf-8"))
    _atomic_bytes(data / "arsiv" / f"{today}.csv.gz", gz_buf.getvalue())

    # 2) ilan ömrü kaydı
    reg = {r["id"]: r for r in _read(data / "kayit.csv")}
    for r in rows:
        old = reg.get(r["id"])
        reg[r["id"]] = {"id": r["id"], "sirket": r["sirket"], "kaynak": r["kaynak"], "baslik": r["baslik"],
                        "bolge": r["bolge"], "alan": r["alan"],
                        "ilk_gorulme": old["ilk_gorulme"] if old else today, "son_gorulme": today}
    _write(data / "kayit.csv", KAYIT, sorted(reg.values(), key=lambda r: (r["ilk_gorulme"], r["id"])))

    # 3) beceri serisi: bölge ve alan için ayrıca "*" (hepsi) satırları
    groups = defaultdict(list)
    for p in found:
        for reg_ in (p["region"], "*"):
            for fld in (p["field"], "*"):
                groups[(reg_, fld)].append(p)
    seri = [r for r in _read(data / "seri.csv") if r["tarih"] != today]
    for (reg_, fld), ps in sorted(groups.items()):
        c = Counter(s for p in ps for s in p["skills"])
        seri.append({"tarih": today, "bolge": reg_, "alan": fld, "beceri": "*", "ilan": len(ps), "toplam": len(ps)})
        seri += [{"tarih": today, "bolge": reg_, "alan": fld, "beceri": s, "ilan": n, "toplam": len(ps)} for s, n in sorted(c.items())]
    _write(data / "seri.csv", SERI, seri)

    # 4) site özeti (atomik yazma)
    _atomic_text(
        data / "ozet.js",
        "window.SKADI_OZET=" + json.dumps(summary(found, reg, seri, today, failed_companies=failed),
                                          ensure_ascii=False, separators=(",", ":")) + ";\n",
    )
    return len(rows), len(reg)


def _profile(ps):
    n = len(ps)
    yrs = [p["deneyim_yil"] for p in ps if p["deneyim_yil"] is not None]
    deg = Counter(p["derece"] or "belirtilmemiş" for p in ps)
    # Yalnızca ABD konumlu, dolar yazan ilanlar: farklı ülkelerin ücretleri aynı ortalamaya karışmasın.
    usd = [(p["ucret_min"] + p["ucret_max"]) / 2 for p in ps if p["para"] == "USD" and p["ulke"] == "US" and p["ucret_min"]]
    lv = Counter(p["seviye"] for p in ps)
    md = Counter(p["calisma"] or "belirtilmemiş" for p in ps)
    return {
        "n": n,
        "seviye": dict(lv), "calisma": dict(md),
        "deneyim": {"n": len(yrs), "medyan": statistics.median(yrs) if yrs else None,
                    "dagilim": dict(sorted(Counter(min(y, 10) for y in yrs).items()))},
        "derece": dict(deg), "dengi": sum(p["dengi_kabul"] for p in ps if p["derece"]),
        "ucret": {"n": len(usd), "medyan": round(statistics.median(usd), -3) if usd else None,
                  "p25": round(statistics.quantiles(usd, n=4)[0], -3) if len(usd) >= 4 else None,
                  "p75": round(statistics.quantiles(usd, n=4)[2], -3) if len(usd) >= 4 else None},
    }


def summary(found, reg, seri, today, failed_companies=None):
    failed = set(failed_companies or ())
    days = sorted({r["tarih"] for r in seri})
    daily = [{"d": d, "n": int(r["ilan"])} for d in days for r in seri
             if r["tarih"] == d and r["bolge"] == "*" and r["alan"] == "*" and r["beceri"] == "*"]
    prev = days[-2] if len(days) > 1 else None
    # Bugün erişilemeyen şirketlerin dünkü ilanları yanlışlıkla kapanan sayılmasın.
    closed = sum(1 for r in reg.values() if r["son_gorulme"] == prev and r["sirket"] not in failed) if prev else 0
    fresh = sum(1 for r in reg.values() if r["ilk_gorulme"] == today and len(days) > 1)
    skills = Counter(s for p in found for s in p["skills"])

    # Beceri payındaki değişim: arşivin ilk günü ile bugün (bütün bölgeler, bütün alanlar)
    movers = []
    if len(days) > 1:
        share = lambda d: {r["beceri"]: int(r["ilan"]) / int(r["toplam"]) for r in seri
                           if r["tarih"] == d and r["bolge"] == "*" and r["alan"] == "*" and r["beceri"] != "*"}
        a, b = share(days[0]), share(today)
        movers = sorted(([s, round(100 * (b.get(s, 0) - a.get(s, 0)), 1)] for s in set(a) | set(b)), key=lambda x: -abs(x[1]))[:10]

    by_field = defaultdict(list)
    for p in found:
        by_field[p["field"]].append(p)
    known_countries = {p["ulke"] for p in found if p["ulke"] and p["ulke"] != "?"}
    return {
        "updated": today, "days": days, "daily": daily, "new": fresh, "closed": closed,
        "ever": len(reg), "n": len(found), "companies": len({p["company"] for p in found}),
        "regions": dict(Counter(p["region"] for p in found)),
        "countryCount": len(known_countries),
        "countries": Counter(p["ulke"] or "?" for p in found).most_common(12),
        "skills": [[s, n] for s, n in skills.most_common(20)],
        "movers": movers,
        "failedCompanies": sorted(failed),
        "all": _profile(found),
        "fields": {f: _profile(ps) for f, ps in sorted(by_field.items())},
    }
