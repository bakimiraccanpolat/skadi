"""Günlük gündem ve lider açıklamaları toplayıcısı: python collector/gundem.py

Google Haberler RSS (liderler, dünya, Türkiye) ve Hacker News API'sinden yazılım/yapay zekâ
istihdamı, yeni mezun piyasası ve ileri gelenlerin açıklamalarını toplar, data/gundem.js yazar.
Anahtar gerektirmez, yalnızca standart kütüphane kullanır.
"""
import datetime as dt
import email.utils
import html
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (compatible; SkadiBot/1.0)"}
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "gundem.js"

LEADERS = (
    '"Dario Amodei" OR "Jensen Huang" OR "Sam Altman" OR "Sundar Pichai" '
    'OR "Andrew Ng" OR "Matt Garman" OR "Geoffrey Hinton" OR "Daron Acemoglu" '
    'OR "Satya Nadella" OR "Demis Hassabis" OR "Andrej Karpathy"'
)
LEADER_RX = re.compile(
    r"amodei|jensen huang|sam altman|sundar pichai|andrew ng|matt garman|"
    r"geoffrey hinton|acemoglu|acemoğlu|nadella|hassabis|karpathy|torvalds|tombalak",
    re.I,
)
JOB_RX = re.compile(
    r"job|hire|hiring|junior|entry[- ]level|graduat|career|coding|program|"
    r"engineer|developer|software|workforce|unemploy|istihdam|mezun|yazılım|mühendis|kariyer",
    re.I,
)
NOISE_RX = re.compile(
    r"hisse|borsa|valuation|raises \$|funding|series [a-d]|stock|shares|virüs|malware|ransomware|banker|mba|gifts first|workstation|siri|güncelleme|özellik sunuyor|milyon dolar yatırım|yükseliş potansiyeli|hedef fiyat|kripto|price target|basın ilan|bik'ten|\bbik\b",
    re.I,
)


def fetch(url, timeout=20, retries=2):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", "ignore")
        except (urllib.error.URLError, TimeoutError):
            if attempt < retries:
                time.sleep(1.0 * (attempt + 1))
                continue
            raise


def gnews(query, hl, gl, ceid, cat, limit=12):
    q = urllib.parse.quote(query)
    url = f"https://news.google.com/rss/search?q={q}&hl={hl}&gl={gl}&ceid={ceid}"
    root = ET.fromstring(fetch(url))
    out = []
    for item in root.findall("./channel/item"):
        title = html.unescape((item.findtext("title") or "").strip())
        link = (item.findtext("link") or "").strip()
        pub = (item.findtext("pubDate") or "").strip()
        src_el = item.find("source")
        src = html.unescape((src_el.text or "").strip()) if src_el is not None else ""
        if " - " in title and (not src or title.endswith(" - " + src)):
            title, tail = title.rsplit(" - ", 1)
            src = src or tail
        if not title or not link.startswith("https://") or NOISE_RX.search(title):
            continue
        if not JOB_RX.search(title):
            continue
        try:
            d = email.utils.parsedate_to_datetime(pub).date().isoformat()
        except Exception:
            d = dt.date.today().isoformat()
        c = "lider" if (cat == "lider" or LEADER_RX.search(title)) else cat
        out.append({"d": d, "cat": c, "t": title.strip(), "s": src or "Haber", "u": link})
        if len(out) >= limit:
            break
    return out


def hackernews(limit=8):
    cutoff = int((dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=365)).timestamp())
    out = []
    queries = (
        "junior developers AI",
        "entry-level software engineers AI",
        "computer science graduates AI",
        "new grad software AI",
        "hiring software engineers AI",
        "software engineering jobs AI",
        "tech job market AI",
    )
    for q in queries:
        url = (
            "https://hn.algolia.com/api/v1/search_by_date?"
            + urllib.parse.urlencode({"query": q, "tags": "story", "numericFilters": f"points>=10,created_at_i>{cutoff}"})
        )
        data = json.loads(fetch(url))
        for h in data.get("hits", []):
            title = (h.get("title") or "").strip()
            link = h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}"
            if not title or not link.startswith("https://") or NOISE_RX.search(title) or not JOB_RX.search(title):
                continue
            d = (h.get("created_at") or "")[:10] or dt.date.today().isoformat()
            out.append({"d": d, "cat": "hn", "t": title, "s": "Hacker News", "u": link, "pts": h.get("points")})
    out.sort(key=lambda x: (x["d"], x.get("pts") or 0), reverse=True)
    return out[:limit]


def _words(t):
    return {w for w in re.findall(r"[a-z0-9çğıöşü]+", t.lower()) if len(w) > 3}


def dedup(items):
    """Aynı haberin farklı sitelerdeki kopyalarını eler: başlık kelimelerinin %60'ı ortaksa aynı haber sayılır."""
    seen, kept, out = set(), [], []
    for it in items:
        key = re.sub(r"[^a-z0-9çğıöşü]+", "", it["t"].lower())[:55]
        if not key or key in seen:
            continue
        w = _words(it["t"])
        if w and any(len(w & k) / max(1, min(len(w), len(k))) >= .6 for k in kept):
            continue
        seen.add(key)
        kept.append(w)
        out.append(it)
    return out


def collect(out_path=None, today=None):
    target = Path(out_path) if out_path else OUT
    today = today or dt.datetime.now(dt.timezone.utc).date().isoformat()
    items = []
    sources = [
        ("lider", lambda: gnews(f"({LEADERS}) (jobs OR \"entry-level\" OR junior OR graduates OR career) when:90d", "en-US", "US", "US:en", "lider", 10)),
        ("dunya", lambda: gnews('("entry-level" OR "junior developers" OR "computer science graduates") AI jobs when:14d', "en-US", "US", "US:en", "dunya", 10)),
        ("tr", lambda: gnews('yapay zeka (yazılım OR mühendis OR istihdam OR "yeni mezun") when:21d', "tr", "TR", "TR:tr", "tr", 10)),
        ("hn", lambda: hackernews(8)),
    ]
    for name, fn in sources:
        try:
            got = fn()
            items.extend(got)
            print(f"gundem {name:6s} {len(got)}")
        except Exception as e:
            print(f"gundem {name:6s} HATA: {e}")
    items = dedup(items)
    items.sort(key=lambda x: x["d"], reverse=True)
    # Her kategoriden dengeli kalması için üst sınır uygula.
    buckets, final = {"lider": 0, "tr": 0, "dunya": 0, "hn": 0}, []
    for it in items:
        c = it["cat"]
        if buckets.get(c, 0) >= 8:
            continue
        buckets[c] = buckets.get(c, 0) + 1
        final.append(it)
    if not final:
        print(f"Gündem: hiç kayıt gelmedi; eski {target.name} korunuyor.")
        return []
    payload = {"updated": today, "items": final}
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f".{target.name}.tmp")
    tmp.write_text("window.SKADI_GUNDEM=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8", newline="")
    os.replace(tmp, target)
    print(f"Gündem: {len(final)} kayıt -> {target.name}")
    return final


if __name__ == "__main__":
    collect()
