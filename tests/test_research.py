"""Dış kanıt ve akademik katalog sözleşmeleri, ağ gerektirmez."""
import csv
import hashlib
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
sys.path.insert(0, str(ROOT / "collector"))
import research
import onet
import extended


def read(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def read_js(name):
    source = (DATA / name).read_text(encoding="utf-8")
    return json.loads(source.split("=", 1)[1].rstrip(";\n"))


class ExternalResearchTest(unittest.TestCase):
    def test_report_and_curriculum_payloads_are_source_consistent(self):
        reports = read("research.json")
        academics = read("academic.json")
        research.validate(reports, academics)
        self.assertEqual(read_js("research.js"), reports)
        academics["bls"] = read("bls-skills.json")
        self.assertEqual(read_js("academic.js"), academics)
        self.assertEqual(len(academics["areas"]), 17)

    def test_external_files_match_manifest(self):
        for path, entry in read("research-manifest.json")["files"].items():
            content = (DATA / path).read_bytes()
            self.assertEqual(len(content), entry["bytes"])
            self.assertEqual(hashlib.sha256(content).hexdigest(), entry["sha256"])

    def test_onet_exact_snapshot(self):
        with (DATA / "onet-yetkinlik.csv").open(encoding="utf-8-sig", newline="") as f:
            ratings = list(csv.DictReader(f))
        with (DATA / "onet-yazilim.csv").open(encoding="utf-8-sig", newline="") as f:
            software = list(csv.DictReader(f))
        payload = read_js("onet.js")
        self.assertEqual(payload, onet.make_payload(ratings, software, payload["sources"]))
        self.assertEqual(payload["ratingRows"], len(ratings))
        self.assertEqual(payload["softwareRows"], len(software))
        self.assertEqual(set(payload["fieldSoc"]), {"web","backend","frontend","veri","ai","guvenlik","devops","mobil","oyun","qa","gomulu"})
        for ref in payload["occupations"].values():
            self.assertTrue(ref["ratings"])
            for r in ref["ratings"]:
                self.assertTrue(1 <= r["importance"]["score"] <= 5)
                if r["level"]:
                    self.assertTrue(0 <= r["level"]["score"] <= 7)

    def test_expanded_pilot_is_separate_and_consistent(self):
        payload = extended.payload()
        self.assertEqual(payload, read_js("extended.js"))
        self.assertEqual(payload["meta"]["skillCount"], 111)
        self.assertEqual(sum(payload["meta"]["sourceRegions"].values()),payload["meta"]["archive"])
        self.assertEqual(payload["groups"]["tr|*|entry"]["n"], 36)
        self.assertEqual(payload["groups"]["tr|*|entry"]["topShare"], .8333)

    def test_bls_occupation_bridge(self):
        data = read("bls-skills.json")
        codes = {r["code"] for r in data["rows"]}
        self.assertEqual(codes, {code.split(".")[0] for code in onet.FIELD_SOC.values()})
        for row in data["rows"]:
            self.assertEqual(len(row["skills"]), 3)
            self.assertGreater(row["employment2025"], 0)
            self.assertGreater(row["annualOpenings"], 0)


if __name__ == "__main__":
    unittest.main()
