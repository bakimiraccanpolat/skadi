"""Workable Türkiye araması: sayfalama, Türkiye süzgeci, aracı firma listesi ve kopya ilanlar (ağ yok, sahte yanıt)."""
import sys
import unittest
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "collector"))

import run  # noqa: E402


def _job(i, title, company, country="Turkey", locs=None):
    return {"id": f"j{i}", "title": title, "url": f"https://jobs.workable.com/view/{i}",
            "created": "2026-12-01T00:00:00Z", "description": "<p>Python, SQL, Docker</p>",
            "locations": locs or [f"Istanbul, İstanbul, {country}"],
            "location": {"city": "Istanbul", "countryName": country},
            "company": {"title": company}}


class WorkableTest(unittest.TestCase):
    def setUp(self):
        self._get, self._sleep = run.get, run.time.sleep
        pages = {
            None: {"jobs": [_job(1, "Backend Developer", "Acme"), _job(2, "Backend Developer", "Acme"),
                            _job(3, "Data Engineer", "Hire Overseas")], "nextPageToken": "p2"},
            "p2": {"jobs": [_job(4, "Frontend Developer", "Beta"),
                            _job(5, "Software Engineer", "Gamma", country="Spain",
                                 locs=["Madrid, Spain", "Istanbul, Turkey"])]},
        }
        self.calls = []

        def fake_get(url, retries=2):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
            self.calls.append(q)
            if q["query"][0] == "boom":
                raise OSError("ağ hatası")
            return pages[q.get("pageToken", [None])[0]]
        run.get = fake_get
        run.time.sleep = lambda s: None

    def tearDown(self):
        run.get, run.time.sleep = self._get, self._sleep

    def test_pages_filters_and_dedup(self):
        rows = run.workable_tr(["software"])
        # İki sayfa da istendi ve her istek Türkiye konumuyla yapıldı.
        self.assertEqual(len(self.calls), 2)
        self.assertTrue(all(q["location"] == ["Turkey"] for q in self.calls))
        # Aracı firma elendi, ana konumu İspanya olan ilan alınmadı, aynı başlıklı kopya tekilleşti.
        self.assertEqual(set(rows), {"Acme", "Beta"})
        self.assertEqual(len(rows["Acme"]), 1)
        title, loc, day, url, text = rows["Acme"][0]
        self.assertEqual((title, day), ("Backend Developer", "2026-12-01"))
        self.assertIn("Turkey", loc)

    def test_errors_do_not_crash(self):
        rows = run.workable_tr(["boom", "software"])
        self.assertEqual(set(rows), {"Acme", "Beta"})


if __name__ == "__main__":
    unittest.main()
