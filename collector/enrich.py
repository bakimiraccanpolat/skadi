"""İlan metninden kural tabanlı ek olgular: çalışma biçimi, seviye, deneyim yılı, derece, ücret, ülke.

Hepsi ilanda açıkça yazanı okur, tahmin etmez. Yazmıyorsa alan boş kalır ("belirtilmemiş").
İlan metni saklanmaz; yalnızca bu olgular saklanır.
"""
import re

REMOTE = re.compile(r"\bremote\b(?!\s+sensing)|\buzaktan\b|\bwork from home\b|\bwfh\b|\bwork from anywhere\b|\bdistributed team\b", re.I)
HYBRID = re.compile(r"\bhybrid\b|\bhibrit\b|\bdays? (?:a|per) week in (?:the )?office\b", re.I)
REMOTE_TEXT = re.compile(r"\b(?:fully|100%) remote\b|\bremote[- ]first\b|\bremote[- ]friendly\b|\bthis (?:role|position) is remote\b|\btamamen uzaktan\b", re.I)

INTERN = re.compile(r"\bintern(?:ship)?\b|\bstaj(?:yer)?\b|\bco-?op\b|\bapprentice", re.I)
ENTRY = re.compile(r"\bnew grad|\bgraduate\b|\bjunior\b|\bentry[- ]level\b|\bearly career\b|\bassociate\b|\byeni mezun\b|\bjr\.?\b", re.I)
SENIOR = re.compile(r"\bsenior\b|\bsr\.?\b|\bstaff\b|\bprincipal\b|\blead\b|\bhead of\b|\bmanager\b|\bdirector\b|\barchitect\b|\bkıdemli\b|\bdistinguished\b|\bvp\b", re.I)

# "3+ years of experience", "at least 5 years", "2-4 years", "en az 3 yıl deneyim"
YEARS = re.compile(
    r"(?:at least|minimum(?: of)?|en az)?\s*(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*)?\+?\s*(?:years?|yrs?|yıl)"
    r"(?:\s+of)?[^.;]{0,40}?(?:experience|exp\b|deneyim|tecrübe)", re.I)

PHD = re.compile(r"\bph\.?\s?d\b|\bdoctora(?:te|l)\b|\bdoktora\b", re.I)
MASTER = re.compile(r"\bmaster'?s\b|\bmaster of (?:science|engineering|arts)\b|\bm\.?sc?\.?\b(?=\s|,)(?!\s*(?:office|excel|word|teams|project|azure|sql|365))|\bms degree\b|\byüksek lisans\b", re.I)
BACHELOR = re.compile(r"\bbachelor'?s\b|\bbachelor of (?:science|engineering|arts)\b|\bb\.?sc?\.?\b(?=\s|,)|\bbs degree\b|\bundergraduate degree\b|\blisans (?:derecesi|mezunu)\b|\büniversitelerin\b.*\bmezun", re.I)
EQUIV = re.compile(r"or equivalent (?:practical |work |professional )?experience|or equivalent\b|veya dengi", re.I)

_NUM = r"(\d{2,3}(?:[,.]\d{3})+(?:\.\d{2})?|\d{2,3}(?:\.\d)?\s?[kK])"  # "$120,000.00" Greenhouse biçimi
_PERIOD = re.compile(r"^.{0,25}?(?:/\s?(?:hr|hour|month|mo)\b|per (?:hour|month)|hourly|monthly|aylık|saatlik)", re.I)
SALARY = re.compile(r"([$€£])\s?" + _NUM + r"(?:\s?(?:USD|EUR|GBP))?\s*(?:-|–|—|to)\s*[$€£]?\s?" + _NUM, re.I)
CUR = {"$": "USD", "€": "EUR", "£": "GBP", "USD": "USD", "EUR": "EUR", "GBP": "GBP"}
# "USD 120,000 - 160,000" ve "120,000 – 160,000 USD" biçimleri
SALARY_ISO = re.compile(r"\b(USD|EUR|GBP)\s?" + _NUM + r"\s*(?:-|–|—|to)\s*" + _NUM + r"|" + _NUM + r"\s*(?:-|–|—|to)\s*" + _NUM + r"\s?(USD|EUR|GBP)\b")
LOCAL_DOLLAR = {"CA": "CAD", "AU": "AUD", "SG": "SGD"}

TR_RE = re.compile(
    r"\b(?:turkey|türkiye|turkiye|istanbul|i̇stanbul|ankara|izmir|i̇zmir|bursa|antalya|"
    r"kocaeli|gebze|eskişehir|eskisehir|adana|mersin|konya|kayseri|gaziantep|"
    r"trabzon|sakarya|tekirdağ|tekirdag|muğla|mugla|denizli|odtü|odtu|teknokent)\b",
    re.I,
)

COUNTRY = [
    ("TR", TR_RE.pattern),
    ("GB", r"\b(?:united kingdom|uk|london|manchester|edinburgh|cambridge, uk|bristol|oxford|birmingham, uk|glasgow|england|scotland|wales)\b"),
    ("DE", r"\b(?:germany|deutschland|berlin|munich|münchen|hamburg|frankfurt|cologne|köln|stuttgart|düsseldorf|dusseldorf|leipzig)\b"),
    ("NL", r"\b(?:netherlands|amsterdam|rotterdam|utrecht|eindhoven|the hague|den haag)\b"),
    ("IE", r"\b(?:ireland|dublin|cork|galway)\b"),
    ("FR", r"\b(?:france|paris|lyon|marseille|toulouse|nantes|bordeaux|lille|nice)\b"),
    ("CA", r"\b(?:canada|toronto|vancouver|montreal|montréal|ottawa|calgary|waterloo|edmonton|quebec)\b"),
    ("IN", r"\b(?:india|bangalore|bengaluru|hyderabad|pune|mumbai|delhi|gurgaon|gurugram|noida|chennai|kolkata)\b"),
    ("ES", r"\b(?:spain|españa|madrid|barcelona|valencia|seville|sevilla|malaga|málaga|bilbao)\b"),
    ("PL", r"\b(?:poland|polska|warsaw|warszawa|kraków|krakow|wrocław|wroclaw|gdańsk|gdansk|poznań|poznan)\b"),
    ("SG", r"\bsingapore\b"),
    ("JP", r"\b(?:japan|tokyo|osaka|kyoto|yokohama|fukuoka)\b"),
    ("AU", r"\b(?:australia|sydney|melbourne|brisbane|perth|adelaide|canberra)\b"),
    ("BR", r"\b(?:brazil|brasil|são paulo|sao paulo|rio de janeiro|belo horizonte|curitiba|florianópolis)\b"),
    ("SE", r"\b(?:sweden|sverige|stockholm|gothenburg|göteborg|malmö|malmo)\b"),
    ("CH", r"\b(?:switzerland|schweiz|suisse|zurich|zürich|geneva|genève|basel|bern|lausanne|zug)\b"),
    ("IL", r"\b(?:israel|tel aviv|jerusalem|haifa|herzliya|ra'anana|petah tikva)\b"),
    ("PT", r"\b(?:portugal|lisbon|lisboa|porto|braga|coimbra)\b"),
    ("IT", r"\b(?:italy|italia|milan|milano|rome|roma|turin|torino|bologna|florence|firenze)\b"),
    ("BE", r"\b(?:belgium|belgië|belgique|brussels|bruxelles|antwerp|ghent|leuven)\b"),
    ("AT", r"\b(?:austria|österreich|vienna|wien|graz|linz|salzburg)\b"),
    ("DK", r"\b(?:denmark|danmark|copenhagen|københavn|aarhus|odense)\b"),
    ("FI", r"\b(?:finland|suomi|helsinki|espoo|tampere|turku|oulu)\b"),
    ("NO", r"\b(?:norway|norge|oslo|bergen|trondheim|stavanger)\b"),
    ("CZ", r"\b(?:czech|czechia|prague|praha|brno)\b"),
    ("RO", r"\b(?:romania|românia|bucharest|bucurești|cluj|timișoara|timisoara|iași|iasi)\b"),
    ("UA", r"\b(?:ukraine|kyiv|kiev|lviv|kharkiv|odesa|odessa)\b"),
    ("BG", r"\b(?:bulgaria|sofia|plovdiv|varna)\b"),
    ("HU", r"\b(?:hungary|budapest|debrecen|szeged)\b"),
    ("GR", r"\b(?:greece|athens|thessaloniki)\b"),
    ("AE", r"\b(?:united arab emirates|uae|dubai|abu dhabi)\b"),
    ("KR", r"\b(?:south korea|korea|seoul|busan|pangyo)\b"),
    ("TW", r"\b(?:taiwan|taipei|hsinchu|taichung)\b"),
    ("HK", r"\bhong kong\b"),
    ("MX", r"\b(?:mexico|méxico|mexico city|cdmx|guadalajara|monterrey)\b"),
    ("AR", r"\b(?:argentina|buenos aires|córdoba, ar|rosario)\b"),
    ("CO", r"\b(?:colombia|bogotá|bogota|medellín|medellin|cali)\b"),
    ("CL", r"\b(?:chile|santiago)\b"),
    ("NZ", r"\b(?:new zealand|auckland|wellington|christchurch)\b"),
    ("ZA", r"\b(?:south africa|cape town|johannesburg|pretoria)\b"),
    ("EE", r"\b(?:estonia|tallinn|tartu)\b"),
    ("LT", r"\b(?:lithuania|vilnius|kaunas)\b"),
    ("LV", r"\b(?:latvia|riga)\b"),
    ("HR", r"\b(?:croatia|zagreb|split)\b"),
    ("RS", r"\b(?:serbia|belgrade|beograd|novi sad)\b"),
    ("CY", r"\b(?:cyprus|limassol|nicosia|larnaca)\b"),
    ("LU", r"\bluxembourg\b"),
    ("CN", r"\b(?:china|beijing|shanghai|shenzhen|hangzhou|guangzhou)\b"),
    ("MY", r"\b(?:malaysia|kuala lumpur|penang)\b"),
    ("ID", r"\b(?:indonesia|jakarta|bandung|bali)\b"),
    ("VN", r"\b(?:vietnam|ho chi minh|hanoi|da nang)\b"),
    ("PH", r"\b(?:philippines|manila|cebu|makati)\b"),
    ("TH", r"\b(?:thailand|bangkok|chiang mai)\b"),
    # ABD en sonda: "London or Remote" gibi konumlar başka ülkeye düşsün diye. Eyalet kısaltması yalnızca ", CA" biçiminde.
    ("US", r"\b(?:united states|usa|u\.s\.|us|california|new york|san francisco|seattle|austin|boston|chicago|los angeles|denver|atlanta|"
           r"miami|dallas|houston|san diego|san jose|palo alto|mountain view|menlo park|washington,?\s*d\.?c\.?|philadelphia|phoenix|portland|"
           r"salt lake|minneapolis|raleigh|durham|detroit|pittsburgh|bellevue|cambridge, ma|boulder|redwood city|sunnyvale|santa clara|san mateo)\b|"
           r"(?-i:, (?:CA|NY|WA|TX|MA|IL|CO|GA|NC|VA|OR|PA|NJ|FL|AZ|UT|MN|MI|OH|MD|DC|CT|TN|WI|MO|IN|NV|SC|AL|KY|LA|OK|IA|KS|NE|NM|ID|HI|ME|NH|RI|VT|DE|MT|WY|ND|SD|AK|WV|AR|MS)\b)"),
]
COUNTRY = [(c, re.compile(r, re.I)) for c, r in COUNTRY]


def _money(s):
    s = s.replace(" ", "")
    if s[-1] in "kK":
        return int(float(s[:-1]) * 1000)
    s = re.sub(r"\.\d{2}$", "", s) if re.search(r"[,.]\d{3}\.\d{2}$", s) else s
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
        if _PERIOD.search(text[m.end():m.end() + 40]):
            continue  # aylık/saatlik aralık yıllık sanılmasın
        lo, hi = _money(m.group(2)), _money(m.group(3))
        if lo > hi:
            lo, hi = hi, lo
        if 15000 <= lo <= 1_000_000 and hi <= 3 * lo + 1:
            return lo, hi, CUR[m.group(1)]
    for m in SALARY_ISO.finditer(text):
        if _PERIOD.search(text[m.end():m.end() + 40]):
            continue
        cur, a, b = (m.group(1), m.group(2), m.group(3)) if m.group(1) else (m.group(6), m.group(4), m.group(5))
        lo, hi = sorted((_money(a), _money(b)))
        if 15000 <= lo <= 1_000_000 and hi <= 3 * lo + 1:
            return lo, hi, CUR[cur]
    return None


# IN (Hindistan) ve DE (Almanya) ülke koduyla çakıştığı için listede yok: "Bengaluru, IN", "Berlin, DE".
_US_STATE = re.compile(r",\s*(?:AL|AK|AZ|AR|CA|CO|CT|FL|GA|HI|ID|IL|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\b(?!\s*,\s*(?!US|USA|United States)\w)")
_PRE = [("CA", re.compile(r"\b(?:ontario|british columbia|alberta|nova scotia|manitoba)\b", re.I)),
        ("AU", re.compile(r"\b(?:new south wales|victoria, australia|queensland)\b", re.I)),
        ("GE", re.compile(r"\btbilisi\b", re.I))]


def country(location):
    # Çok konumlu ilanda ilk konum belirleyicidir ("San Francisco, CA; London, UK" -> US).
    first = re.split(r"\s*[;|]\s*|\s+/\s+", location or "")[0]
    for loc in ([first, location] if first != location else [location]):
        if _US_STATE.search(loc):  # "Paris, TX", "Valencia, CA": ABD eyalet kodu şehir adından önce gelir
            return "US"
        for code, rx in _PRE:      # "London, Ontario", "New South Wales"
            if rx.search(loc):
                return code
        for code, rx in COUNTRY:
            if rx.search(loc):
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
