"""Kapalı beceri listesi ve başlığa göre alan sınıflandırması (kural tabanlı)."""
import re

# beceri adı -> (grup, regex). Regex'ler büyük/küçük harfe duyarsızdır;
# "(?-i:...)" içindekiler duyarlıdır (Go, REST gibi günlük kelimeyle karışanlar).
SKILLS = {
    "Python": ("Diller", r"\bpython\b"),
    "Java": ("Diller", r"\bjava\b(?!\s*script)"),
    "JavaScript": ("Diller", r"\bjavascript\b|(?-i:\bJS\b)|\bes6\b"),
    "TypeScript": ("Diller", r"\btypescript\b"),
    "C++": ("Diller", r"\bc\+\+"),
    "C#": ("Diller", r"\bc#"),
    "Go": ("Diller", r"\bgolang\b|(?-i:(?:(?<=[,/(])|(?<=[,/(] )|(?<=\bin )|(?<=\bor )|(?<=\band ))Go\b(?![- ]to))"),
    "Rust": ("Diller", r"(?-i:\bRust\b)"),
    "Kotlin": ("Diller", r"\bkotlin\b"),
    "Swift": ("Diller", r"(?-i:\bSwift(?:UI)?\b)"),
    "PHP": ("Diller", r"\bphp\b|\blaravel\b"),
    "Ruby": ("Diller", r"\bruby\b"),
    "Scala": ("Diller", r"(?-i:\bScala\b)"),
    "SQL": ("Veri", r"\bsql\b|\bpostgres(?:ql)?\b|\bmysql\b"),
    "NoSQL": ("Veri", r"\bnosql\b|\bmongodb\b|\bcassandra\b|\bdynamodb\b"),
    "Redis": ("Veri", r"\bredis\b"),
    "Kafka": ("Veri", r"\bkafka\b"),
    "Spark": ("Veri", r"(?-i:\bSpark\b)|\bpyspark\b"),
    "Airflow": ("Veri", r"\bairflow\b"),
    "dbt": ("Veri", r"(?-i:\bdbt\b)"),
    "Veri ambarı": ("Veri", r"\bsnowflake\b|\bbigquery\b|\bredshift\b|\bdata warehous"),
    "BI araçları": ("Veri", r"\btableau\b|\bpower ?bi\b|\blooker\b"),
    "İstatistik": ("Veri", r"\bstatistic(?:s|al)\b|\bistatisti"),
    "A/B testi": ("Veri", r"\ba/b test|\bab testing\b|\bexperimentation\b"),
    "Excel": ("Veri", r"(?-i:\bExcel\b(?! (?:in|at)\b))"),
    "Makine öğrenmesi": ("Yapay zekâ", r"\bmachine learning\b|(?-i:\bML\b)|\bmakine öğrenmesi\b"),
    "Derin öğrenme": ("Yapay zekâ", r"\bdeep learning\b|\bneural network"),
    "PyTorch": ("Yapay zekâ", r"\bpytorch\b"),
    "TensorFlow": ("Yapay zekâ", r"\btensorflow\b"),
    "LLM": ("Yapay zekâ", r"\bllms?\b|\blarge language model|\bgenerative ai\b|\bgenai\b"),
    "RAG": ("Yapay zekâ", r"(?-i:\bRAG\b)|\bretrieval[- ]augmented\b"),
    "NLP": ("Yapay zekâ", r"(?-i:\bNLP\b)|\bnatural language processing\b"),
    "Yapay zekâ araçları": ("Yapay zekâ", r"\bcopilot\b|(?-i:\bCursor\b)|\bclaude code\b|\bai[- ]assisted\b|\bai coding\b"),
    "React": ("Web ve mobil", r"(?-i:\bReact(?:\.?js)?\b)(?! native)"),
    "Vue": ("Web ve mobil", r"\bvue(?:\.?js)?\b"),
    "Angular": ("Web ve mobil", r"\bangular\b"),
    "Next.js": ("Web ve mobil", r"\bnext\.?js\b"),
    "Node.js": ("Web ve mobil", r"\bnode(?:\.?js)\b"),
    "HTML/CSS": ("Web ve mobil", r"\bhtml5?\b|\bcss3?\b"),
    "Spring": ("Web ve mobil", r"(?-i:\bSpring\b(?: Boot)?)(?! 20)"),
    ".NET": ("Web ve mobil", r"(?<!\w)\.net\b|\basp\.net\b"),
    "Django/FastAPI": ("Web ve mobil", r"\bdjango\b|\bfastapi\b|(?-i:\bFlask\b)"),
    "REST API": ("Web ve mobil", r"(?-i:\bREST(?:ful)?\b)|\brest api"),
    "GraphQL": ("Web ve mobil", r"\bgraphql\b"),
    "gRPC": ("Web ve mobil", r"\bgrpc\b"),
    "Android": ("Web ve mobil", r"\bandroid\b"),
    "iOS": ("Web ve mobil", r"(?-i:\biOS\b)"),
    "React Native": ("Web ve mobil", r"\breact native\b"),
    "Flutter": ("Web ve mobil", r"\bflutter\b"),
    "Unity": ("Web ve mobil", r"(?-i:\bUnity(?:3D)?\b)"),
    "Git": ("Altyapı", r"(?-i:\bGit\b)|\bgithub\b|(?-i:\bgit\b)"),
    "Docker": ("Altyapı", r"\bdocker\b"),
    "Kubernetes": ("Altyapı", r"\bkubernetes\b|\bk8s\b"),
    "AWS": ("Altyapı", r"(?-i:\bAWS\b)|\bamazon web services\b"),
    "GCP": ("Altyapı", r"(?-i:\bGCP\b)|\bgoogle cloud\b"),
    "Azure": ("Altyapı", r"\bazure\b"),
    "Terraform": ("Altyapı", r"\bterraform\b"),
    "CI/CD": ("Altyapı", r"\bci ?/ ?cd\b|\bcontinuous integration\b|\bjenkins\b"),
    "Linux": ("Altyapı", r"\blinux\b"),
    "İzleme araçları": ("Altyapı", r"\bprometheus\b|\bgrafana\b|\bobservability\b"),
    "Ağ bilgisi": ("Altyapı", r"\btcp/ip\b|\bnetworking\b|(?-i:\bDNS\b)"),
    "Mikroservis": ("Altyapı", r"\bmicro-?services?\b|\bmikro ?servis"),
    "Dağıtık sistemler": ("Altyapı", r"\bdistributed systems?\b"),
    "Test otomasyonu": ("Altyapı", r"\bselenium\b|\bcypress\b|\bplaywright\b|\btest automation\b|\bautomated test"),
    "Sızma testi": ("Güvenlik", r"\bpenetration test|\bpentest|\bred teaming\b"),
    "SIEM": ("Güvenlik", r"(?-i:\bSIEM\b)|\bsplunk\b"),
    "OWASP": ("Güvenlik", r"\bowasp\b"),
    "Tehdit modelleme": ("Güvenlik", r"\bthreat model"),
    "Olay müdahalesi": ("Güvenlik", r"\bincident response\b"),
    "Kimlik yönetimi": ("Güvenlik", r"(?-i:\bIAM\b)|\boauth\b|\bidentity and access\b"),
}
_COMPILED = {k: re.compile(v[1], re.I) for k, v in SKILLS.items()}

# Sıra önemli: ilk eşleşen alan kazanır.
_TITLE = [(f, re.compile(p, re.I)) for f, p in [
    (None, r"\b(sales|account|recruit\w*|marketing|counsel|legal|finance|accountant|customer success|partner\w*|career days|content producer|designer|artist|illustrator|animator|talent|payroll|buyer|solutions? (?:engineer|architect|consultant)|support engineer|adoption|electrical|mechanical|hardware|acoustics?|aerodynamics?|propulsion|propellant|manufacturing|avionics|structures|thermal|materials|chemical|civil|welding|machinist|technician|composites?|optical|photonics|solar|battery|antenna|rf|gnc|launch|tutor|process engineer|production engineer|supply chain|facilities|customer engineer|evangelist|advocate|manager|director|vice president|vp|head of|physical security|security guard|security officer|compliance officer|mlro|operations associate|process operator|environmental engineer|bdr|sdr|ad creative)\b"),
    ("guvenlik", r"\b(security|siber|cyber|penetration|soc analyst|threat|vulnerability|detection|appsec|infosec|cryptograph\w*)\b"),
    ("ai", r"\b(machine learning|ml|ai|deep learning|llm|nlp|research engineer|applied scientist|computer vision|generative)\b|\byapay zek"),
    ("veri", r"\b(data (?:engineer|scientist|analyst|science|architect)|analytics engineer|veri|bi engineer|business intelligence)\b|\bdata platform\b"),
    ("oyun", r"\b(game|gameplay|unity|unreal|graphics|rendering|shader|engine programmer|3d graphics)\b"),
    ("mobil", r"\b(android|ios|mobile|mobil|flutter|react native)\b"),
    ("gomulu", r"\b(embedded|firmware|robotics?|autonomy|autonomous|flight software|kernel|rtos|fpga|driver engineer|perception)\b"),
    ("qa", r"\b(qa|quality assurance|quality engineer|sdet|test engineer|test automation|verification engineer)\b"),
    ("devops", r"\b(devops|sre|site reliability|platform engineer|infrastructure|cloud engineer|systems? engineer|network engineer|release engineer)\b"),
    ("frontend", r"\b(front-?end|ui engineer|web developer|react|angular|vue)\b"),
    ("backend", r"\b(back-?end|api engineer|server engineer|distributed systems|microservices)\b"),
    ("web", r"\b(software|full-?stack|web|yazılım|developer|engineer(?:ing)?)\b"),
]]
_JUNIOR = re.compile(r"\b(intern(?:ship)?|junior|jr|new ?grad\w*|graduate|entry[- ]level|early career|apprentice|stajyer|yeni mezun|university)\b", re.I)


_SENIOR = re.compile(r"\b(senior|sr|staff|principal|lead|distinguished|architect|fellow|expert|kıdemli)\b", re.I)


def extract(text):
    return [k for k, rx in _COMPILED.items() if rx.search(text)]


# Başlıkta açıkça teknik bir rol varsa, "Performance Marketing" gibi bir ekip adı ilanı elemez.
_ROLE = re.compile(r"\b(software|backend|back-end|front-?end|full-?stack|developer|geliştirici|yazılım|data (?:engineer|analyst|scientist)"
                   r"|(?:ai|ml|machine learning|security|devops|platform|qa|test|embedded|firmware|robotics|game) engineer)\b", re.I)
_BOSS = re.compile(r"\b(manager|director|head of|vice president|vp|recruit\w*|sales|career days|support|adoption)\b", re.I)


def field_of(title):
    for field, rx in _TITLE:
        if field is None and _ROLE.search(title) and not _BOSS.search(title):
            continue
        if rx.search(title):
            return field
    return None


def is_junior(title):
    return bool(_JUNIOR.search(title))


def is_senior(title):
    return bool(_SENIOR.search(title))
