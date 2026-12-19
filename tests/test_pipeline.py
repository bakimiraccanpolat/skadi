"""Skadi veri hattı birim ve bütünlük testleri: python -m unittest discover -s tests -v"""
import csv
import gzip
import json
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "collector"))

import ai_engine
import arsiv
import degerlendir
import enrich
import gundem
import skills


def _posting(url, company="acme", region="dunya", field="web", ulke="US",
             sk=None, seviye="belirtilmemiş", calisma=""):
    return {
        "source": "greenhouse",
        "company": company,
        "title": "Software Engineer",
        "location": "Remote",
        "date": "2026-12-19",
        "url": url,
        "region": region,
        "field": field,
        "junior": False,
        "senior": seviye == "kıdemli",
        "skills": sk or ["Python", "SQL", "Git"],
        "calisma": calisma,
        "seviye": seviye,
        "deneyim_yil": 3,
        "derece": "lisans",
        "dengi_kabul": True,
        "ucret_min": 120000,
        "ucret_max": 160000,
        "para": "USD",
        "ulke": ulke,
    }


class TestEnrichAndSkills(unittest.TestCase):
    def test_country_coverage_and_tr_cities(self):
        self.assertEqual(enrich.country("Levent, İstanbul"), "TR")
        self.assertEqual(enrich.country("ODTÜ Teknokent, Ankara"), "TR")
        self.assertEqual(enrich.country("Bursa, Türkiye"), "TR")
        self.assertEqual(enrich.country("Stockholm, Sweden"), "SE")
        self.assertEqual(enrich.country("Zurich, Switzerland"), "CH")
        self.assertEqual(enrich.country("Bogotá, Colombia"), "CO")
        self.assertEqual(enrich.country("San Francisco, CA"), "US")
        # Regresyon: 'cali' California ile, 'roma' Romania ile çakışmamalı
        self.assertEqual(enrich.country("Mountain View, California (HQ)"), "US")
        self.assertEqual(enrich.country("San Mateo, California, United States"), "US")
        self.assertEqual(enrich.country("Romania"), "RO")
        self.assertEqual(enrich.country("Remote, Global"), "")

    def test_work_mode_contract(self):
        self.assertEqual(enrich.work_mode("Engineer", "Remote", ""), "uzaktan")
        self.assertEqual(enrich.work_mode("Engineer", "Istanbul", "3 days per week in office"), "hibrit")
        self.assertEqual(enrich.work_mode("Engineer", "Istanbul", "Great team"), "")

    def test_skills_and_fields_contract(self):
        self.assertEqual(skills.field_of("Backend Software Engineer"), "backend")
        self.assertEqual(skills.field_of("Frontend Engineer"), "frontend")
        self.assertEqual(skills.field_of("Full-Stack Software Engineer"), "web")
        self.assertEqual(skills.field_of("Machine Learning Engineer"), "ai")
        self.assertEqual(skills.field_of("Security Engineer"), "guvenlik")
        self.assertEqual(skills.field_of("QA Automation Engineer"), "qa")
        self.assertEqual(skills.field_of("Embedded Firmware Engineer"), "gomulu")
        self.assertEqual(skills.field_of("Unity Game Developer"), "oyun")
        self.assertIsNone(skills.field_of("Account Executive"))
        self.assertIsNone(skills.field_of("Engineering Manager"))
        # Regresyon: Air / MLRO / Physical Security / BDR yanlış alana düşmemeli
        self.assertIsNone(skills.field_of("Senior Operations Associate, Air Freight"))
        self.assertIsNone(skills.field_of("Compliance Officer and MLRO - Indonesia"))
        self.assertIsNone(skills.field_of("Senior Specialist, Physical Security"))
        self.assertIsNone(skills.field_of("AI Growth Specialist (BDR)"))
        found = skills.extract("We use Python, PostgreSQL, Docker and Kubernetes on AWS.")
        for expected in ("Python", "SQL", "Docker", "Kubernetes", "AWS"):
            self.assertIn(expected, found)


class TestArsivResilience(unittest.TestCase):
    def test_country_count_exceeds_top_12_and_excludes_unknown(self):
        codes = ["US", "GB", "DE", "NL", "IE", "FR", "CA", "IN", "ES", "PL", "SG", "JP", "AU", "BR", "TR", "SE", "CH", ""]
        found = [_posting(f"https://example.com/{i}", ulke=c) for i, c in enumerate(codes)]
        with tempfile.TemporaryDirectory() as td:
            data = Path(td)
            arsiv.write(found, data, today="2026-12-19")
            oz = json.loads((data / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
            self.assertEqual(oz["countryCount"], 17)
            self.assertEqual(len(oz["countries"]), 12)
            # Atomik yazma sonrası geçici dosya kalmamalı
            self.assertEqual(list(data.rglob("*.tmp")), [])

    def test_same_day_rerun_is_idempotent(self):
        found = [_posting("https://example.com/1"), _posting("https://example.com/2", region="tr", ulke="TR")]
        with tempfile.TemporaryDirectory() as td:
            data = Path(td)
            arsiv.write(found, data, today="2026-12-19")
            arsiv.write(found, data, today="2026-12-19")
            oz = json.loads((data / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
            self.assertEqual(oz["days"], ["2026-12-19"])
            self.assertEqual(len(oz["daily"]), 1)
            self.assertEqual(oz["daily"][0]["n"], 2)

    def test_second_day_closed_ignores_failed_companies(self):
        day1 = [
            _posting("https://example.com/a1", company="alpha"),
            _posting("https://example.com/b1", company="beta"),
            _posting("https://example.com/c1", company="gamma"),
        ]
        # 2. günde alpha açık, beta gerçekten kapandı, gamma'nın API'si çöktü, yeni ilan geldi
        day2 = [
            _posting("https://example.com/a1", company="alpha"),
            _posting("https://example.com/a2", company="alpha"),
        ]
        with tempfile.TemporaryDirectory() as td:
            data = Path(td)
            arsiv.write(day1, data, today="2026-12-19")
            arsiv.write(day2, data, today="2026-12-20", failed_companies={"gamma"})
            oz = json.loads((data / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
            self.assertEqual(oz["days"], ["2026-12-19", "2026-12-20"])
            self.assertEqual(oz["new"], 1)
            # Yalnız beta kapanan sayılmalı; gamma hata verdiği için hariç tutulmalı
            self.assertEqual(oz["closed"], 1)
            self.assertEqual(oz["failedCompanies"], ["gamma"])

    def test_wilson_ci_istatistik_and_manifest(self):
        lo, hi = arsiv.wilson95(50, 100)
        self.assertGreater(lo, 0.40)
        self.assertLess(hi, 0.60)
        found = [_posting(f"https://example.com/{i}", ulke="US" if i % 2 else "TR", region="dunya" if i % 2 else "tr")
                 for i in range(10)]
        with tempfile.TemporaryDirectory() as td:
            data = Path(td)
            arsiv.write(found, data, today="2026-12-19")
            manifest = arsiv.write_manifest(data, {"boardsTotal": 10})
            self.assertIn("istatistik.csv", manifest["files"])
            self.assertIn("ozet.js", manifest["files"])
            oz = json.loads((data / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
            self.assertIn("wilson95", oz)
            self.assertIn("missingness", oz)
            self.assertIn("sourceMix", oz)
            with open(data / "istatistik.csv", encoding="utf-8-sig", newline="") as f:
                rows = list(csv.DictReader(f))
            self.assertGreater(len(rows), 0)
            for r in rows[:5]:
                self.assertLessEqual(float(r["ci95_alt"]), float(r["oran"]))
                self.assertGreaterEqual(float(r["ci95_ust"]), float(r["oran"]))


class TestAcademicEvaluator(unittest.TestCase):
    def test_precision_recall_f1_and_kappa(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "val.csv"
            with open(p, "w", encoding="utf-8-sig", newline="") as f:
                w = csv.writer(f)
                w.writerow(["url", "baslik", "sistemin_alani", "sistemin_becerileri", "dogru_alan", "yanlis_beceriler", "eksik_beceriler"])
                w.writerow(["https://a/1", "BE", "web", "Python; SQL; Git; Go", "web", "Go", "Docker"])
                w.writerow(["https://a/2", "ML", "ai", "Python; PyTorch; SQL", "ai", "", ""])
            res = degerlendir.evaluate(p)
            self.assertEqual(res["labelled"], 2)
            self.assertEqual(res["field"]["accuracy"], 1.0)
            self.assertEqual(res["field"]["kappa"], 1.0)
            self.assertEqual(res["skills"]["tp"], 6)
            self.assertEqual(res["skills"]["fp"], 1)
            self.assertEqual(res["skills"]["fn"], 1)
            self.assertAlmostEqual(res["skills"]["micro_f1"], 6 / 7, places=3)


class TestGundemGuard(unittest.TestCase):
    def test_empty_fetch_preserves_existing_file(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "gundem.js"
            sentinel = 'window.SKADI_GUNDEM={"updated":"2026-12-18","items":[{"d":"2026-12-18","cat":"tr","t":"Eski","s":"X","u":"https://example.com"}]};\n'
            out.write_text(sentinel, encoding="utf-8")

            orig_gnews, orig_hn = gundem.gnews, gundem.hackernews
            try:
                gundem.gnews = lambda *a, **kw: (_ for _ in ()).throw(RuntimeError("network down"))
                gundem.hackernews = lambda *a, **kw: []
                res = gundem.collect(out)
            finally:
                gundem.gnews, gundem.hackernews = orig_gnews, orig_hn

            self.assertEqual(res, [])
            self.assertEqual(out.read_text("utf-8"), sentinel)


class TestAIEngine(unittest.TestCase):
    def test_ai_engine_generates_valid_graph_model_and_context(self):
        rows = [
            _posting(f"https://e/w{i}", company=f"c{i%6}", field="web", sk=["Python", "React", "TypeScript", "SQL"]) for i in range(18)
        ] + [
            _posting(f"https://e/a{i}", company=f"c{i%6}", field="ai", sk=["Python", "PyTorch", "LLM", "Makine öğrenmesi"]) for i in range(18)
        ] + [
            _posting(f"https://e/d{i}", company=f"c{i%6}", field="devops", sk=["Docker", "Kubernetes", "AWS", "Terraform"]) for i in range(18)
        ]
        with tempfile.TemporaryDirectory() as td:
            data = Path(td)
            payload = ai_engine.generate(rows, data_dir=data, day="2026-12-19")
            self.assertTrue((data / "ai_analiz.js").exists())
            self.assertTrue((data / "ai_analiz.json").exists())
            self.assertEqual(payload["modelMeta"]["cvMode"], "company-group-kfold")
            self.assertGreater(payload["modelMeta"]["accuracy"], 0.85)
            self.assertIsNotNone(payload["modelMeta"]["brier"])
            # Yinelenen beceriler olasılığı bozmamalı
            p1 = ai_engine.predict_nb(payload["nbModel"], ["PyTorch", "LLM", "Python"])
            p2 = ai_engine.predict_nb(payload["nbModel"], ["PyTorch", "PyTorch", "LLM", "Python"])
            self.assertEqual(p1, p2)
            self.assertEqual(max(p1, key=p1.get), "ai")
            self.assertAlmostEqual(sum(p1.values()), 1.0, places=2)
            ctx = ai_engine.build_prompt_context(["Python", "Python"], "ai", payload)
            self.assertEqual(ctx["userSkills"], ["Python"])
            self.assertEqual(ctx["targetField"], "ai")
            self.assertIn("guardrail", ctx)


class TestDataIntegrity(unittest.TestCase):
    def test_current_data_files_are_consistent(self):
        data = ROOT / "data"
        oz = json.loads((data / "ozet.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
        pd = json.loads((data / "postings.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
        gd = json.loads((data / "gundem.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))

        # Arşiv satır sayısı == ozet.n == bölge toplamı
        with gzip.open(data / "arsiv" / f"{oz['updated']}.csv.gz", "rt", encoding="utf-8") as f:
            arch_rows = list(csv.DictReader(f))
        self.assertEqual(len(arch_rows), oz["n"])
        self.assertEqual(sum(oz["regions"].values()), oz["n"])
        self.assertEqual(len({r["url"] for r in arch_rows}), len(arch_rows))

        # postings.csv == postings.js
        with open(data / "postings.csv", encoding="utf-8-sig", newline="") as f:
            csv_rows = list(csv.DictReader(f))
        items = pd["items"]
        self.assertEqual(len(csv_rows), len(items))
        self.assertEqual(len({p["url"] for p in items}), len(items))

        valid_fields = {"web", "backend", "frontend", "veri", "ai", "guvenlik", "devops", "mobil", "oyun", "qa", "gomulu"}
        world_counts = Counter()
        for p in items:
            self.assertIn(p["region"], {"tr", "dunya"})
            self.assertIn(p["field"], valid_fields)
            self.assertGreaterEqual(len(p["skills"]), 3)
            if p["region"] == "dunya":
                self.assertFalse(p["senior"])
                world_counts[p["company"]] += 1
        for comp, cnt in world_counts.items():
            self.assertLessEqual(cnt, pd["meta"]["cap"], f"{comp} exceeded cap")

        # Gündem kategorileri
        self.assertGreater(len(gd["items"]), 0)
        for it in gd["items"]:
            self.assertIn(it["cat"], {"lider", "dunya", "tr", "hn"})
            self.assertTrue(it["u"].startswith("https://"))

        # Akademik manifest ve SHA-256 doğrulaması
        import hashlib
        manifest = json.loads((data / "manifest.json").read_text("utf-8"))
        for rel, info in manifest["files"].items():
            fpath = data / rel
            self.assertTrue(fpath.exists(), f"Missing manifest file: {rel}")
            self.assertEqual(hashlib.sha256(fpath.read_bytes()).hexdigest(), info["sha256"], f"SHA-256 mismatch: {rel}")
        # Frictionless datapackage.json geçerliliği
        dp = json.loads((data / "datapackage.json").read_text("utf-8"))
        self.assertEqual(dp["profile"], "tabular-data-package")
        self.assertGreaterEqual(len(dp["resources"]), 5)
        # AI analiz çıktısı tutarlılığı
        ai_data = json.loads((data / "ai_analiz.js").read_text("utf-8").split("=", 1)[1].rstrip(";\n"))
        self.assertEqual(ai_data["updated"], oz["updated"])
        self.assertEqual(ai_data["n"], oz["n"])
        self.assertIn("nbModel", ai_data)
        self.assertGreater(ai_data["modelMeta"]["accuracy"], 0.5)


if __name__ == "__main__":
    unittest.main()
