# Binwise

**Don't pay for what the city takes for free.**

Binwise looks at what you're about to throw away, finds the exact row in *your district's*
bulky-waste ordinance, and puts the free way out first: reuse, retailer take-back, the
nationwide free appliance pickup, or the right recycling stream — with the paid sticker as the
last resort instead of the default.

Theme track: **Rethinking Waste** — Reduce, reuse and correct disposal are the point of the
product, not a label on top of a photo classifier.

- **Live demo** — https://yeunsu0918.github.io/binwise/
- **Screenshots** — `docs/screenshots/` (scan verdict, district rules, ledger, building view)
- **Source** — this repository (MIT)
- **Demo video** — see `DEMO_SCRIPT.md` for the shot-by-shot script

---

## The problem

Korea's household waste keeps growing — 64,921 t/day and 1.23 kg per person per day, with a
58.2 % recycling rate (46.1 % material + 12.1 % energy recovery) — while the rule for *one
specific object* is spread across a district ordinance, a fee schedule with hundreds of rows, a
free-pickup exclusion list, and a call centre.

The result is a quiet, expensive failure mode:

| What people do | What it costs |
|---|---|
| Buy a ₩5,000–15,000 sticker for a fridge, washer or AC | Those are **free** — 1599-0903 takes them from your door, one unit at a time |
| Throw out an appliance when buying a new one | The retailer must take the old one back at no charge (EPR) |
| Drag a still-working chair to the curb | ₩3,000–₩4,000 that a local resale buyer would have paid for |
| Put batteries, lamps or medicine in a bag | Heavy-metal and mercury load on landfill; the drop-off box is 200 m away |
| Guess the wrong spec on the report form | Collection is refused and the sticker is wasted |

Existing apps stop at "is this recyclable?" — a saturated category. The unanswered question is
**"what do I actually do with this thing, here, today, and what does it cost?"**

---

## What it does

1. **Identify** — type it ("broken office chair", "깨진 사무용 의자") or attach a photo. An
   on-device classifier maps the input onto an 87-item catalog.
2. **Apply the district's real rules** — 613 fee rows transcribed from three ordinances
   (Gwangjin-gu, Namdong-gu, Gangnam-gu), each row traceable to its source. The matched row is
   shown with the spec selector, so "의자 · 바퀴소형(헤드없음) · ₩3,000" is visible, not hidden.
3. **Rank the routes, cheapest-and-correct first** — hazardous drop-off → free pickup (EPR /
   1599-0903 / the district's own free list) → reuse → curbside recycling → paid bulky waste.
   A working chair becomes "sell it, ₩5,000–35,000"; the same chair marked *broken* flips to
   "₩3,000 sticker, out by the assigned day".
4. **Keep the ledger** — every item you keep out of the paid route is recorded with the fee
   avoided, kilos diverted and an estimated CO₂e saving. Local to the device, exportable as CSV.
5. **Building view** — the same ledger aggregated for a manager: the most-discarded items, the
   money residents paid when a free route existed, and a notice text for the bin area.

Every screen is real: no dead buttons, no lorem, empty states, loading and error handling,
English default with a Korean toggle, responsive down to a phone.

---

## Why this is not "another trash classifier"

| Typical entry | Binwise |
|---|---|
| Photo → recyclable / not recyclable | Photo or text → *district-specific* fee + route |
| One national rule set | Ordinance tables per district, with effective date and source link |
| "Recycle it" | Free pickup and reuse ranked *above* recycling and above paying |
| No money anywhere | The sticker fee is the unit of the product; the ledger is the proof of impact |
| Accuracy claimed | Accuracy measured on a held-out benchmark, published in the app itself |

The classifier is the *input method*. The product is the rule engine and the accounting.

---

## Run it

There is no build step. It is a static site with a Python data pipeline.

```bash
git clone https://github.com/yeunsu0918/binwise.git
cd binwise
python3 -m http.server 8000
# open http://localhost:8000
```

Regenerate the data and the model (optional — both are committed):

```bash
python3 tools/build_data.py     # TSV ordinances -> data/fees.json + catalog.json
python3 ml/train.py             # trains the classifier, writes data/model.json + ml/report.md
python3 tests/run_tests.py      # 29 engine assertions against the shipped data files
```

`tests/run_tests.py` needs `pip install quickjs`; it runs the real `js/engine.js`, so a
pass means the browser code works on the committed data.

**Deploy**: any static host — the repository root is the web root. GitHub Pages serves it at the
live URL above; `vercel.json` is included if you prefer Vercel.

---

## Architecture

```
                 ┌──────────────────────── browser (no server, offline-capable) ───────────────────────┐
 user input ──▶  │ item classifier (model.json)  ──▶  catalog.json (87 items: material, weight, resale)│
 text / photo    │        │                              │                                            │
                 │        ▼                              ▼                                            │
                 │  rule engine (engine.js)  ◀──  fees.json (613 ordinance rows, 3 districts)         │
                 │        │                                                                           │
                 │        ▼                                                                           │
                 │  ranked routes + fee row + savings  ──▶  localStorage ledger  ──▶  building view   │
                 └────────────────────────────────────────────────────────────────────────────────────┘
 photo ──▶ optional Gemini vision call (user's own key) ──▶ label ──▶ same catalog + engine
```

Design decisions that matter more than the stack:

- **The model never produces a price.** Fees come from the ordinance table only. If a row is
  missing, the engine says so on screen and falls back to the closest row, labelled as such.
- **The rules work with the model switched off.** The engine is deterministic JS; the classifier
  only narrows 87 items down to one.
- **Every claim has a source.** Each district card shows ordinance name, effective date and a
  link; the Method tab lists all three.
- **Abstain instead of guess.** Below the confidence threshold the app shows the top candidates
  and asks, rather than inventing an answer.

### Repository layout

```
index.html         the app
css/, js/          styles and the three modules (engine, app, vision)
data/              fees.json, catalog.json, model.json, factors.json
  data/fees.json   district metadata + every ordinance row
  data/catalog.json 87-item ontology shared by classifier and rules
  data/model.json  classifier weights (~660 KB, gzip ~250 KB)
  data/factors.json weight/CO2e factors (editable, basis written in the file)
ml/train.py        corpus generation, training, holdout + benchmark evaluation
ml/golden.jsonl    126 hand-written benchmark sentences (never trained on)
tests/             29 engine assertions, run through QuickJS
tools/build_data.py TSV ordinances -> JSON, catalog spec -> catalog.json
data_sources/      the transcribed ordinance tables + source PDF + provenance notes
```

---

## The ML, measured

**Model**: multinomial logistic regression, 87 classes, 1,000 features (55 % reserved for word
tokens, the rest character 1–3-grams), trained with Adam in NumPy. Weights are exported
class-major to `model.json` and run in ~5 ms per query in the browser. No server, no API key, no
network call, works offline.

**Why not a CNN on TrashNet?** Because the task here is *item identity* (office chair vs dining
chair vs sofa), not material class, and because a 660 KB logistic regression that the judge can
re-train in 40 seconds is more defensible in a 25-point Technical criterion than a model nobody
can reproduce. The vision model is offered as an optional front-end that turns a photo into a
label; the catalog and the rules still decide.

| Metric | Value |
|---|---|
| Training corpus | 11,942 template utterances over 87 items |
| Train / holdout split | 9,515 / 2,427 (stratified) |
| Holdout accuracy (same templates) | **99.5 %** |
| **Hand-written benchmark accuracy** | **99.2 %** (125/126) |
| Abstain threshold | 0.20 |
| Answered coverage / precision on answered | 98 % / 99 % |
| Model basis shown to the user | top contributing tokens (e.g. *의자, 사무용*) |

Honest caveats, because the number looks too good:

- The benchmark is 126 sentences **I wrote myself**, in the vocabulary of the domain. It is not
  field data. Expect materially lower accuracy on real, messy user input — especially slang,
  brand names and mixed-language queries.
- 54 of the 87 catalog items are near-neighbours (chair / office chair / sofa); most remaining
  errors are between those.
- The benchmark and training corpus come from the same author, so they share blind spots. A
  pilot should collect 500 real queries and re-measure before anyone quotes these numbers.
- `ml/report.md` lists every miss, regenerated on each training run.

---

## Data

| District | Ordinance | Effective | Rows |
|---|---|---|---|
| 서울 광진구 | 서울특별시 광진구 폐기물관리 조례 [별표 1] | 2025-05-07 | 318 |
| 인천 남동구 | 인천광역시 남동구 폐기물관리에 관한 조례 [별표 1] | 2026-09-21 | 116 |
| 서울 강남구 | 서울특별시 강남구 폐기물 관리 조례 [별표 1] | 2026-07-10 | 179 |

Gwangjin-gu's table was transcribed from the district council bill PDF (kept in
`data_sources/raw/gwangjin_bill.pdf`) and cross-checked against the district's online fee page;
the free-pickup exclusion list comes from the same ordinance table. Details and per-file
provenance: `data_sources/README.md`.

The three districts were chosen for a reason: the author's two homes are in Gwangjin-gu and
Namdong-gu, and the office is in Gangnam-gu. The differences are real — the same 3-seat sofa is
₩10,000 in Gwangjin-gu, ₩9,000 in Namdong-gu and ₩7,000 in Gangnam-gu.

---

## Success metrics (how we would know it works)

A 4-week pilot in two apartment buildings (≈200 households), measured in the app itself:

1. **Diversion rate** — share of scans where the chosen route is reuse, free pickup or
   recycling rather than paid bulky waste. Baseline: 0 recorded (nobody tracks it today).
2. **Stickers not bought** — Σ fee avoided per household per month, from the ledger.
3. **Rule-matching accuracy** — the app logs the matched ordinance row; spot audits of 50
   receipts per building check it.
4. **Miss-sorted-item rate** — batteries/lamps/medicine found in general waste before vs after,
   from the building's own bin audits.
5. **Time to answer** — seconds from question to a route the user accepts (target < 30 s, which
   is the product's whole premise: *"버리기 전 30초"*).

The building view in the app is the pilot instrument: it already produces the weekly notice and
the money-left-on-the-table figure a manager would act on.

---

## Limitations

- **Three districts, not Korea.** Adding another is one TSV + one entry in `tools/build_data.py`;
  the engine does not change. Nothing here pretends to cover districts we have not transcribed.
- **Fees change.** Every card shows the ordinance date. The app is a guide, not a payment
  channel: reporting and payment happen at the district's own window.
- **Weight and CO₂e are estimates.** Material factors live in `data/factors.json` with their
  basis written in the file; they are planning-grade, not certified emission factors.
- **The photo path needs a key.** Vision is optional and uses the user's own Google AI Studio
  key, stored in their browser only. Without it, typing works fully.
- **No account, no server.** Data stays in `localStorage`. That is a privacy feature and a
  pilot limitation (no cross-device sync).

---

## How it was built (AI disclosure)

Built for **Arbiter Hacks V1** by **Yeonsu Choi** (solo), starting 2026-12-10 — all code and data
are new for this hackathon. An AI coding assistant (Pickle) was used for implementation:
scaffolding the app, writing the engine and the tests, and drafting documentation. The ordinance
tables were read, transcribed and cross-checked by that same process and are committed as plain
TSV/PDF so a human can audit every number. Product decisions, the route ordering philosophy, the
district choices and the final submission are the author's.

## License

MIT — see `LICENSE`.
