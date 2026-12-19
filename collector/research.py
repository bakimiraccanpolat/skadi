"""Kaynaklı dış araştırma ve müfredat kataloglarını çevrimdışı site için üretir.

Kaynak ölçüleri elle denetlenmiş data/research.json'da tutulur. İlan örneklemi
ile birleştirilmez. JSON dosyası tek doğruluk kaynağıdır.
"""
import csv
import hashlib
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def validate(research, academic):
    reports = research["reports"]
    ids = [r["id"] for r in reports]
    assert len(ids) == len(set(ids))
    for report in reports:
        assert all(report.get(key) for key in ("date", "org", "title", "region", "method", "period", "scope", "url", "finding", "limit", "action", "tags"))
        assert report["url"].startswith("https://")
        for metric in report["metrics"]:
            assert isinstance(metric["value"], (int, float)) and metric["base"] and metric["unit"]
    for voice in research["voices"]:
        assert voice["u"].startswith("https://") and voice["gist"]
    areas = {a["id"] for a in academic["areas"]}
    names = [s["name"] for s in academic["skills"]]
    assert len(areas) == 17 and len(names) == len(set(names))
    assert all(set(s["areas"]) <= areas and s["project"] for s in academic["skills"])
    postings = json.loads((DATA / "postings.js").read_text(encoding="utf-8").split("=", 1)[1].rstrip(";\n"))
    assert set(postings["skills"]) <= set(names), "İlan becerisi için akademik kayıt eksik"


def generate():
    research, academic = load("research.json"), load("academic.json")
    validate(research, academic)
    bls = load("bls-skills.json")
    academic = {**academic, "bls": bls}
    for name, variable, value in (("research.js", "SKADI_RESEARCH", research), ("academic.js", "SKADI_ACADEMIC", academic)):
        (DATA / name).write_text("window." + variable + "=" + json.dumps(value, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8", newline="\n")
    files = {}
    for name in ("research.json", "research.js", "academic.json", "academic.js", "onet.js", "onet-yetkinlik.csv", "onet-yazilim.csv", "bls-skills.json", "extended.js", "extended/kanit.csv", "extended/kaynak_durumu.csv", "extended/postings.csv", "extended/2026-12-19.csv.gz", "extended/source-manifest.json", "extended/source-kanit.js", "extended/DATASHEET.md"):
        raw = (DATA / name).read_bytes()
        files[name] = {"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()}
    manifest = {"format": "skadi-external-evidence-1", "verified": research["updated"], "files": files}
    (DATA / "research-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f'{len(research["reports"])} çalışma, {len(research["voices"])} görüş, {len(academic["skills"])} beceri, {len(academic["areas"])} bilgi alanı')


if __name__ == "__main__":
    generate()
