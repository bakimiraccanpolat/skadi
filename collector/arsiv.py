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
import math
import os
import platform
import statistics
from collections import Counter, defaultdict
from pathlib import Path

COLS = ["id", "tarih", "kaynak", "sirket", "baslik", "konum", "ulke", "bolge", "alan", "seviye", "calisma",
        "deneyim_yil", "derece", "dengi_kabul", "ucret_min", "ucret_max", "para", "ilan_tarihi", "beceriler", "url"]
KAYIT = ["id", "sirket", "kaynak", "baslik", "bolge", "alan", "ilk_gorulme", "son_gorulme", "kapanis"]
SERI = ["tarih", "bolge", "alan", "beceri", "ilan", "toplam"]
ISTATISTIK = ["tarih", "bolge", "alan", "beceri", "ilan", "toplam", "oran", "ci95_alt", "ci95_ust"]


def wilson95(k, n, z=1.959963984540054):
    """Binom oranı için Wilson %95 güven aralığı [0, 1]."""
    if not n:
        return 0.0, 0.0
    p = k / n
    denom = 1.0 + z * z / n
    center = (p + z * z / (2.0 * n)) / denom
    half = (z * math.sqrt((p * (1.0 - p) + z * z / (4.0 * n)) / n)) / denom
    return max(0.0, center - half), min(1.0, center + half)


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
    w = csv.DictWriter(buf, cols, lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    _atomic_text(path, buf.getvalue(), encoding="utf-8-sig")


def _share(n, t):
    return round(100 * n / t) if t else 0


def write(found, data, today=None, failed_companies=None):
    today = today or dt.datetime.now(dt.timezone.utc).date().isoformat()
    failed = set(failed_companies or ())
    (data / "arsiv").mkdir(parents=True, exist_ok=True)
    rows = [_row(p, today) for p in found]

    # 1) günlük anlık görüntü (atomik yazma)
    buf = io.StringIO()
    w = csv.DictWriter(buf, COLS, lineterminator="\n")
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
                        "ilk_gorulme": old["ilk_gorulme"] if old else today, "son_gorulme": today, "kapanis": ""}
    # Kapanış: şirketin panosu bugün çalıştıysa ve ilan bugün yoksa ilan kapanmıştır. Panosu hata veren
    # şirketin ilanları bekletilir; pano düzelince (kaç gün sonra olursa olsun) kapanış o gün yazılır.
    today_ids = {r["id"] for r in rows}
    for r in reg.values():
        r.setdefault("kapanis", "")
        if r["id"] in today_ids:
            r["kapanis"] = ""
        elif not r["kapanis"] and r["sirket"] not in failed:
            r["kapanis"] = today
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

    # 3b) akademik istatistik tablosu: bugünkü bölge × alan × beceri oranları ve Wilson %95 güven aralıkları
    stat_rows = []
    for (reg_, fld), ps in sorted(groups.items()):
        tot = len(ps)
        c = Counter(s for p in ps for s in p["skills"])
        for s, n in sorted(c.items(), key=lambda x: (-x[1], x[0])):
            lo, hi = wilson95(n, tot)
            stat_rows.append({
                "tarih": today, "bolge": reg_, "alan": fld, "beceri": s,
                "ilan": n, "toplam": tot,
                "oran": f"{n / tot:.4f}" if tot else "0.0000",
                "ci95_alt": f"{lo:.4f}", "ci95_ust": f"{hi:.4f}",
            })
    _write(data / "istatistik.csv", ISTATISTIK, stat_rows)

    # 4) site özeti (atomik yazma)
    _atomic_text(
        data / "ozet.js",
        "window.SKADI_OZET=" + json.dumps(summary(found, reg, seri, today, failed_companies=failed),
                                          ensure_ascii=False, separators=(",", ":")) + ";\n",
    )
    return len(rows), len(reg)


def write_manifest(data, meta=None):
    """Üretilen tüm veri dosyalarının SHA-256 özetleri ve koşu üstverisi (akademik tekrarlanabilirlik)."""
    data = Path(data)
    files = {}
    targets = [
        "postings.csv", "postings.js", "ozet.js", "gundem.js",
        "ai_analiz.js", "ai_analiz.json",
        "kayit.csv", "seri.csv", "istatistik.csv", "dogrulama.csv",
    ]
    arsiv_dir = data / "arsiv"
    if arsiv_dir.exists():
        for gz in sorted(arsiv_dir.glob("*.csv.gz")):
            targets.append(f"arsiv/{gz.name}")
    for rel in targets:
        p = data / rel
        if p.exists():
            raw = p.read_bytes()
            files[rel] = {
                "bytes": len(raw),
                "sha256": hashlib.sha256(raw).hexdigest(),
            }
    manifest = {
        "schemaVersion": "1.0",
        "generatedAtUtc": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "python": platform.python_version(),
        "run": meta or {},
        "files": files,
    }
    _atomic_text(data / "manifest.json", json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    return manifest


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
    daily_map = {
        r["tarih"]: int(r["ilan"])
        for r in seri
        if r["bolge"] == "*" and r["alan"] == "*" and r["beceri"] == "*"
    }
    days = sorted(daily_map.keys())
    daily = [{"d": d, "n": daily_map[d]} for d in days]
    prev = days[-2] if len(days) > 1 else None
    # Bugün erişilemeyen şirketlerin dünkü ilanları yanlışlıkla kapanan sayılmasın.
    closed = sum(1 for r in reg.values() if r.get("kapanis") == today) if prev else 0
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
    n_found = len(found)
    top_skills = skills.most_common(20)
    wilson_top = []
    for s, cnt in top_skills:
        lo, hi = wilson95(cnt, n_found)
        wilson_top.append([s, cnt, round(100 * cnt / n_found, 2) if n_found else 0.0,
                           round(100 * lo, 2), round(100 * hi, 2)])
    missingness = {
        "calisma": round(sum(1 for p in found if not p["calisma"]) / n_found, 4) if n_found else 0.0,
        "deneyim_yil": round(sum(1 for p in found if p["deneyim_yil"] is None) / n_found, 4) if n_found else 0.0,
        "derece": round(sum(1 for p in found if not p["derece"]) / n_found, 4) if n_found else 0.0,
        "ucret": round(sum(1 for p in found if not p["ucret_min"]) / n_found, 4) if n_found else 0.0,
        "ulke": round(sum(1 for p in found if not p["ulke"]) / n_found, 4) if n_found else 0.0,
    }
    by_src = defaultdict(list)
    for p in found:
        by_src[p["source"]].append(p)
    source_mix = {
        src: {"ilan": len(ps), "sirket": len({p["company"] for p in ps})}
        for src, ps in sorted(by_src.items())
    }
    return {
        "updated": today, "days": days, "daily": daily, "new": fresh, "closed": closed,
        "ever": len(reg), "n": n_found, "companies": len({p["company"] for p in found}),
        "regions": dict(Counter(p["region"] for p in found)),
        "countryCount": len(known_countries),
        "countries": Counter(p["ulke"] or "?" for p in found).most_common(12),
        "skills": [[s, n] for s, n in top_skills],
        "wilson95": wilson_top,
        "missingness": missingness,
        "sourceMix": source_mix,
        # Arşivi tek başına en çok etkileyen işverenler: Açık veri sayfasında dürüstçe gösterilir.
        "topCompanies": Counter(p["company"] for p in found).most_common(5),
        "movers": movers,
        "failedCompanies": sorted(failed),
        "all": _profile(found),
        "fields": {f: _profile(ps) for f, ps in sorted(by_field.items())},
    }
