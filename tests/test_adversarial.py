"""Adversarial regresyon testleri (yalnız stdlib, ağ yok)."""
import sys, tempfile, unittest, json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "collector"))
import arsiv, enrich, skills


class TestFieldAdversarial(unittest.TestCase):
    def test_hardware_test_and_silicon_titles_are_dropped(self):
        for t in ["Hardware Test Engineer", "RF Test Engineer II", "Staff Manufacturing Test Engineer",
                  "Design Verification Engineer", "ASIC Design Engineer", "Supplier Quality Engineer",
                  "Combo Welder, Mobile Construction", "Product Marketer, AI", "Developer Advocate",
                  "Servis Teknisyeni (Mobile Hydraulic)", "Fluids Engineer (Starship)"]:
            self.assertIsNone(skills.field_of(t), t)

    def test_turkish_and_plural_titles(self):
        cases = {"Makine Öğrenmesi Mühendisi": "ai", "Gömülü Yazılım Mühendisi": "gomulu",
                 "Yazılım Test Mühendisi": "qa", "Test Uzmanı": "qa", "Bilgi Güvenliği Uzmanı": "guvenlik",
                 "Software Engineer, Games": "oyun", "Artificial Intelligence Engineer": "ai",
                 "Senior Backend Software Engineer - Infrastructure": "backend",
                 "Frontend Platform Engineer": "frontend"}
        for t, f in cases.items():
            self.assertEqual(skills.field_of(t), f, t)


class TestSeniorityAdversarial(unittest.TestCase):
    def test_member_of_technical_staff_is_not_senior(self):
        self.assertFalse(skills.is_senior("Member of Technical Staff, AI Products (Early Career - Industry)"))
        self.assertTrue(skills.is_junior("Member of Technical Staff, AI Products (Early Career - Industry)"))

    def test_lead_word_and_recruiting(self):
        self.assertFalse(skills.is_senior("Software Engineer, Lead Scoring"))
        self.assertFalse(skills.is_junior("University Recruiting Coordinator"))
        self.assertFalse(skills.is_junior("Software Engineer (Graduate degree required)"))

    def test_junior_and_level_agree(self):
        for t in ["Associate Software Engineer", "Software Engineer Apprenticeship", "Co-op Software Engineer"]:
            self.assertEqual(skills.is_junior(t), enrich.level(t) in ("staj", "giriş"), t)


class TestSkillsAdversarial(unittest.TestCase):
    def test_false_positives(self):
        for s, bad in [("Rust belt manufacturing", "Rust"), ("Taylor Swift fan club", "Swift"),
                       ("Spring internship program", "Spring"), ("REST of the team", "REST API"),
                       ("Unity in diversity", "Unity"), ("Cursor-based pagination", "Yapay zekâ araçları"),
                       ("networking events and happy hours", "Ağ bilgisi"), ("experimentation culture", "A/B testi")]:
            self.assertNotIn(bad, skills.extract(s), s)

    def test_false_negatives(self):
        for s, want in [("Experience with Go and Python.", "Go"), ("apache spark, scala", "Spark"),
                        ("ReactJS, Vue.js", "React"), ("aws lambda", "AWS"), ("next js", "Next.js"),
                        ("derin öğrenme", "Derin öğrenme"), ("OAuth2, OIDC, SAML", "Kimlik yönetimi")]:
            self.assertIn(want, skills.extract(s), s)


class TestEnrichAdversarial(unittest.TestCase):
    def test_salary_formats(self):
        self.assertEqual(enrich.salary("$120,000.00 - $160,000.00"), (120000, 160000, "USD"))
        self.assertEqual(enrich.salary("USD 120,000 - 160,000"), (120000, 160000, "USD"))
        self.assertIsNone(enrich.salary("$16,000 - $20,000 monthly"))
        self.assertIsNone(enrich.salary("$45 - $65 per hour"))

    def test_country_us_state_beats_city_name(self):
        self.assertEqual(enrich.country("Paris, TX"), "US")
        self.assertEqual(enrich.country("Valencia, CA"), "US")
        self.assertEqual(enrich.country("London, Ontario"), "CA")
        self.assertEqual(enrich.country("New South Wales"), "AU")
        self.assertEqual(enrich.country("San Francisco, CA; London, UK"), "US")  # ilk konum kazanır

    def test_degree_and_work_mode(self):
        self.assertEqual(enrich.degree("MS Office proficiency, Excel")[0], "")
        self.assertEqual(enrich.degree("Master of Science in CS")[0], "yüksek lisans")
        self.assertEqual(enrich.work_mode("Remote Sensing Engineer", "Boulder, CO", ""), "")
        self.assertEqual(enrich.years("1+ year with Go and 5+ years of software engineering experience"), 5)


class TestArchiveAdversarial(unittest.TestCase):
    def _p(self, url, company, skills_=("Python", "SQL", "Git")):
        return {"source": "greenhouse", "company": company, "title": "SWE", "location": "Remote", "date": "2026-12-18",
                "url": url, "region": "dunya", "field": "web", "junior": False, "senior": False, "skills": list(skills_),
                "calisma": "", "seviye": "belirtilmemiş", "deneyim_yil": None, "derece": "", "dengi_kabul": False,
                "ucret_min": None, "ucret_max": None, "para": "", "ulke": ""}

    def test_failed_company_two_days_does_not_vanish_silently(self):
        with tempfile.TemporaryDirectory() as td:
            d = Path(td)
            arsiv.write([self._p("u/1", "a"), self._p("u/2", "b")], d, today="2026-12-17")
            arsiv.write([self._p("u/1", "a")], d, today="2026-12-18", failed_companies={"b"})
            arsiv.write([self._p("u/1", "a")], d, today="2026-12-19")  # b döndü ama ilanı yok: kapandı sayılmalı
            oz = json.loads((d / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
            self.assertEqual(oz["closed"], 1)

    def test_boilerplate_strips_shared_sentence_not_core_skills(self):
        # Tek odaklı ML şirketi: her ilanda aynı tanıtım cümlesi (LLM geçiyor) ve her ilanda Python şartı.
        # Eski kural "her ilanda geçen beceriyi sil" Python'u da siliyordu. Yeni kural yalnızca ortak cümleyi siler.
        import run
        stacks = ["PyTorch, Kubernetes", "PyTorch, SQL", "TensorFlow, Docker", "PyTorch, Spark", "JAX, Kubernetes"]
        jobs = [{"title": f"Machine Learning Engineer {i}", "location": {"name": "Remote"},
                 "first_published": "2026-12-01", "absolute_url": f"https://x/{i}",
                 "content": "Acme is building the most helpful LLM products for enterprises around the world. "
                            f"For this role number {i} you will need strong Python together with {stacks[i % 5]} experience."}
                for i in range(10)]
        orig = run.get
        run.get = lambda url, retries=2: {"jobs": jobs}
        try:
            out, _ = run.collect("greenhouse", ["acme-ml"], today="2026-12-19")
        finally:
            run.get = orig
        self.assertEqual(len(out), 10)
        for p in out:
            self.assertIn("Python", p["skills"])
            self.assertNotIn("LLM", p["skills"])  # yalnızca tanıtım cümlesinde geçiyordu
        self.assertIn("PyTorch", out[0]["skills"])

    # Not: Aynı başlıkla farklı konumlarda açılan ilanlar (çok konumlu ilan) bilinçli olarak ayrı sayılır;
    # her biri ayrı bir başvuru bağlantısıdır. Bu, README "Sınırlar" bölümünde belirtilmiştir.


if __name__ == "__main__":
    unittest.main()
