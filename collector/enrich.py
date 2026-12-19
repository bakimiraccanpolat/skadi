"""İlan metninden kural tabanlı ek olgular: çalışma biçimi, seviye, deneyim yılı, derece, ücret, ülke.

Hepsi ilanda açıkça yazanı okur, tahmin etmez. Yazmıyorsa alan boş kalır ("belirtilmemiş").
İlan metni saklanmaz; yalnızca bu olgular saklanır.
"""
import re

REMOTE = re.compile(r"\bremote\b|\buzaktan\b|\bwork from home\b|\bwfh\b|\bwork from anywhere\b|\bdistributed team\b", re.I)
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
MASTER = re.compile(r"\bmaster'?s\b|\bm\.?sc?\.?\b(?=\s|,)|\bms degree\b|\byüksek lisans\b", re.I)
BACHELOR = re.compile(r"\bbachelor'?s\b|\bb\.?sc?\.?\b(?=\s|,)|\bbs degree\b|\bundergraduate degree\b|\blisans (?:derecesi|mezunu)\b|\büniversitelerin\b.*\bmezun", re.I)
EQUIV = re.compile(r"or equivalent (?:practical |work |professional )?experience|or equivalent\b|veya dengi", re.I)

_NUM = r"(\d{2,3}(?:[,.]\d{3})+|\d{2,3}(?:\.\d)?\s?[kK])"
SALARY = re.compile(r"([$€£])\s?" + _NUM + r"(?:\s?(?:USD|EUR|GBP))?\s*(?:-|–|—|to)\s*[$€£]?\s?" + _NUM, re.I)
CUR = {"$": "USD", "€": "EUR", "£": "GBP"}
LOCAL_DOLLAR = {"CA": "CAD", "AU": "AUD", "SG": "SGD"}

TR_RE = re.compile(
    r"turkey|türkiye|turkiye|istanbul|i̇stanbul|ankara|izmir|i̇zmir|bursa|antalya|"
    r"kocaeli|gebze|eskişehir|eskisehir|adana|mersin|konya|kayseri|gaziantep|"
    r"trabzon|sakarya|tekirdağ|tekirdag|muğla|mugla|denizli|odtü|odtu|teknokent",
    re.I,
)

COUNTRY = [
    ("TR", TR_RE.pattern),
    ("GB", r"united kingdom|\buk\b|london|manchester|edinburgh|cambridge, uk|bristol|oxford|birmingham, uk|glasgow|england|scotland|wales"),
    ("DE", r"germany|deutschland|berlin|munich|münchen|hamburg|frankfurt|cologne|köln|stuttgart|düsseldorf|dusseldorf|leipzig"),
    ("NL", r"netherlands|amsterdam|rotterdam|utrecht|eindhoven|the hague|den haag"),
    ("IE", r"ireland|dublin|cork|galway"),
    ("FR", r"france|paris|lyon|marseille|toulouse|nantes|bordeaux|lille|nice"),
    ("CA", r"canada|toronto|vancouver|montreal|montréal|ottawa|calgary|waterloo|edmonton|quebec"),
    ("IN", r"india|bangalore|bengaluru|hyderabad|pune|mumbai|delhi|gurgaon|gurugram|noida|chennai|kolkata"),
    ("ES", r"spain|españa|madrid|barcelona|valencia|seville|sevilla|malaga|málaga|bilbao"),
    ("PL", r"poland|polska|warsaw|warszawa|kraków|krakow|wrocław|wroclaw|gdańsk|gdansk|poznań|poznan"),
    ("SG", r"singapore"),
    ("JP", r"japan|tokyo|osaka|kyoto|yokohama|fukuoka"),
    ("AU", r"australia|sydney|melbourne|brisbane|perth|adelaide|canberra"),
    ("BR", r"brazil|brasil|são paulo|sao paulo|rio de janeiro|belo horizonte|curitiba|florianópolis"),
    ("SE", r"sweden|sverige|stockholm|gothenburg|göteborg|malmö|malmo"),
    ("CH", r"switzerland|schweiz|suisse|zurich|zürich|geneva|genève|basel|bern|lausanne|zug"),
    ("IL", r"israel|tel aviv|jerusalem|haifa|herzliya|ra'anana|petah tikva"),
    ("PT", r"portugal|lisbon|lisboa|porto|braga|coimbra"),
    ("IT", r"italy|italia|milan|milano|rome|roma|turin|torino|bologna|florence|firenze"),
    ("BE", r"belgium|belgië|belgique|brussels|bruxelles|antwerp|ghent|leuven"),
    ("AT", r"austria|österreich|vienna|wien|graz|linz|salzburg"),
    ("DK", r"denmark|danmark|copenhagen|københavn|aarhus|odense"),
    ("FI", r"finland|suomi|helsinki|espoo|tampere|turku|oulu"),
    ("NO", r"norway|norge|oslo|bergen|trondheim|stavanger"),
    ("CZ", r"czech|czechia|prague|praha|brno"),
    ("RO", r"romania|românia|bucharest|bucurești|cluj|timișoara|timisoara|iași|iasi"),
    ("UA", r"ukraine|kyiv|kiev|lviv|kharkiv|odesa|odessa"),
    ("BG", r"bulgaria|sofia|plovdiv|varna"),
    ("HU", r"hungary|budapest|debrecen|szeged"),
    ("GR", r"greece|athens|thessaloniki"),
    ("AE", r"united arab emirates|\buae\b|dubai|abu dhabi"),
    ("KR", r"south korea|korea|seoul|busan|pangyo"),
    ("TW", r"taiwan|taipei|hsinchu|taichung"),
    ("HK", r"hong kong"),
    ("MX", r"mexico|méxico|mexico city|cdmx|guadalajara|monterrey"),
    ("AR", r"argentina|buenos aires|córdoba, ar|rosario"),
    ("CO", r"colombia|bogotá|bogota|medellín|medellin|cali"),
    ("CL", r"chile|santiago"),
    ("NZ", r"new zealand|auckland|wellington|christchurch"),
    ("ZA", r"south africa|cape town|johannesburg|pretoria"),
    ("EE", r"estonia|tallinn|tartu"),
    ("LT", r"lithuania|vilnius|kaunas"),
    ("LV", r"latvia|riga"),
    ("HR", r"croatia|zagreb|split"),
    ("RS", r"serbia|belgrade|beograd|novi sad"),
    ("CY", r"cyprus|limassol|nicosia|larnaca"),
    ("LU", r"luxembourg"),
    ("CN", r"china|beijing|shanghai|shenzhen|hangzhou|guangzhou"),
    ("MY", r"malaysia|kuala lumpur|penang"),
    ("ID", r"indonesia|jakarta|bandung|bali"),
    ("VN", r"vietnam|ho chi minh|hanoi|da nang"),
    ("PH", r"philippines|manila|cebu|makati"),
    ("TH", r"thailand|bangkok|chiang mai"),
    # ABD en sonda: "London or Remote" gibi konumlar başka ülkeye düşsün diye. Eyalet kısaltması yalnızca ", CA" biçiminde.
    ("US", r"united states|\busa\b|\bu\.s\.|\bus\b|new york|san francisco|seattle|austin|boston|chicago|los angeles|denver|atlanta|"
           r"miami|dallas|houston|san diego|san jose|palo alto|mountain view|menlo park|washington,?\s*d\.?c\.?|philadelphia|phoenix|portland|"
           r"salt lake|minneapolis|raleigh|durham|detroit|pittsburgh|bellevue|cambridge, ma|boulder|redwood city|sunnyvale|santa clara|"
           r"(?-i:, (?:CA|NY|WA|TX|MA|IL|CO|GA|NC|VA|OR|PA|NJ|FL|AZ|UT|MN|MI|OH|MD|DC|CT|TN|WI|MO|IN|NV|SC|AL|KY|LA|OK|IA|KS|NE|NM|ID|HI|ME|NH|RI|VT|DE|MT|WY|ND|SD|AK|WV|AR|MS)\b)"),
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
