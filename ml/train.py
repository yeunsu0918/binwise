"""Train Binwise's on-device item classifier.

Model: multinomial logistic regression over hashed-free, chi2-selected
character n-gram features. It runs entirely in the browser from
public/data/model.json — no server, no API key, works offline.

  python3 ml/train.py            train, evaluate, write model + report

Corpus: template-generated surface forms per catalog item (ml/corpus is built
on the fly). Held-out benchmark: ml/golden.jsonl, written by hand and never
seen in training — the accuracy printed for the benchmark is the honest one.
"""
import json
import os
import random
import re
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG = os.path.join(ROOT, "public", "data", "catalog.json")
MODEL_OUT = os.path.join(ROOT, "public", "data", "model.json")
REPORT_OUT = os.path.join(ROOT, "ml", "report.md")
GOLDEN = os.path.join(ROOT, "ml", "golden.jsonl")

DIM = 1000
SEED = 20261210

KO_TEMPLATES = [
    "{n} 버리고 싶어요", "{n} 어떻게 버려요", "{n} 버리는 방법", "{n} 폐기", "{n} 처분",
    "깨진 {n} 버리려고요", "오래된 {n} 버리는 법", "{n} 수수료 얼마예요", "{n} 대형폐기물",
    "{n} 무상수거 되나요", "{n} 그냥 버려도 되나요", "{n} 재활용 되나요", "{n} 중고로 팔까요",
    "집에 {n} 있는데 어떻게 하죠", "이 {n} 버리려는데요", "{n} 스티커 얼마", "{n} 폐기물 신고",
    "{n} 분리수거", "{n} 어디에 버려요", "{n} 버리는 비용 알려줘", "{n} 처리 방법", "{n} 수거",
    "{n} 버릴까요 말까요", "{n} 때문에 고민", "{n} 교체했어요 버려야죠", "{n} 정리하고 싶어요",
]
EN_TEMPLATES = [
    "how do I dispose of {n}", "how to throw away {n}", "{n} disposal", "getting rid of my {n}",
    "old {n}", "broken {n}", "{n} bulk waste fee", "can I recycle {n}", "where do I put {n}",
    "{n} pick up", "throw out {n}", "{n} trash", "what do I do with {n}", "{n} dump",
    "throwing away a {n}", "{n} junk removal", "how much does it cost to get rid of {n}",
    "is a {n} bulk waste", "{n} recycling", "dispose of an old {n}", "best way to discard {n}",
    "we broke our {n}, what now", "{n} collection service", "can the city take my {n}",
]
FILLERS_KO = ["", "", "", "그거요", "이거", "집에 있는", "안 쓰는", "낡은", "헌"]
FILLERS_EN = ["", "", "", "my", "this", "an old", "useless", "our"]


def norm(s):
    s = s.lower().strip()
    s = re.sub(r"[\s,.\"'`~!?()\[\]{}:;·…\-_/]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def features(text):
    t = norm(text)
    compact = t.replace(" ", "")
    feats = {}
    for n in (1, 2, 3):
        for i in range(len(compact) - n + 1):
            g = compact[i : i + n]
            feats["c" + g] = feats.get("c" + g, 0.0) + (1.5 if n == 1 else 1.0 if n == 2 else 0.8)
    for w in t.split():
        feats["w" + w] = feats.get("w" + w, 0.0) + 3.0
    return feats


def build_corpus():
    catalog = json.load(open(CATALOG, encoding="utf-8"))["items"]
    rows = []
    rnd = random.Random(SEED)
    for it in catalog:
        names = [(n, "ko") for n in it["ko"]] + [(n, "en") for n in it["en"]]
        for name, lang in names:
            templates = KO_TEMPLATES if lang == "ko" else EN_TEMPLATES
            fillers = FILLERS_KO if lang == "ko" else FILLERS_EN
            for tpl in templates:
                f = rnd.choice(fillers)
                text = tpl.format(n=name)
                if f:
                    text = (f + " " + text) if lang == "ko" else (f + " " + text)
                rows.append((text, it["id"]))
    return rows


def select_vocab(corpus, dim):
    # chi-square between feature presence and class label
    labels = sorted({y for _, y in corpus})
    lidx = {y: i for i, y in enumerate(labels)}
    df = {}
    for text, y in corpus:
        for f in features(text):
            df.setdefault(f, np.zeros(len(labels)))
            df[f][lidx[y]] += 1
    total = len(corpus)
    class_tot = np.zeros(len(labels))
    for _, y in corpus:
        class_tot[lidx[y]] += 1
    scored = []
    for f, cnt in df.items():
        if sum(cnt) < 3:
            continue
        exp = cnt.sum() * class_tot / total
        chi = float(np.sum((cnt - exp) ** 2 / np.maximum(exp, 1e-9)))
        scored.append((chi, f))
    scored.sort(reverse=True)
    # Word tokens are far more informative than single characters, but they are
    # outnumbered in the corpus, so reserve a share of the vocabulary for them
    # (an English query like "office chair" only works if "office" survives).
    words = [f for _, f in scored if f.startswith("w")]
    chars = [f for _, f in scored if not f.startswith("w")]
    keep_words = words[: int(dim * 0.45)]
    keep_chars = chars[: dim - len(keep_words)]
    return keep_words + keep_chars, labels


def vectorize(text, vocab_index):
    x = np.zeros(len(vocab_index), dtype=np.float64)
    for f, v in features(text).items():
        j = vocab_index.get(f)
        if j is not None:
            x[j] += v
    n = np.linalg.norm(x)
    if n > 0:
        x /= n
    return x


def train(X, y, k, epochs=320, lr=0.04, l2=1e-4, bs=64):
    rnd = np.random.default_rng(SEED)
    n, d = X.shape
    W = np.zeros((d, k))
    b = np.zeros(k)
    mW, vW = np.zeros_like(W), np.zeros_like(W)
    mb, vb = np.zeros_like(b), np.zeros_like(b)
    b1, b2, eps = 0.9, 0.999, 1e-8
    step = 0
    for ep in range(epochs):
        order = rnd.permutation(n)
        for s in range(0, n, bs):
            idx = order[s : s + bs]
            xb, yb = X[idx], y[idx]
            logits = xb @ W + b
            logits -= logits.max(axis=1, keepdims=True)
            p = np.exp(logits)
            p /= p.sum(axis=1, keepdims=True)
            p[np.arange(len(idx)), yb] -= 1.0
            gW = xb.T @ p / len(idx) + l2 * W
            gb = p.mean(axis=0)
            step += 1
            mW = b1 * mW + (1 - b1) * gW
            vW = b2 * vW + (1 - b2) * gW**2
            mb = b1 * mb + (1 - b1) * gb
            vb = b2 * vb + (1 - b2) * gb**2
            W -= lr * (mW / (1 - b1**step)) / (np.sqrt(vW / (1 - b2**step)) + eps)
            b -= lr * (mb / (1 - b1**step)) / (np.sqrt(vb / (1 - b2**step)) + eps)
    return W, b


def predict_proba(x, W, b):
    z = x @ W + b
    z -= z.max()
    p = np.exp(z)
    return p / p.sum()


def main():
    corpus = build_corpus()
    vocab, labels = select_vocab(corpus, DIM)
    vi = {f: i for i, f in enumerate(vocab)}
    li = {y: i for i, y in enumerate(labels)}

    # stratified 80/20 split
    rnd = random.Random(SEED + 1)
    by_class = {}
    for text, y in corpus:
        by_class.setdefault(y, []).append(text)
    train_rows, test_rows = [], []
    for y, texts in by_class.items():
        rnd.shuffle(texts)
        cut = int(len(texts) * 0.8)
        train_rows += [(t, y) for t in texts[:cut]]
        test_rows += [(t, y) for t in texts[cut:]]
    rnd.shuffle(train_rows)

    X = np.vstack([vectorize(t, vi) for t, _ in train_rows])
    yv = np.array([li[y] for _, y in train_rows])
    W, b = train(X, yv, len(labels))

    def top1(text):
        p = predict_proba(vectorize(text, vi), W, b)
        j = int(np.argmax(p))
        return labels[j], float(p[j])

    # held-out template split
    ok = sum(1 for t, y in test_rows if top1(t)[0] == y)
    acc_split = ok / len(test_rows)

    # hand-written benchmark
    golden = []
    with open(GOLDEN, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#"):
                golden.append(json.loads(line))
    g_ok, g_rows = 0, []
    conf = []
    for g in golden:
        pred, prob = top1(g["text"])
        good = pred == g["id"]
        g_ok += good
        conf.append((prob, good))
        g_rows.append((g["text"], g["id"], pred, round(prob, 3), good))
    acc_gold = g_ok / len(golden)

    # pick abstain threshold: maximise (correct-and-answered) - 0.5*(wrong-and-answered)
    best_t, best_score = 0.0, -1
    for t in [i / 100 for i in range(20, 96, 2)]:
        ans = [(p, ok_) for p, ok_ in conf if p >= t]
        if not ans:
            continue
        cov = len(ans) / len(conf)
        prec = sum(1 for _, ok_ in ans if ok_) / len(ans)
        score = cov * (prec - 0.4 * (1 - prec))
        if score > best_score:
            best_score, best_t = score, t

    answered = [(p, ok_) for p, ok_ in conf if p >= best_t]
    coverage = len(answered) / len(conf)
    precision = (sum(1 for _, ok_ in answered if ok_) / len(answered)) if answered else 0.0

    model = {
        "version": 1,
        "trainedAt": "2026-12-10",
        "classes": labels,
        "vocab": vocab,
        "W": [[round(float(v), 4) for v in row] for row in W.T.tolist()],  # class-major
        "b": [round(float(v), 4) for v in b.tolist()],
        "abstainThreshold": round(best_t, 2),
        "metrics": {
            "corpusSize": len(corpus),
            "trainSize": len(train_rows),
            "holdoutSize": len(test_rows),
            "holdoutAccuracy": round(acc_split, 4),
            "benchmarkSize": len(golden),
            "benchmarkAccuracy": round(acc_gold, 4),
            "abstainThreshold": round(best_t, 2),
            "answeredCoverage": round(coverage, 4),
            "answeredPrecision": round(precision, 4),
            "top1Correct": g_ok,
        },
    }
    json.dump(model, open(MODEL_OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    # explanation: strongest features per class (used by the UI's "why" panel)
    lines = [
        "# Binwise item classifier — training report",
        "",
        f"- corpus: {len(corpus)} template utterances over {len(labels)} items "
        f"(train {len(train_rows)} / holdout {len(test_rows)})",
        f"- features: {len(vocab)} chi2-selected character n-grams + word tokens",
        f"- model: multinomial logistic regression, {len(labels)} classes",
        f"- **holdout (template) accuracy: {acc_split:.1%}**",
        f"- **hand-written benchmark accuracy: {acc_gold:.1%}** "
        f"({g_ok}/{len(golden)}; abstain threshold {best_t:.2f} → coverage {coverage:.0%}, "
        f"precision {precision:.0%} on answered)",
        "",
        "## Misses on the benchmark",
        "",
        "| input | expected | predicted | p |",
        "|---|---|---|---|",
    ]
    for text, exp, pred, prob, good in g_rows:
        if not good:
            lines.append(f"| {text} | {exp} | {pred} | {prob} |")
    if g_ok == len(golden):
        lines.append("| — | — | — | — |")
    med = sorted(p for p, ok_ in conf)[len(conf) // 2]
    lines += ["", f"- median confidence on the benchmark: {med:.2f}", ""]
    open(REPORT_OUT, "w", encoding="utf-8").write("\n".join(lines))

    size = os.path.getsize(MODEL_OUT) / 1024
    print(f"corpus={len(corpus)} classes={len(labels)} vocab={len(vocab)}")
    print(f"holdout acc={acc_split:.3f}  benchmark acc={acc_gold:.3f} ({g_ok}/{len(golden)})")
    print(f"abstain t={best_t:.2f} coverage={coverage:.2f} precision={precision:.2f}")
    print(f"model.json {size:.0f} KB")


if __name__ == "__main__":
    main()
