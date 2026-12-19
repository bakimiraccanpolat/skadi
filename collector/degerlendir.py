"""Elle etiketlenen data/dogrulama.csv için akademik kalite ölçümü: python collector/degerlendir.py

Hesaplanan ölçütler:
  - Alan sınıflandırma doğruluğu (Accuracy), Wilson %95 güven aralığı ve Cohen's Kappa
  - Beceri çıkarımı için mikro ve makro Precision, Recall, F1 (FP=yanlis_beceriler, FN=eksik_beceriler)
"""
import csv
import math
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PATH = ROOT / "data" / "dogrulama.csv"


def _split_skills(s):
    return {x.strip() for x in (s or "").split(";") if x.strip()}


def wilson95(k, n, z=1.959963984540054):
    if not n:
        return 0.0, 0.0
    p = k / n
    denom = 1.0 + z * z / n
    center = (p + z * z / (2 * n)) / denom
    half = (z * math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / denom
    return max(0.0, center - half), min(1.0, center + half)


def cohens_kappa(pairs):
    n = len(pairs)
    if not n:
        return 0.0
    po = sum(1 for a, b in pairs if a == b) / n
    ca = Counter(a for a, _ in pairs)
    cb = Counter(b for _, b in pairs)
    labels = set(ca) | set(cb)
    pe = sum((ca[l] / n) * (cb[l] / n) for l in labels)
    if pe >= 1.0:
        return 1.0 if po == 1.0 else 0.0
    return (po - pe) / (1.0 - pe)


def evaluate(path=DEFAULT_PATH):
    with open(path, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    labelled = [
        r for r in rows
        if (r.get("dogru_alan") or "").strip()
        or (r.get("yanlis_beceriler") or "").strip()
        or (r.get("eksik_beceriler") or "").strip()
    ]
    if not labelled:
        return {"total": len(rows), "labelled": 0}

    field_pairs = []
    tp_sum = fp_sum = fn_sum = 0
    macro_p, macro_r, macro_f1 = [], [], []

    for r in labelled:
        sys_f = (r.get("sistemin_alani") or "").strip()
        true_f = (r.get("dogru_alan") or "").strip()
        if true_f:
            field_pairs.append((sys_f, true_f))

        pred = _split_skills(r.get("sistemin_becerileri"))
        fp_set = _split_skills(r.get("yanlis_beceriler")) & pred
        fn_set = _split_skills(r.get("eksik_beceriler")) - pred

        fp = len(fp_set)
        fn = len(fn_set)
        tp = len(pred) - fp
        tp_sum += tp
        fp_sum += fp
        fn_sum += fn

        p = tp / (tp + fp) if (tp + fp) else 1.0
        rec = tp / (tp + fn) if (tp + fn) else 1.0
        f1 = (2 * p * rec / (p + rec)) if (p + rec) else 0.0
        macro_p.append(p)
        macro_r.append(rec)
        macro_f1.append(f1)

    f_ok = sum(1 for a, b in field_pairs if a == b)
    f_acc = f_ok / len(field_pairs) if field_pairs else 0.0
    f_lo, f_hi = wilson95(f_ok, len(field_pairs))
    kappa = cohens_kappa(field_pairs)

    micro_p = tp_sum / (tp_sum + fp_sum) if (tp_sum + fp_sum) else 0.0
    micro_r = tp_sum / (tp_sum + fn_sum) if (tp_sum + fn_sum) else 0.0
    micro_f1 = (2 * micro_p * micro_r / (micro_p + micro_r)) if (micro_p + micro_r) else 0.0
    p_lo, p_hi = wilson95(tp_sum, tp_sum + fp_sum)
    r_lo, r_hi = wilson95(tp_sum, tp_sum + fn_sum)

    return {
        "total": len(rows),
        "labelled": len(labelled),
        "field": {
            "correct": f_ok,
            "n": len(field_pairs),
            "accuracy": round(f_acc, 4),
            "ci95": [round(f_lo, 4), round(f_hi, 4)],
            "kappa": round(kappa, 4),
        },
        "skills": {
            "tp": tp_sum, "fp": fp_sum, "fn": fn_sum,
            "micro_precision": round(micro_p, 4),
            "micro_precision_ci95": [round(p_lo, 4), round(p_hi, 4)],
            "micro_recall": round(micro_r, 4),
            "micro_recall_ci95": [round(r_lo, 4), round(r_hi, 4)],
            "micro_f1": round(micro_f1, 4),
            "macro_precision": round(sum(macro_p) / len(macro_p), 4),
            "macro_recall": round(sum(macro_r) / len(macro_r), 4),
            "macro_f1": round(sum(macro_f1) / len(macro_f1), 4),
        },
    }


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PATH
    res = evaluate(path)
    if not res["labelled"]:
        print(f"{path.name}: {res['total']} satır var, henüz etiketlenmiş satır yok.")
        print("Etiketlemek için dogru_alan, yanlis_beceriler ve eksik_beceriler sütunlarını ';' ile ayırarak doldurun.")
        return
    f = res["field"]
    s = res["skills"]
    print(f"Değerlendirilen ilan: {res['labelled']}/{res['total']}")
    print(f"Alan doğruluğu : {f['accuracy']*100:.1f}% ({f['correct']}/{f['n']}) · %95 GA [{f['ci95'][0]*100:.1f}%, {f['ci95'][1]*100:.1f}%] · Cohen's κ = {f['kappa']:.3f}")
    print(f"Beceri (mikro) : P={s['micro_precision']*100:.1f}% [{s['micro_precision_ci95'][0]*100:.1f}–{s['micro_precision_ci95'][1]*100:.1f}%] · R={s['micro_recall']*100:.1f}% [{s['micro_recall_ci95'][0]*100:.1f}–{s['micro_recall_ci95'][1]*100:.1f}%] · F1={s['micro_f1']*100:.1f}% (TP={s['tp']}, FP={s['fp']}, FN={s['fn']})")
    print(f"Beceri (makro) : P={s['macro_precision']*100:.1f}% · R={s['macro_recall']*100:.1f}% · F1={s['macro_f1']*100:.1f}%")


if __name__ == "__main__":
    main()
