"""Skadi veri hattı: python collector/run.py

Ayrıca araştırma arşivini (data/arsiv, kayit.csv, seri.csv, ozet.js) günceller; ayrıntı: arsiv.py.

Şirketlerin herkese açık ilan API'lerinden (Lever, Greenhouse, Ashby, Recruitee) teknik
ilanları çeker, becerilere ayırır ve sitenin okuduğu data/postings.js dosyasını yazar.
İlan metni diske yazılmaz; yalnızca olgular ve ilan bağlantısı saklanır.
"""
import csv
import datetime as dt
import html
import json
import random
import re
import sys
import time
import urllib.error
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import arsiv
from enrich import enrich
from skills import SKILLS, extract, field_of, is_junior, is_senior

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = "skadi-student-research/0.1"
MIN_SKILLS = 3        # daha az beceri sayan ilan eşleştirmede yanıltıcı olur
CAP = 60              # dünya setinde tek şirket sonucu belirlemesin
MAX_AGE = 365         # günden eski ilanlar alınmaz
TR = re.compile(r"istanbul|i̇stanbul|turkey|türkiye|turkiye|izmir|i̇zmir|ankara", re.I)
URLS = {
    "lever": "https://api.lever.co/v0/postings/{}?mode=json",
    "greenhouse": "https://boards-api.greenhouse.io/v1/boards/{}/jobs?content=true",
    "ashby": "https://api.ashbyhq.com/posting-api/job-board/{}",
    "recruitee": "https://{}.recruitee.com/api/offers/",
}


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(s or ""))))


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def normalize(source, d):
    """Her kaynağı (başlık, konum, tarih, bağlantı, metin) biçimine getirir."""
    if source == "lever":
        for p in d:
            c = p.get("categories") or {}
            loc = ", ".join(dict.fromkeys([c.get("location") or "", *(c.get("allLocations") or [])]))
            if p.get("country") == "TR":
                loc += ", Turkey"
            text = " ".join([p.get("description") or "", p.get("additional") or "",
                             *[f"{x.get('text')} {x.get('content')}" for x in p.get("lists") or []]])
            day = dt.datetime.fromtimestamp((p.get("createdAt") or 0) / 1000, dt.timezone.utc).date().isoformat()
            yield p["text"], loc, day, p["hostedUrl"], text
    elif source == "greenhouse":
        for p in d["jobs"]:
            day = (p.get("first_published") or p.get("updated_at") or "")[:10]
            yield p["title"], (p.get("location") or {}).get("name") or "", day, p["absolute_url"], p.get("content")
    elif source == "recruitee":
        for p in d["offers"]:
            loc = ", ".join(x for x in [p.get("city"), p.get("country"), p.get("location")] if x)
            text = f"{p.get('description') or ''} {p.get('requirements') or ''}"
            yield p["title"], loc, (p.get("published_at") or p.get("created_at") or "")[:10], p["careers_url"], text
    else:
        for p in d["jobs"]:
            locs = [p.get("location") or "", *[x.get("location") or "" for x in p.get("secondaryLocations") or []]]
            yield p["title"], ", ".join(locs), (p.get("publishedAt") or "")[:10], p["jobUrl"], p.get("descriptionHtml")


def same(a, b):
    return re.sub(r"[\W_]+", "", a.lower()) == re.sub(r"[\W_]+", "", b.lower())


def collect(source, companies, hq=None):
    """Bir kaynaktaki şirketleri sırayla, aralarda bekleyerek gezer.

    hq: konum alanına şehir yerine şirket adını yazan şirketler için bilinen merkez
    (ör. "good-job-games": "Istanbul, Turkey"). Yalnızca konum boşsa ya da şirket adıysa kullanılır.
    """
    hq = hq or {}
    out, log = [], []
    for company in companies:
        try:
            rows = list(normalize(source, get(URLS[source].format(company))))
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError) as e:
            log.append((source, company, f"hata: {e}", 0, 0))
            continue
        kept = 0
        tr = 0
        # Şirketin teknik olmayan ilanlarının yarısından çoğunda geçen beceri,
        # ilanın şartı değil tanıtım metnidir; o şirket için sayılmaz.
        other = [r for r in rows if not field_of(r[0])][:30]
        seen = Counter(s for r in other for s in extract(plain(r[4])))
        boiler = {s for s, n in seen.items() if len(other) >= 5 and n > len(other) / 2}
        # Şirketin bütün ilanlarının başında aynı tanıtım paragrafı varsa ("AI & ML teknolojileriyle çalışıyoruz"),
        # neredeyse her ilanda geçen beceri o şirket için sayılmaz.
        everywhere = Counter(s for r in rows for s in extract(plain(r[4])))
        boiler |= {s for s, n in everywhere.items() if len(rows) >= 8 and n >= .8 * len(rows)}
        oldest = (dt.date.today() - dt.timedelta(days=MAX_AGE)).isoformat()
        for title, loc, day, url, text in rows:
            if company in hq and (not loc.strip(", ") or same(loc, company)):
                loc = hq[company]
            region = "tr" if TR.search(loc) else "dunya"
            tr += region == "tr"
            field = field_of(title)
            # API yalnızca şu an açık ilanları verir. Türkiye'de stüdyolar aynı ilanı yıllarca açık tuttuğu için
            # yaş sınırı yalnızca dünya setine uygulanır; Türkiye setinde açık olan her ilan sayılır.
            if not field or (region == "dunya" and day < oldest):
                continue
            kept += 1
            body = plain(text)
            out.append({"source": source, "company": company, "title": title.strip(), "location": loc.strip(", "),
                        "date": day, "url": url, "region": region, "field": field,
                        "junior": is_junior(title), "senior": is_senior(title),
                        "skills": [s for s in extract(body) if s not in boiler],
                        **enrich(title, loc, body)})
        log.append((source, company, len(rows), tr, kept))
        time.sleep(0.4)
    return out, log


def main():
    cfg = json.loads((Path(__file__).parent / "companies.json").read_text("utf-8"))
    hq = cfg.pop("hq", {})
    cfg = {k: v for k, v in cfg.items() if not k.startswith("_")}
    # Kaynak başına en çok 3 eşzamanlı istek: hızlı ama sunucuları zorlamaz.
    batches = [(src, names[i::3], hq) for src, names in cfg.items() for i in range(3) if names[i::3]]
    with ThreadPoolExecutor(len(batches)) as ex:
        results = list(ex.map(lambda b: collect(*b), batches))
    found = list({p["url"]: p for r in results for p in r[0]}.values())
    print(f"{'kaynak':<11}{'şirket':<15}{'toplam':>8}{'TR':>5}{'teknik':>8}")
    for row in (x for r in results for x in r[1]):
        print(f"{row[0]:<11}{row[1]:<15}{row[2]!s:>8}{row[3]:>5}{row[4]:>8}")

    usable = [p for p in found if len(p["skills"]) >= MIN_SKILLS]
    rng = random.Random(42)
    items = [p for p in usable if p["region"] == "tr"]
    world = {}
    for p in usable:
        if p["region"] == "dunya" and not p["senior"]:  # hedef kitle öğrenci
            world.setdefault(p["company"], []).append(p)
    for group in world.values():
        group.sort(key=lambda p: p["url"])
        items += group if len(group) <= CAP else rng.sample(group, CAP)
    if len(items) < 50:
        sys.exit(f"Yalnızca {len(items)} ilan geldi; eski veri korunuyor, dosya yazılmadı.")
    # Otomatik çalışmada bir kaynak çökerse veri sessizce küçülmesin: öncekinin %60'ından azsa yazma.
    old = DATA / "postings.js"
    if old.exists() and "--zorla" not in sys.argv:
        before = old.read_text("utf-8").count('"url":')
        if len(items) < before * .6:
            sys.exit(f"{before} ilandan {len(items)} ilana düştü; kaynaklardan biri çalışmıyor olabilir. Dosya yazılmadı. Yine de yazmak için --zorla ekleyin.")

    DATA.mkdir(exist_ok=True)
    cols = ["source", "company", "title", "location", "date", "url", "region", "field", "junior", "senior", "skills"]
    with open(DATA / "postings.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, cols, extrasaction="ignore")
        w.writeheader()
        w.writerows({**p, "skills": "; ".join(p["skills"])} for p in items)

    sample = rng.sample(items, min(40, len(items)))
    vpath = DATA / "dogrulama.csv"
    labelled = vpath.exists() and any(
        r["dogru_alan"] or r["yanlis_beceriler"] or r["eksik_beceriler"]
        for r in csv.DictReader(open(vpath, encoding="utf-8-sig")))
    if not labelled:  # elle doldurulmuş etiketlerin üstüne yazma
        with open(vpath, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["url", "baslik", "sistemin_alani", "sistemin_becerileri", "dogru_alan", "yanlis_beceriler", "eksik_beceriler"])
            w.writerows([p["url"], p["title"], p["field"], "; ".join(p["skills"]), "", "", ""] for p in sample)

    n_rows, n_ever = arsiv.write(found, DATA)
    print(f"Arşiv: bugün {n_rows} teknik ilan, kayıtta toplam {n_ever} ilan.")

    payload = {
        "meta": {"updated": dt.date.today().isoformat(), "companies": len({p["company"] for p in items}),
                 "found": len(found), "minSkills": MIN_SKILLS, "cap": CAP},
        "skills": {k: v[0] for k, v in SKILLS.items()},
        "items": [{k: p[k] for k in ("company", "title", "url", "region", "field", "junior", "senior", "skills")} for p in items],
    }
    (DATA / "postings.js").write_text("window.PUSULA_DATA=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
    print(f"\nTeknik {len(found)}, kullanılan {len(items)}:", dict(Counter(p["region"] for p in items)))
    for region in ("dunya", "tr"):
        print(region, dict(Counter(p["field"] for p in items if p["region"] == region)),
              "giriş seviyesi:", sum(p["junior"] for p in items if p["region"] == region))

    try:
        import gundem
        gundem.collect()
    except Exception as e:
        print(f"Gündem atlandı: {e}")


if __name__ == "__main__":
    main()
