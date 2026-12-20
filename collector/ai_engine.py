"""Skadi Yapay Zekâ ve Makine Öğrenmesi Analiz Motoru: python collector/ai_engine.py

Sıfır dış bağımlılıkla, şirket kotası ve grup-bazlı çapraz doğrulama (GroupKFold) kullanarak
tamamen deterministik ve açıklanabilir istatistiksel ML/NLP çıktıları üretir:
  1. Beceri birliktelik ağı (şirket başına ≤60 ilanla dengelenmiş PMI, Lift, cond >= 0.10)
  2. Alan imza becerileri (Laplace log-odds ayırt edicilik, şirket kotası uygulanmış)
  3. Öğrenci odaklı öğrenme yolları (kıdemli hariç, şirket kotası ≤60 havuzundan en yüksek marjinal getiri)
  4. Şirket bazlı GroupKFold 5-katlı CV ile alan sınıflandırıcısı: Bernoulli Naive Bayes ile çok sınıflı lojistik
     regresyonun (softmax, L2) olasılık ortalaması. Her iki model de aynı katlarda ayrı ölçülür ve raporlanır; Brier skoru
  5. Çevrimiçi LLM entegrasyonu için halüsinasyon-korumalı (grounded) bağlam üreticisi

Çıktılar (tamamen geriye uyumlu, isteğe bağlı):
  data/ai_analiz.js   -> window.SKADI_AI
  data/ai_analiz.json -> makinece okunabilir akademik analiz çıktısı
"""
import csv
import datetime as dt
import gzip
import json
import math
import os
import random
import sys
from collections import Counter, defaultdict
from pathlib import Path

try:
    from skills import is_senior
except ImportError:  # collector dizini yoldaysa skills bulunur; değilse arşivdeki seviye kullanılır
    is_senior = None

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
FIELDS = ("web", "backend", "frontend", "ai", "veri", "guvenlik", "devops", "mobil", "oyun", "qa", "gomulu")
CAP_PER_COMPANY = 60
# NB olasılıkları aşırı güvenlidir (ortalama %97 güven, %72 isabet). Sıcaklık ölçekleme sırayı
# değiştirmez, yalnızca olasılıkları gerçek isabete yaklaştırır (iç içe CV ile seçildi: 2–2,5).
TEMPERATURE = 2.5


def _atomic_text(path, text, encoding="utf-8"):
    tmp = path.with_name(f".{path.name}.tmp")
    tmp.write_text(text, encoding=encoding, newline="")
    os.replace(tmp, path)


def load_archive(data_dir=DATA, day=None):
    """En güncel günlük arşivden (data/arsiv/YYYY-MM-DD.csv.gz) ilan kayıtlarını okur."""
    arsiv_dir = Path(data_dir) / "arsiv"
    if day:
        path = arsiv_dir / f"{day}.csv.gz"
    else:
        files = sorted(arsiv_dir.glob("*.csv.gz"))
        if not files:
            raise FileNotFoundError(f"Arşiv dosyası bulunamadı: {arsiv_dir}")
        path = files[-1]
        day = path.name.replace(".csv.gz", "")
    rows = []
    with gzip.open(path, "rt", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            sk = [s.strip() for s in (r.get("beceriler") or "").split(";") if s.strip()]
            seviye = r.get("seviye") or ""
            rows.append({
                "company": r["sirket"],
                "region": r["bolge"],
                "field": r["alan"],
                "seviye": seviye,
                # run.py ile aynı tanım: kıdem başlıktan okunur, böylece arşivden yeniden üretim birebir aynı çıkar.
                "senior": is_senior(r.get("baslik") or "") if is_senior else seviye == "kıdemli",
                "url": r.get("url") or "",
                "source": r.get("kaynak") or "",
                "skills": sk,
            })
    return day, rows


def _cap_by_company(rows, cap=CAP_PER_COMPANY, seed=42):
    """Tek büyük şirketin istatistikleri domine etmesini önlemek için şirket başına sabit örnekleme."""
    rng = random.Random(seed)
    by_comp = defaultdict(list)
    for r in rows:
        by_comp[r.get("company") or ""].append(r)
    out = []
    for comp in sorted(by_comp):
        grp = sorted(by_comp[comp], key=lambda x: (x.get("url") or "", x.get("field") or "", ",".join(x.get("skills") or [])))
        out.extend(grp if len(grp) <= cap else rng.sample(grp, cap))
    return out


def skill_graph(rows, min_pair=15, min_cond=0.10, top_k=6):
    """Her beceri için en güçlü birlikte geçen beceriler (şirket kotası uygulanmış, cond >= min_cond)."""
    balanced = _cap_by_company([r for r in rows if r["skills"]])
    n = len(balanced)
    if not n:
        return {}
    single = Counter()
    pair = Counter()
    for r in balanced:
        uniq = sorted(set(r["skills"]))
        for s in uniq:
            single[s] += 1
        for i, a in enumerate(uniq):
            for b in uniq[i + 1:]:
                pair[(a, b)] += 1

    graph = {}
    for a, ca in sorted(single.items()):
        edges = []
        for b, cb in single.items():
            if a == b:
                continue
            cab = pair.get((a, b) if a < b else (b, a), 0)
            if cab < min_pair:
                continue
            p_b_given_a = cab / ca
            if p_b_given_a < min_cond:
                continue
            p_b = cb / n
            p_ab = cab / n
            lift = p_b_given_a / p_b if p_b else 0.0
            pmi = math.log2(lift) if lift > 0 else 0.0
            npmi = pmi / (-math.log2(p_ab)) if 0 < p_ab < 1 else 0.0
            if lift >= 1.15:
                edges.append({
                    "s": b,
                    "n": cab,
                    "cond": round(p_b_given_a, 3),
                    "lift": round(lift, 2),
                    "npmi": round(npmi, 3),
                })
        edges.sort(key=lambda x: (-x["npmi"], -x["cond"], x["s"]))
        if edges:
            graph[a] = edges[:top_k]
    return graph


def field_signatures(rows, top_k=8):
    """Her alanı diğer alanlardan en çok ayıran imza beceriler (Laplace log-odds, şirket kotası uygulanmış)."""
    valid = _cap_by_company([r for r in rows if r["skills"] and r["field"] in FIELDS])
    by_field = defaultdict(list)
    for r in valid:
        by_field[r["field"]].append(set(r["skills"]))
    all_skills = sorted({s for r in valid for s in r["skills"]})
    total_counts = Counter(s for r in valid for s in set(r["skills"]))
    n_total = len(valid)

    out = {}
    for f in FIELDS:
        docs = by_field[f]
        nf = len(docs)
        if not nf:
            out[f] = []
            continue
        fc = Counter(s for d in docs for s in d)
        other_n = n_total - nf
        scored = []
        for s in all_skills:
            in_c = fc[s]
            if in_c < 5:
                continue
            out_c = total_counts[s] - in_c
            p_in = (in_c + 1.0) / (nf + 2.0)
            p_out = (out_c + 1.0) / (other_n + 2.0) if other_n > 0 else 0.5
            log_odds = math.log2((p_in / (1.0 - p_in)) / (p_out / (1.0 - p_out)))
            scored.append({
                "s": s,
                "share": round(100.0 * in_c / nf, 1),
                "score": round(log_odds, 2),
            })
        scored.sort(key=lambda x: (-x["score"], -x["share"], x["s"]))
        out[f] = scored[:top_k]
    return out


def learning_paths(rows, steps=8):
    """Öğrenci havuzunda (kıdemli hariç, şirket kotası ≤60, ≥3 beceri) en yüksek getirili 8 adım."""
    student_pool = [
        r for r in rows
        if len(r["skills"]) >= 3 and r["field"] in FIELDS and not r.get("senior")
    ]
    balanced = _cap_by_company(student_pool)
    by_field = defaultdict(list)
    for r in balanced:
        by_field[r["field"]].append(set(r["skills"]))

    paths = {}
    for f in FIELDS:
        docs = by_field[f]
        m = len(docs)
        if not m:
            paths[f] = []
            continue
        gains = Counter()
        for d in docs:
            w = 100.0 / len(d) / m
            for s in d:
                gains[s] += w
        ranked = sorted(gains.items(), key=lambda x: (-x[1], x[0]))[:steps]
        cum = 0.0
        seq = []
        for s, g in ranked:
            cum += g
            seq.append({"s": s, "gain": round(g, 2), "cum": round(cum, 1)})
        paths[f] = seq
    return paths


def _fit_bernoulli_nb(docs, vocab, alpha=1.0):
    """İkili beceri varlığı için Bernoulli Naive Bayes (log-prior, p_present, p_absent)."""
    counts = {f: Counter() for f in FIELDS}
    doc_counts = Counter()
    for f, sk in docs:
        doc_counts[f] += 1
        for s in sk:
            if s in vocab:
                counts[f][s] += 1
    n_docs = len(docs)
    priors = {f: math.log((doc_counts[f] + 1.0) / (n_docs + len(FIELDS))) for f in FIELDS}
    present = {}
    absent = {}
    for f in FIELDS:
        denom = doc_counts[f] + 2.0 * alpha
        present[f] = {}
        absent[f] = {}
        for s in sorted(vocab):  # sıralı: çıktı her çalıştırmada bayt bayt aynı olsun (set sırası rastgeledir)
            p = (counts[f][s] + alpha) / denom
            present[f][s] = math.log(p)
            absent[f][s] = math.log(1.0 - p)
    return priors, present, absent


def predict_nb(model, user_skills, temperature=None):
    """Verilen beceri kümesi için 11 alanın olasılık dağılımını döndürür (Bernoulli NB + softmax)."""
    priors = model["priors"]
    present = model["present"]
    absent = model["absent"]
    vocab = model["vocab"]
    have = set(user_skills)
    scores = {}
    for f in FIELDS:
        sc = priors[f]
        pf = present[f]
        af = absent[f]
        for s in vocab:
            sc += pf[s] if s in have else af[s]
        scores[f] = sc
    mx = max(scores.values())
    t = temperature or model.get("temperature") or 1.0
    exps = {f: math.exp((v - mx) / t) for f, v in scores.items()}
    z = sum(exps.values()) or 1.0
    return {f: round(exps[f] / z, 4) for f in FIELDS}


# Çok sınıflı lojistik regresyon (softmax, L2, SGD); deterministik (sabit tohum), dış kütüphane gerektirmez.
# Tek başına daha isabetli ama küçük alanları daha az tanıyor; Naive Bayes tersini yapıyor. Site ikisinin
# olasılıklarının düz ortalamasını kullanır (ağırlık ayarlanmadı: 0,5 / 0,5).
ENSEMBLE_W = 0.5
LR_EPOCHS, LR_RATE, LR_DECAY, LR_L2, LR_SEED = 30, 0.1, 0.9, 1e-4, 1


def _fit_softmax_lr(docs, vocab):
    vocab = sorted(vocab)
    vi = {s: k for k, s in enumerate(vocab)}
    bias_k = len(vocab)
    W = [[0.0] * (len(vocab) + 1) for _ in FIELDS]
    data = [(FIELDS.index(f), [vi[s] for s in sorted(set(sk)) if s in vi] + [bias_k]) for f, sk in docs if f in FIELDS]
    data.sort(key=lambda x: (x[0], x[1]))
    rng = random.Random(LR_SEED)
    rate = LR_RATE
    for _ in range(LR_EPOCHS):
        rng.shuffle(data)
        for y, idx in data:
            z = [sum(w[k] for k in idx) for w in W]
            mx = max(z)
            e = [math.exp(v - mx) for v in z]
            Z = sum(e)
            for c, w in enumerate(W):
                g = e[c] / Z - (1.0 if c == y else 0.0)
                for k in idx:
                    w[k] -= rate * (g + LR_L2 * w[k])
        rate *= LR_DECAY
    return {
        "type": "softmax-logistic-regression",
        "vocab": vocab,
        "bias": {f: round(W[c][bias_k], 4) for c, f in enumerate(FIELDS)},
        "weights": {f: {s: round(W[c][vi[s]], 4) for s in vocab} for c, f in enumerate(FIELDS)},
    }


def predict_lr(model, user_skills):
    have = set(user_skills)
    sc = {f: model["bias"][f] + sum(model["weights"][f][s] for s in model["vocab"] if s in have) for f in FIELDS}
    mx = max(sc.values())
    ex = {f: math.exp(v - mx) for f, v in sc.items()}
    z = sum(ex.values()) or 1.0
    return {f: round(ex[f] / z, 4) for f in FIELDS}


def predict_ensemble(nb, lr, user_skills, w=ENSEMBLE_W):
    a, b = predict_nb(nb, user_skills), predict_lr(lr, user_skills)
    return {f: round(w * a[f] + (1 - w) * b[f], 4) for f in FIELDS}


def predict_field(model, user_skills):
    """Modelin türüne göre 11 alanın olasılık dağılımı."""
    if model.get("type") == "ensemble":
        return predict_ensemble(model["nb"], model["lr"], user_skills, model.get("w", ENSEMBLE_W))
    if model.get("type") == "softmax-logistic-regression":
        return predict_lr(model, user_skills)
    return predict_nb(model, user_skills)


def _group_kfold_indices(docs_with_comp, k_folds=5, seed=42):
    """Aynı şirketin tüm ilanlarını aynı katta tutan dengeli GroupKFold bölünmesi."""
    by_comp = defaultdict(list)
    for idx, (comp, _, _) in enumerate(docs_with_comp):
        by_comp[comp].append(idx)
    groups = sorted(by_comp.items(), key=lambda x: (-len(x[1]), x[0]))
    rng = random.Random(seed)
    # Eşit boyutlu şirketleri deterministik karıştır
    rng.shuffle(groups)
    groups.sort(key=lambda x: -len(x[1]))
    folds = [[] for _ in range(k_folds)]
    for _, idxs in groups:
        smallest = min(range(k_folds), key=lambda i: len(folds[i]))
        folds[smallest].extend(idxs)
    return folds


def train_and_evaluate_nb(rows, k_folds=5, seed=42):
    """Şirket kotası + şirket bazlı GroupKFold 5-katlı CV ile Bernoulli NB eğitir ve kalibrasyonu ölçer."""
    balanced = _cap_by_company([r for r in rows if len(r["skills"]) >= 3 and r["field"] in FIELDS], seed=seed)
    docs_with_comp = [(r.get("company") or "", r["field"], sorted(set(r["skills"]))) for r in balanced]
    n_companies = len({c for c, _, _ in docs_with_comp})
    if len(docs_with_comp) < k_folds or n_companies < k_folds:
        # Çok küçük sentetik test verisi için satır bazlı yedek
        folds = [list(range(len(docs_with_comp)))[i::k_folds] for i in range(k_folds)]
        cv_mode = "row-kfold-fallback"
    else:
        folds = _group_kfold_indices(docs_with_comp, k_folds=k_folds, seed=seed)
        cv_mode = "company-group-kfold"

    if len(docs_with_comp) < k_folds:
        return None, {"n": len(docs_with_comp), "cvMode": cv_mode, "accuracy": 0.0, "macroF1": 0.0, "brier": None}

    tp = Counter()
    fp = Counter()
    fn = Counter()
    correct = 0
    top2 = 0
    nb_correct = 0
    nb_top2 = 0
    lr_correct = 0
    lr_top2 = 0
    brier_sum = 0.0
    brier_prior_sum = 0.0
    majority_hits = 0

    for i in range(k_folds):
        test_set = set(folds[i])
        train_docs = [(f, sk) for j, (_, f, sk) in enumerate(docs_with_comp) if j not in test_set]
        test_docs = [(f, sk) for j in folds[i] for _, f, sk in [docs_with_comp[j]]]
        if not train_docs or not test_docs:
            continue
        # Veri sızıntısını önlemek için sözlük yalnızca eğitim katından çıkarılır
        fold_vocab = sorted({s for _, sk in train_docs for s in sk})
        priors, present, absent = _fit_bernoulli_nb(train_docs, set(fold_vocab))
        nb_model = {"vocab": fold_vocab, "priors": priors, "present": present, "absent": absent, "temperature": TEMPERATURE}
        lr_model = _fit_softmax_lr(train_docs, set(fold_vocab))
        # Taban çizgileri yalnızca eğitim katından: hep en kalabalık alanı söyle / alan paylarını olasılık say.
        train_counts = Counter(f for f, _ in train_docs)
        majority_f = train_counts.most_common(1)[0][0]
        prior_p = {f: train_counts[f] / len(train_docs) for f in FIELDS}
        for true_f, sk in test_docs:
            nb_p = predict_nb(nb_model, sk)
            nb_r = sorted(nb_p, key=lambda f: -nb_p[f])
            nb_correct += nb_r[0] == true_f
            nb_top2 += true_f in nb_r[:2]
            lr_p = predict_lr(lr_model, sk)
            lr_r = sorted(lr_p, key=lambda f: -lr_p[f])
            lr_correct += lr_r[0] == true_f
            lr_top2 += true_f in lr_r[:2]
            probs = {f: ENSEMBLE_W * nb_p[f] + (1 - ENSEMBLE_W) * lr_p[f] for f in FIELDS}
            ranked_f = sorted(probs, key=lambda f: -probs[f])
            pred_f = ranked_f[0]
            top2 += true_f in ranked_f[:2]
            majority_hits += majority_f == true_f
            # Standart çok sınıflı Brier: sınıflar üzerinden TOPLAM (0 = kusursuz, 2 = en kötü).
            brier_sum += sum((probs[f] - (1.0 if f == true_f else 0.0)) ** 2 for f in FIELDS)
            brier_prior_sum += sum((prior_p[f] - (1.0 if f == true_f else 0.0)) ** 2 for f in FIELDS)
            if pred_f == true_f:
                correct += 1
                tp[true_f] += 1
            else:
                fp[pred_f] += 1
                fn[true_f] += 1

    f1s = []
    per_field = {}
    for f in FIELDS:
        p = tp[f] / (tp[f] + fp[f]) if (tp[f] + fp[f]) else 0.0
        r = tp[f] / (tp[f] + fn[f]) if (tp[f] + fn[f]) else 0.0
        f1 = (2 * p * r / (p + r)) if (p + r) else 0.0
        f1s.append(f1)
        per_field[f] = {"precision": round(p, 3), "recall": round(r, 3), "f1": round(f1, 3)}

    full_docs = [(f, sk) for _, f, sk in docs_with_comp]
    vocab = sorted({s for _, sk in full_docs for s in sk})
    priors, present, absent = _fit_bernoulli_nb(full_docs, set(vocab))
    nb_full = {
        "type": "bernoulli-naive-bayes",
        "temperature": TEMPERATURE,
        "vocab": vocab,
        "priors": {f: round(v, 4) for f, v in priors.items()},
        "present": {f: {s: round(v, 4) for s, v in present[f].items()} for f in FIELDS},
        "absent": {f: {s: round(v, 4) for s, v in absent[f].items()} for f in FIELDS},
    }
    model = {"type": "ensemble", "w": ENSEMBLE_W, "nb": nb_full, "lr": _fit_softmax_lr(full_docs, set(vocab))}
    metrics = {
        "n": len(docs_with_comp),
        "companies": n_companies,
        "capPerCompany": CAP_PER_COMPANY,
        "cvMode": cv_mode,
        "kFolds": k_folds,
        "accuracy": round(correct / len(docs_with_comp), 4),
        "top2Accuracy": round(top2 / len(docs_with_comp), 4),
        "baselineAccuracy": round(majority_hits / len(docs_with_comp), 4),
        "model": "Naive Bayes ve lojistik regresyon ortalaması",
        "comparison": [
            {"model": "Bernoulli Naive Bayes", "accuracy": round(nb_correct / len(docs_with_comp), 4), "top2Accuracy": round(nb_top2 / len(docs_with_comp), 4)},
            {"model": "Lojistik regresyon (softmax, L2)", "accuracy": round(lr_correct / len(docs_with_comp), 4), "top2Accuracy": round(lr_top2 / len(docs_with_comp), 4)},
        ],
        "randomAccuracy": round(1 / len(FIELDS), 4),
        "macroF1": round(sum(f1s) / len(f1s), 4),
        "brier": round(brier_sum / len(docs_with_comp), 4),
        "brierBaseline": round(brier_prior_sum / len(docs_with_comp), 4),
        "brierDefinition": "çok sınıflı, sınıflar üzerinden toplam (0 en iyi, 2 en kötü)",
        "labelSource": "başlıktan kural tabanlı alan etiketi (doğruluk = kural etiketiyle uyum)",
        "perField": per_field,
    }
    return model, metrics


def build_prompt_context(user_skills, target_field, ai_payload):
    """İleride çevrimiçi LLM bağlandığında yalnızca doğrulanmış istatistiklerle besleyen şablon."""
    uniq_skills = list(dict.fromkeys(user_skills))
    model = ai_payload.get("fieldModel") or ai_payload.get("nbModel")
    probs = predict_field(model, uniq_skills) if model else {}
    graph = ai_payload.get("skillGraph", {})
    related = {}
    for s in uniq_skills:
        if s in graph:
            related[s] = [e["s"] for e in graph[s][:4] if e["s"] not in uniq_skills]
    path = [step for step in ai_payload.get("learningPaths", {}).get(target_field, []) if step["s"] not in uniq_skills][:5]
    return {
        "groundedDate": ai_payload.get("updated"),
        "sampleSize": ai_payload.get("n"),
        "userSkills": uniq_skills,
        "targetField": target_field,
        "fieldProbabilities": probs,
        "recommendedNextSteps": path,
        "relatedSkillsByNPMI": related,
        "guardrail": "Yalnızca verilen gerçek ilan istatistiklerine dayan; sayı veya piyasa tahmini uydurma.",
    }


def generate(rows=None, data_dir=DATA, day=None):
    """AI/ML analiz çıktısını hesaplar ve data/ai_analiz.js + data/ai_analiz.json yazar."""
    data_dir = Path(data_dir)
    if rows is None:
        day, rows = load_archive(data_dir, day=day)
        rows = [r for r in rows if r.get("source") != "workable"]  # robots.txt: ai-train=no (run.py ile aynı kural)
    else:
        day = day or dt.datetime.now(dt.timezone.utc).date().isoformat()

    model, metrics = train_and_evaluate_nb(rows)
    payload = {
        "schemaVersion": "1.1",
        "updated": day,
        "n": len(rows),
        "skillGraph": skill_graph(rows),
        "fieldSignatures": field_signatures(rows),
        "learningPaths": learning_paths(rows),
        "fieldModel": model,
        "modelMeta": metrics,
    }
    _atomic_text(
        data_dir / "ai_analiz.js",
        "window.SKADI_AI=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
    )
    _atomic_text(
        data_dir / "ai_analiz.json",
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
    )
    return payload


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    payload = generate()
    m = payload["modelMeta"]
    print(f"Skadi AI analiz üretildi ({payload['updated']}, n={payload['n']}):")
    print(f"  Beceri grafı: {len(payload['skillGraph'])} düğüm")
    print(f"  Bernoulli NB ({m['cvMode']}, n={m['n']}, {m['companies']} şirket): "
          f"accuracy={m['accuracy']*100:.1f}%, macroF1={m['macroF1']*100:.1f}%, brier={m['brier']}")


if __name__ == "__main__":
    main()
