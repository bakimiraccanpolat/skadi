"""İlan metninden kural tabanlı ek olgular: çalışma biçimi, seviye, deneyim yılı, derece, ücret, ülke.

Hepsi ilanda açıkça yazanı okur, tahmin etmez. Yazmıyorsa alan boş kalır ("belirtilmemiş").
İlan metni saklanmaz; yalnızca bu olgular saklanır.
"""
import re

REMOTE = re.compile(r"\bremote\b|\buzaktan\b|\bwork from home\b|\bwfh\b", re.I)
HYBRID = re.compile(r"\bhybrid\b|\bhibrit\b", re.I)
REMOTE_TEXT = re.compile(r"\b(?:fully|100%) remote\b|\bremote[- ]first\b|\bthis (?:role|position) is remote\b|\btamamen uzaktan\b", re.I)

INTERN = re.compile(r"\bintern(?:ship)?\b|\bstaj(?:yer)?\b|\bco-?op\b|\bapprentice", re.I)
ENTRY = re.compile(r"\bnew grad|\bgraduate\b|\bjunior\b|\bentry[- ]level\b|\bearly career\b|\bassociate\b|\byeni mezun\b|\bjr\.?\b", re.I)
SENIOR = re.compile(r"\bsenior\b|\bsr\.?\b|\bstaff\b|\bprincipal\b|\blead\b|\bhead of\b|\bmanager\b|\bdirector\b|\barchitect\b|\bkıdemli\b|\bdistinguished\b|\bvp\b", re.I)

# "3+ years of experience", "at least 5 years", "2-4 years", "en az 3 yıl deneyim"
YEARS = re.compile(
    r"(?:at least|minimum(?: of)?|en az)?\s*(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*)?\+?\s*(?:years?|yrs?|yıl)"
    r"(?:\s+of)?[^.;]{0,40}?(?:experience|exp\b|deneyim|tecrübe)", re.I)

PHD = re.compile(r"\bph\.?\s?d\b|\bdoctora(?:te|l)\b|\bdoktora\b", re.I)
MASTER = re.compile(r"\bmaster'?s\b|\bm\.?sc?\.?\b(?=\s|,)|\bms degree\b|\byüksek lisans\b", re.I)
BACHELOR = re.compile(r"\bbachelor'?s\b|\bb\.?sc?\.?\b(?=\s|,)|\bbs degree\b|\bundergraduate degree\b|\blisans (?:derecesi|mezunu)\b|\büniversitelerin\b.*\bmezun", re.I)
EQUIV = re.compile(r"or equivalent (?:practical |work |professional )?experience|or equivalent\b|veya dengi", re.I)

_NUM = r"(\d{2,3}(?:[,.]\d{3})+|\d{2,3}(?:\.\d)?\s?[kK])"
SALARY = re.compile(r"([$€£])\s?" + _NUM + r"(?:\s?(?:USD|EUR|GBP))?\s*(?:-|–|—|to)\s*[$€£]?\s?" + _NUM, re.I)
CUR = {"$": "USD", "€": "EUR", "£": "GBP"}
LOCAL_DOLLAR = {"CA": "CAD", "AU": "AUD", "SG": "SGD"}

COUNTRY = [
    ("TR", r"turkey|türkiye|turkiye|istanbul|i̇stanbul|ankara|izmir|i̇zmir"),
    ("GB", r"united kingdom|\buk\b|london|manchester|edinburgh|cambridge, uk|england"),
    ("DE", r"germany|deutschland|berlin|munich|münchen|hamburg|frankfurt"),
    ("NL", r"netherlands|amsterdam|rotterdam|utrecht"),
    ("IE", r"ireland|dublin"),
    ("FR", r"france|paris"),
    ("CA", r"canada|toronto|vancouver|montreal|ottawa"),
    ("IN", r"india|bangalore|bengaluru|hyderabad|pune|mumbai|delhi|chennai"),
    ("ES", r"spain|madrid|barcelona"),
    ("PL", r"poland|warsaw|kraków|krakow"),
    ("SG", r"singapore"),
    ("JP", r"japan|tokyo"),
    ("AU", r"australia|sydney|melbourne"),
    ("BR", r"brazil|são paulo|sao paulo"),
    # ABD en sonda: "London or Remote" gibi konumlar başka ülkeye düşsün diye. Eyalet kısaltması yalnızca ", CA" biçiminde.
    ("US", r"united states|\busa\b|\bu\.s\.|\bus\b|new york|san francisco|seattle|austin|boston|chicago|los angeles|denver|atlanta|"
           r"(?-i:, (?:CA|NY|WA|TX|MA|IL|CO|GA|NC|VA|OR|PA|NJ|FL|AZ|UT|MN|MI|OH|MD|DC)\b)"),
]
COUNTRY = [(c, re.compile(r, re.I)) for c, r in COUNTRY]


def _money(s):
    s = s.replace(" ", "")
    if s[-1] in "kK":
        return int(float(s[:-1]) * 1000)
    return int(re.sub(r"[,.]", "", s))


def work_mode(title, location, text):
    if REMOTE.search(location) or REMOTE.search(title):
        return "uzaktan"
    if HYBRID.search(location) or HYBRID.search(title) or HYBRID.search(text[:4000]):
        return "hibrit"
    if REMOTE_TEXT.search(text):
        return "uzaktan"
    return ""


def level(title):
    if INTERN.search(title):
        return "staj"
    if SENIOR.search(title):
        return "kıdemli"
    if ENTRY.search(title):
        return "giriş"
    return "belirtilmemiş"


def years(text):
    vals = [int(m.group(1)) for m in YEARS.finditer(text)]
    vals = [v for v in vals if 0 < v <= 15]
    return min(vals) if vals else None


def degree(text):
    # Anılan en düşük derece: "BS or MS" ilanında kapı lisansla açılır.
    if BACHELOR.search(text):
        top = "lisans"
    elif MASTER.search(text):
        top = "yüksek lisans"
    elif PHD.search(text):
        top = "doktora"
    else:
        return "", False
    return top, bool(EQUIV.search(text))


def salary(text):
    """Yıllık ücret aralığı. Saatlik ya da aylık görünenleri (yıllıkta mantıksız küçük) almaz."""
    for m in SALARY.finditer(text):
        lo, hi = _money(m.group(2)), _money(m.group(3))
        if lo > hi:
            lo, hi = hi, lo
        if 15000 <= lo <= 1_000_000 and hi <= 3 * lo + 1:
            return lo, hi, CUR[m.group(1)]
    return None


def country(location):
    for code, rx in COUNTRY:
        if rx.search(location):
            return code
    return ""


def enrich(title, location, text):
    deg, equiv = degree(text)
    sal = salary(text)
    where = country(location)
    # "$" ABD dışında o ülkenin dolarıdır (Kanada, Avustralya, Singapur).
    if sal and sal[2] == "USD" and where in LOCAL_DOLLAR:
        sal = (sal[0], sal[1], LOCAL_DOLLAR[where])
    return {
        "calisma": work_mode(title, location, text),
        "seviye": level(title),
        "deneyim_yil": years(text),
        "derece": deg,
        "dengi_kabul": equiv,
        "ucret_min": sal[0] if sal else None,
        "ucret_max": sal[1] if sal else None,
        "para": sal[2] if sal else "",
        "ulke": where,
    }
