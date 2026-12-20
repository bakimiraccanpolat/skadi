"""Skadi veri hattı: python collector/run.py

Ayrıca araştırma arşivini (data/arsiv, kayit.csv, seri.csv, ozet.js) günceller; ayrıntı: arsiv.py.

Şirketlerin herkese açık ilan API'lerinden (Lever, Greenhouse, Ashby, Recruitee) teknik
ilanları çeker, becerilere ayırır ve sitenin okuduğu data/postings.js dosyasını yazar.
İlan metni diske yazılmaz; yalnızca olgular ve ilan bağlantısı saklanır.
"""
import csv
import datetime as dt
import gzip
import html
import http.client
import io
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import arsiv
from enrich import TR_RE as TR, enrich
from skills import SKILLS, extract, field_of, is_junior, is_senior

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = "skadi-student-research/0.1"
MIN_SKILLS = 3        # daha az beceri sayan ilan eşleştirmede yanıltıcı olur
CAP = 60              # dünya setinde tek şirket sonucu belirlemesin
MAX_AGE = 365         # günden eski ilanlar alınmaz (dünya)
MAX_AGE_TR = 730      # Türkiye'de stüdyolar ilanı uzun süre açık tutar; yine de 2 yıldan eski ilan "açık" sayılmaz
MAX_FAIL_RATIO = 0.35 # şirketlerin bu oranından fazlası hata verirse yazma
WORKERS = {"greenhouse": 14, "ashby": 14, "lever": 8, "recruitee": 4, "smartrecruiters_tr": 2, "workable_tr": 4}
URLS = {
    "lever": "https://api.lever.co/v0/postings/{}?mode=json",
    "greenhouse": "https://boards-api.greenhouse.io/v1/boards/{}/jobs?content=true",
    "ashby": "https://api.ashbyhq.com/posting-api/job-board/{}",
    "recruitee": "https://{}.recruitee.com/api/offers/",
    "smartrecruiters_tr": "https://api.smartrecruiters.com/v1/companies/{}/postings?country=tr&limit=100",
}


_SENT = re.compile(r"(?<=[.!?])\s+")


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(s or ""))))


def get(url, retries=2):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "gzip"})
    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                raw = r.read()
                if r.headers.get("Content-Encoding", "").lower() == "gzip" or raw[:2] == b"\x1f\x8b":
                    raw = gzip.decompress(raw)
                return json.loads(raw.decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < retries:
                time.sleep(1.0 * (attempt + 1))
                continue
            raise
        except (urllib.error.URLError, TimeoutError, http.client.HTTPException, OSError):
            if attempt < retries:
                time.sleep(1.0 * (attempt + 1))
                continue
            raise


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
            created = p.get("createdAt")
            day = dt.datetime.fromtimestamp(created / 1000, dt.timezone.utc).date().isoformat() if created else ""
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
    elif source == "smartrecruiters_tr":
        for p in d.get("content") or []:
            title = p.get("name") or ""
            if not field_of(title):
                continue
            try:
                det = get(p["ref"])
            except Exception:
                continue
            loc_obj = det.get("location") or p.get("location") or {}
            base_loc = re.sub(r",\s*,+", ",", (loc_obj.get("fullLocation") or loc_obj.get("city") or "").strip(", "))
            parts = [base_loc] if base_loc else []
            if not TR.search(base_loc):
                parts.append("Turkey")
            if loc_obj.get("remote"):
                parts.append("Remote")
            if loc_obj.get("hybrid"):
                parts.append("Hybrid")
            loc = ", ".join(x for x in parts if x)
            secs = (det.get("jobAd") or {}).get("sections") or {}
            text = " ".join((secs.get(k) or {}).get("text") or "" for k in ("jobDescription", "qualifications", "additionalInformation"))
            day = (det.get("releasedDate") or p.get("releasedDate") or "")[:10]
            comp_id = (p.get("company") or {}).get("identifier", "")
            url = det.get("postingUrl") or f"https://jobs.smartrecruiters.com/{comp_id}/{p.get('id', '')}"
            yield title, loc, day, url, text
    else:
        for p in d["jobs"]:
            locs = [p.get("location") or "", *[x.get("location") or "" for x in p.get("secondaryLocations") or []]]
            yield p["title"], ", ".join(locs), (p.get("publishedAt") or "")[:10], p["jobUrl"], p.get("descriptionHtml")


WK_SEARCH = "https://jobs.workable.com/api/v1/jobs?{}"
WK_ROWS = {}  # Workable arama sonuçları şirket adına göre: {şirket: [(başlık, konum, tarih, url, metin)]}
# İşveren değil, yapay zekâ eğitimi için serbest çalışan toplayan platformlar: aynı ilanı her ülkeye açtıkları için Türkiye payını şişirir.
WK_SKIP = {"mindrift"}
# Kendi işi için değil, başka ülkelerdeki müşterileri için aday arayan aracı/işe alım firmaları.
WK_SKIP |= {"volga partners", "eram talent", "planet s.a.", "hire overseas", "weekday ai"}


def workable_tr(queries):
    """Workable'ın herkese açık iş aramasında Türkiye konumlu ilanları toplar.

    Türkiye'deki şirketlerin çoğu ilanını Lever/Greenhouse gibi panolarda değil Workable'da açar.
    Arama yalnızca şu an yayında olan ilanları verir; her sorgu sayfa sayfa gezilir, ilanlar kimliğe göre tekilleşir.
    """
    seen, errors, cut = {}, [], []
    for q in queries:
        token, n = None, 0
        while True:
            params = {"query": q, "location": "Turkey", **({"pageToken": token} if token else {})}
            try:
                d = get(WK_SEARCH.format(urllib.parse.urlencode(params)))
            except Exception as e:  # sessizce yutma: hangi sorgunun düştüğü günlükte görünsün
                errors.append(f"{q}: {e}")
                break
            for j in d.get("jobs") or []:
                seen[j["id"]] = j
            n += len(d.get("jobs") or [])
            token = d.get("nextPageToken")
            if not token or n >= 500:
                if token:
                    cut.append(q)
                break
            time.sleep(0.3)
        time.sleep(0.2)
    if errors:
        print("Workable: hata veren sorgular:", "; ".join(errors[:10]))
    if cut:
        print("Workable: 500 ilanda kesilen sorgular:", ", ".join(cut))
    rows, dup = {}, set()
    for j in seen.values():
        locs = j.get("locations") or []
        lo = j.get("location") or {}
        # Yalnızca ana konumu Türkiye olan ilanlar: başka ülkedeki bir işin konum listesinde İstanbul geçmesi yetmez.
        if (lo.get("countryName") or "").lower() not in ("turkey", "türkiye", "turkiye"):
            continue
        loc = ", ".join(dict.fromkeys([*locs, lo.get("countryName") or ""])).strip(", ")
        comp = ((j.get("company") or {}).get("title") or "workable").strip()
        if comp.lower() in WK_SKIP:
            continue
        key = (comp.lower(), re.sub(r"\W+", " ", (j.get("title") or "").lower()).strip())
        if key in dup:  # aynı şirketin aynı başlıklı ilanı farklı şehirlerde tekrar açılmış
            continue
        dup.add(key)
        text = " ".join([j.get("description") or "", j.get("requirementsSection") or ""])
        rows.setdefault(comp, []).append((j.get("title") or "", loc, (j.get("created") or "")[:10], j.get("url") or "", text))
    return rows


def same(a, b):
    return re.sub(r"[\W_]+", "", a.lower()) == re.sub(r"[\W_]+", "", b.lower())


def collect(source, companies, hq=None, today=None):
    """Bir kaynaktaki şirketleri sırayla, aralarda bekleyerek gezer.

    hq: konum alanına şehir yerine şirket adını yazan şirketler için bilinen merkez
    (ör. "good-job-games": "Istanbul, Turkey"). Yalnızca konum boşsa ya da şirket adıysa kullanılır.
    """
    hq = hq or {}
    ref_day = dt.date.fromisoformat(today) if today else dt.datetime.now(dt.timezone.utc).date()
    out, log = [], []
    for company in companies:
        try:
            rows = WK_ROWS.get(company, []) if source == "workable_tr" else list(normalize(source, get(URLS[source].format(company))))
        except (urllib.error.URLError, TimeoutError, http.client.HTTPException, OSError, ValueError, KeyError, AttributeError) as e:
            log.append((source, company, f"hata: {e}", 0, 0))
            continue
        kept = 0
        tr = 0
        # Her ilanın başlık alanını ve yalnızca gereken metinleri bir kez çözümle.
        fields = [field_of(r[0]) for r in rows]
        cache = {}
        # Şirketin ilanlarının ≥%80'inde birebir tekrarlanan cümleler tanıtım metnidir ("AI ile çalışıyoruz").
        # Beceriyi değil CÜMLEYİ sileriz: tek odaklı şirketlerde (ör. her ilanında Python isteyen bir ML şirketi)
        # gerçek şart silinmesin. Büyük şirketlerde en çok 60 ilan örneklenir.
        step = max(1, len(rows) // 60)
        sample_idx = list(range(0, len(rows), step))[:60]
        plains = {i: plain(rows[i][4]) for i in sample_idx}
        shared = set()
        if len(sample_idx) >= 8:
            sent = Counter(s for i in sample_idx for s in set(_SENT.split(plains[i])) if len(s) > 40)
            shared = {s for s, n in sent.items() if n >= .8 * len(sample_idx)}
        def _body_skills(idx):
            val = cache.get(idx)
            if val is None:
                b = plains[idx] if idx in plains else plain(rows[idx][4])
                if shared:
                    b = " ".join(s for s in _SENT.split(b) if s not in shared)
                # Başlık da sayılır: "React Developer" ilanında React şarttır.
                val = (b, extract(rows[idx][0] + ". " + b))
                cache[idx] = val
            return val
        # Şirketin teknik olmayan ilanlarının yarısından çoğunda geçen beceri,
        # ilanın şartı değil tanıtım metnidir; o şirket için sayılmaz.
        # Teknik olmayan ilanların yarısından çoğunda geçen CÜMLE de tanıtım metnidir (beceri değil cümle silinir).
        other_idx = [i for i, f in enumerate(fields) if not f][:30]
        if len(other_idx) >= 5:
            o_sent = Counter(x for i in other_idx for x in set(_SENT.split(plain(rows[i][4]))) if len(x) > 40)
            shared |= {x for x, n in o_sent.items() if n > len(other_idx) / 2}
            cache.clear()
        oldest = (ref_day - dt.timedelta(days=MAX_AGE)).isoformat()
        oldest_tr = (ref_day - dt.timedelta(days=MAX_AGE_TR)).isoformat()
        for idx, (title, loc, day, url, text) in enumerate(rows):
            if company in hq and (not loc.strip(", ") or same(loc, company) or loc.strip().lower() in ("full-time", "part-time")):
                loc = hq[company]
            # Çok şehirli ilanlarda (ör. 18 şehir arasında İstanbul) ilan Türkiye'ye ait sayılmaz:
            # Türkiye ya ilk konumda geçmeli ya da konum listesi kısa olmalı.
            places = [x for x in re.split(r"\s*[,;/|]\s*", loc) if x.strip()]
            region = "tr" if TR.search(loc) and (len(places) <= 4 or TR.search(places[0])) else "dunya"
            tr += region == "tr"
            field = fields[idx]
            # API yalnızca şu an açık ilanları verir. Türkiye'de stüdyolar aynı ilanı yıllarca açık tuttuğu için
            # yaş sınırı yalnızca dünya setine uygulanır; tarihi boş olan ilanlar yaş filtresine takılmaz.
            if not field or (day and day < (oldest if region == "dunya" else oldest_tr)):
                continue
            kept += 1
            body, sk = _body_skills(idx)
            src_label = {"smartrecruiters_tr": "smartrecruiters", "workable_tr": "workable"}.get(source, source)
            url = re.sub(r"^http://", "https://", url or "")  # birkaç pano http veriyor; site yalnızca https bağlantı açar
            out.append({"source": src_label, "company": company, "title": title.strip(), "location": loc.strip(", "),
                        "date": day, "url": url, "region": region, "field": field,
                        "junior": is_junior(title), "senior": is_senior(title),
                        "skills": sk,
                        **enrich(title, loc, body)})
        log.append((source, company, len(rows), tr, kept))
        time.sleep(0.1)
    return out, log


def _stratified_sample(items, k, rng):
    """Bölge × alan tabakalarından dengeli örneklem seçer (akademik doğrulama için)."""
    if len(items) <= k:
        return list(items)
    buckets = {}
    for p in items:
        buckets.setdefault((p["region"], p["field"]), []).append(p)
    picked, picked_urls = [], set()
    keys = sorted(buckets.keys())
    # Önce her tabakadan dengeli pay al (Türkiye tabakalarına öncelik vererek en az 2'şer)
    for key in keys:
        group = sorted(buckets[key], key=lambda p: p["url"])
        take = min(len(group), 3 if key[0] == "tr" else 4)
        for p in rng.sample(group, take):
            if len(picked) < k and p["url"] not in picked_urls:
                picked.append(p)
                picked_urls.add(p["url"])
    if len(picked) < k:
        rest = sorted([p for p in items if p["url"] not in picked_urls], key=lambda p: p["url"])
        picked.extend(rng.sample(rest, min(k - len(picked), len(rest))))
    return picked[:k]


def _atomic_text(path, text, encoding="utf-8"):
    tmp = path.with_name(f".{path.name}.tmp")
    tmp.write_text(text, encoding=encoding, newline="")  # her işletim sisteminde LF: SHA-256 manifesti git ile aynı kalsın
    os.replace(tmp, path)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    today = dt.datetime.now(dt.timezone.utc).date().isoformat()
    cfg = json.loads((Path(__file__).parent / "companies.json").read_text("utf-8"))
    hq = cfg.pop("hq", {})
    cfg = {k: v for k, v in cfg.items() if not k.startswith("_")}
    if cfg.get("workable_tr"):
        WK_ROWS.update(workable_tr(cfg["workable_tr"]))
        cfg["workable_tr"] = sorted(WK_ROWS)
        print(f"Workable Türkiye araması: {len(WK_ROWS)} şirket, {sum(map(len, WK_ROWS.values()))} ilan")
    total_boards = sum(len(v) for v in cfg.values())
    batches = [(src, names[i::WORKERS.get(src, 5)], hq, today)
               for src, names in cfg.items()
               for i in range(WORKERS.get(src, 5)) if names[i::WORKERS.get(src, 5)]]
    with ThreadPoolExecutor(len(batches)) as ex:
        results = list(ex.map(lambda b: collect(*b), batches))
    found = list({p["url"]: p for r in results for p in r[0]}.values())
    all_logs = [x for r in results for x in r[1]]
    failed = {row[1] for row in all_logs if isinstance(row[2], str) and row[2].startswith("hata:")}
    print(f"{'kaynak':<11}{'şirket':<20}{'toplam':>8}{'TR':>5}{'teknik':>8}")
    for row in all_logs:
        print(f"{row[0]:<11}{row[1]:<20}{row[2]!s:>8}{row[3]:>5}{row[4]:>8}")
    if failed:
        print(f"\nHata veren pano sayısı: {len(failed)}/{total_boards} ({', '.join(sorted(failed)[:15])}{'...' if len(failed) > 15 else ''})")

    if total_boards and len(failed) / total_boards > MAX_FAIL_RATIO and "--zorla" not in sys.argv:
        sys.exit(f"{total_boards} panonun {len(failed)} tanesi hata verdi; eski veri korunuyor, dosya yazılmadı. Yine de yazmak için --zorla ekleyin.")

    usable = [p for p in found if len(p["skills"]) >= MIN_SKILLS]
    rng = random.Random(42)
    items = [p for p in usable if p["region"] == "tr"]
    world = {}
    for p in usable:
        if p["region"] == "dunya" and (not p["senior"] or p["junior"]):  # hedef kitle öğrenci ("Staff ... New Grad" gibi)
            world.setdefault(p["company"], []).append(p)
    for group in world.values():
        group.sort(key=lambda p: p["url"])
        items += group if len(group) <= CAP else rng.sample(group, CAP)
    if len(items) < 50:
        sys.exit(f"Yalnızca {len(items)} ilan geldi; eski veri korunuyor, dosya yazılmadı.")
    # Otomatik çalışmada bir kaynak çökerse veri sessizce küçülmesin: öncekinin %60'ından azsa yazma.
    old = DATA / "postings.js"
    if old.exists() and "--zorla" not in sys.argv:
        try:
            before = len(json.loads(old.read_text("utf-8").split("=", 1)[1].rstrip(";\n")).get("items", []))
        except Exception:
            before = old.read_text("utf-8").count('"url":')
        if len(items) < before * .6:
            sys.exit(f"{before} ilandan {len(items)} ilana düştü; kaynaklardan biri çalışmıyor olabilir. Dosya yazılmadı. Yine de yazmak için --zorla ekleyin.")

    DATA.mkdir(exist_ok=True)
    cols = ["source", "company", "title", "location", "date", "url", "region", "field", "junior", "senior", "skills"]
    csv_buf = io.StringIO()
    w = csv.DictWriter(csv_buf, cols, extrasaction="ignore", lineterminator="\n")
    w.writeheader()
    w.writerows({**p, "skills": "; ".join(p["skills"])} for p in items)
    _atomic_text(DATA / "postings.csv", csv_buf.getvalue(), encoding="utf-8-sig")

    sample = _stratified_sample(items, 40, rng)
    vpath = DATA / "dogrulama.csv"
    labelled = False
    if vpath.exists():
        with open(vpath, encoding="utf-8-sig", newline="") as vf:
            labelled = any(
                r["dogru_alan"] or r["yanlis_beceriler"] or r["eksik_beceriler"]
                for r in csv.DictReader(vf)
            )
    if not labelled:  # elle doldurulmuş etiketlerin üstüne yazma
        vbuf = io.StringIO()
        vw = csv.writer(vbuf, lineterminator="\n")
        vw.writerow(["url", "baslik", "sistemin_alani", "sistemin_becerileri", "dogru_alan", "yanlis_beceriler", "eksik_beceriler"])
        vw.writerows([p["url"], p["title"], p["field"], "; ".join(p["skills"]), "", "", ""] for p in sample)
        _atomic_text(vpath, vbuf.getvalue(), encoding="utf-8-sig")

    n_rows, n_ever = arsiv.write(found, DATA, today=today, failed_companies=failed)
    print(f"Arşiv: bugün {n_rows} teknik ilan, kayıtta toplam {n_ever} ilan.")

    payload = {
        "meta": {"updated": today, "companies": len({p["company"] for p in items}),
                 "found": len(found), "minSkills": MIN_SKILLS, "cap": CAP},
        "skills": {k: v[0] for k, v in SKILLS.items()},
        "items": [{k: p[k] for k in ("company", "title", "url", "region", "field", "junior", "senior", "skills")} for p in items],
    }
    _atomic_text(DATA / "postings.js", "window.PUSULA_DATA=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"\nTeknik {len(found)}, kullanılan {len(items)}:", dict(Counter(p["region"] for p in items)))
    for region in ("dunya", "tr"):
        print(region, dict(Counter(p["field"] for p in items if p["region"] == region)),
              "giriş seviyesi:", sum(p["junior"] for p in items if p["region"] == region))

    import ai_engine
    # Workable'ın robots.txt'si "ai-train=no" diyor: bu ilanlar modeli eğitmekte kullanılmaz.
    ai_payload = ai_engine.generate([p for p in found if p["source"] != "workable"], DATA, day=today)
    m = ai_payload["modelMeta"]
    print(f"AI analiz: {len(ai_payload['skillGraph'])} düğüm, NB ({m['cvMode']}) acc={m['accuracy']*100:.1f}%, macroF1={m['macroF1']*100:.1f}%, brier={m['brier']}")

    try:
        import gundem
        gundem.collect(DATA / "gundem.js", today=today)
    except Exception as e:
        print(f"Gündem atlandı: {e}")

    arsiv.write_manifest(DATA, {
        "boardsTotal": total_boards,
        "boardsFailed": len(failed),
        "failedCompanies": sorted(failed),
        "archiveRows": n_rows,
        "registryEver": n_ever,
        "matchingRows": len(items),
    })


if __name__ == "__main__":
    main()
