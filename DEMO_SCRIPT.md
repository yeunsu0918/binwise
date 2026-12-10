# Binwise — 2:30 demo script & Devpost copy

Recording target: **2:20–2:35** (the rules allow 2–3 minutes; anything over 3:00 is cut).
Language: English voiceover, **English subtitles burned in**. No face needed — screen only.

---

## Before you hit record

1. Open the live demo: **https://yeunsu0918.github.io/binwise/**
2. Set the district to **Gwangjin-gu, Seoul**, language **English**.
3. Browser at 1280×800, zoom 100 %, bookmarks bar hidden, one tab only.
4. Clear the ledger (My ledger → Clear) so the numbers you show are the ones you create.
5. Have these four things typed and ready to paste: `broken office chair`, `refrigerator`,
   `used batteries`, `cardboard box`.
6. Record at 1080p/30 fps; capture the whole browser window (not just the page) the first time,
   so the URL bar is visible — it proves the app is live.

---

## Shot list

| Time | On screen | Voiceover | On-screen text |
|---|---|---|---|
| **0:00–0:08** | Static: the result card for a refrigerator reading **"Do not pay — this one is collected free" / ₩0**, with a red circle drawn on the ₩0. | "In Korea, this sticker costs seven thousand won. It should cost nothing." | `₩7,000 → ₩0` |
| **0:08–0:22** | Cut to the fee-table card: `냉장고 · 300L 이상 · ₩7,000 · effective 2025-05-07 · source ↗` | "Every district publishes a fee table, a free-pickup list, and a rule about who has to take your old appliance back. Nobody reads all three." | `3 documents · 613 rows · 0 people who read them` |
| **0:22–0:34** | Hero screen, type `broken office chair`, press Check. | "Binwise reads all three. Type what you're throwing away — or snap it." | `Binwise — Rethinking Waste` |
| **0:34–0:52** | Result card: **office chair**, confidence 78 %, `matched on: chair`, verdict **Reuse — Sell or donate it instead**, ₩0, `₩3,000 you avoid`, `13 kg kept out of landfill`, `₩5,000–35,000 estimated resale`. | "An office chair. Before anything else, it asks: can this be sold? Yes — a buyer collects it, and you skip the sticker entirely." | `The cheapest disposal is not disposing.` |
| **0:52–1:06** | Click **Broken**. Card flips to **Paid bulky · ₩3,000**, steps: report → sticker → put it out. Fee row below: `의자 · 바퀴소형(헤드없음) · ₩3,000`, and the spec dropdown open showing all five rows. | "Same chair, broken. Now it's paid bulky waste — and the app shows exactly which row of the ordinance it used, so the sticker you buy is the right one." | `Same object. Opposite answer.` |
| **1:06–1:20** | Paste `refrigerator`, Check. Card: **Free pickup**, ₩0, `₩7,000 you avoid`, steps with **1599-0903**, and the district note. | "Fridge. It refuses to let you buy a sticker: the retailer must take it back, or the national service collects it from your door for free." | `1599-0903 · free from one unit` |
| **1:20–1:32** | Paste `used batteries` then `cardboard box`. Two quick cards: **Hazardous drop-off**, **Recycling**. | "Batteries never go in a bag. Cardboard never needs a sticker. The app ranks the route before it shows you a price." | `Hazard → free → reuse → recycle → paid` |
| **1:32–1:48** | District rules tab: scroll the metadata card (ordinance, effective date, 318 rows), then the free-pickup chip list, then search `소파` in the fee table. | "Three districts ship today: Gwangjin-gu, Namdong-gu and Gangnam-gu — six hundred and thirteen rows transcribed from the ordinances, each with its effective date and a link to the source." | `318 + 116 + 179 rows` |
| **1:48–2:02** | Switch district to **Namdong-gu**: same chair query now reads ₩4,000 instead of ₩3,000. | "Change district and the answer changes, because the ordinance does. Same chair: three thousand won in Gwangjin, four thousand in Namdong." | `The rules are local. So is the answer.` |
| **2:02–2:18** | My ledger: add two items, then **Load sample month** → stats row, bar chart, history. Cut to **Building view**: top items, "money left on the table", the generated notice. | "Every item you keep out of the paid route lands in a ledger — money avoided, kilos diverted, CO₂e avoided. A building manager sees what residents paid for that was free, and gets a notice to pin by the bins." | `Proof, not vibes.` |
| **2:18–2:30** | Method tab: the metrics table, then the data-source list. | "The classifier runs in your browser — no server, no key — at ninety-nine percent on a hand-written benchmark we publish, and it abstains instead of guessing. The fees always come from the ordinance, never from the model." | `Model: 99.2 % · 126 held-out sentences` |
| **2:30–2:38** | Back to the first card, frozen. | "Binwise. Thirty seconds before you throw something away — so you stop paying for what your city already takes for free." | `binwise · Rethinking Waste` |

**Word count: ~330 words ≈ 2:20 at a calm pace.** If you run long, cut the batteries/cardboard
beat (1:20–1:32) first; it is the least load-bearing.

---

## Recording tips

- Move the mouse slowly and stop before clicking; a jumpy cursor reads as a broken demo.
- Let each card settle for a full second before you talk about the next one.
- The name of the district and the effective date must be legible at 1080p — do not zoom out.
- If the model file is slow on the first load (it is ~660 KB), reload once **before** recording.
- Record the last card twice and pick the take where the ₩0 is not hidden under the fold.

---

## Devpost submission copy

### Project name
Binwise

### Elevator pitch (one line, 200 chars)
Type or snap what you're throwing away. Binwise finds your district's real bulky-waste fee and shows the free route first — reuse, take-back, or recycling.

### Track
Theme — Rethinking Waste

### Inspiration
I live between two districts in Korea and work in a third, and the same broken chair costs ₩3,000
in one, ₩4,000 in another, and in all three a refrigerator is free if you know who to call. The
information exists — in an ordinance annex, a fee table with hundreds of rows, and a free-pickup
list — but nobody reads all three before dragging something to the curb. Every existing app stops
at "is this recyclable". The expensive question is "what do I do with this, here, and what does it
cost me?".

### What it does
Snap or type an item. Binwise identifies it, looks up the exact row of your district's bulky-waste
ordinance, and ranks the routes: hazardous drop-off, then free pickup (retailer EPR take-back,
the national 1599-0903 service, your district's free list), then reuse with an estimated resale
range, then curbside recycling, and only then the paid sticker — with the matched ordinance row
and its effective date on screen. Chooses are logged to a local ledger that totals the fees
avoided, the kilos diverted and an estimated CO₂e saving, and a building view turns that ledger
into the "money residents paid when it was free" figure and a printable notice for the bin area.

### How we built it
A static app (no build step) with three JSON assets and three JS modules. The classifier is a
multinomial logistic regression over character n-grams and word tokens that I train in NumPy
(`ml/train.py`) and export as flat weights the browser runs in ~5 ms — no server, no API key,
works offline. The rule engine is separate, deterministic JavaScript: it matches the identified
item against transcribed ordinance tables (318 rows for Gwangjin-gu, 116 for Namdong-gu, 179 for
Gangnam-gu), picks the spec row, and ranks the routes. The model never produces a price; if a
district has no matching row the engine says so and labels the closest row it used. Photos are
optional: with the user's own Google AI Studio key, a vision model returns a label which is then
grounded in the same catalog. **AI disclosure**: an AI coding assistant (Pickle) wrote the
implementation and tests with me; the ordinance data, product decisions and submission are mine.

### Challenges
The data was the hard part: ordinances are published as PDF/HWP annexes, not APIs. I transcribed
each table into TSV, kept the source PDF in the repo, and cross-checked Gwangjin-gu's numbers
against the district's online fee page. Then the modelling: "chair" and "office chair" are
near-neighbours, and the first model answered "office chair" queries with 46 % confidence and the
wrong subtree. Reserving vocabulary for word tokens (instead of letting character grams dominate)
took the hand-written benchmark from 85.7 % to 99.2 %. The harder lesson was not to over-claim:
unlisted items used to show a bogus "you avoided ₩8,000", so savings are now only counted against
a fee the table actually contains.

### Accomplishments
- 613 real ordinance rows across three districts, each with effective date and source link.
- 87-item catalog, benchmark built and published in the app (99.2 % on 126 held-out sentences —
  and the app itself says that is a small, author-written benchmark, not field data).
- The demo's core beat works: the same object gets opposite answers from one toggle, because the
  answer comes from the rules, not the classifier.
- A building view that turns a household ledger into a manager's action list.

### What we learned
The classifier is the least interesting part. Ranking the *routes* — and refusing to let a model
invent a price — is what makes people trust the answer enough to act on it. And subtracting a
sticker is a much better hook than adding a recycling bin.

### What's next
- Add districts one TSV at a time (Busan, Suwon, Seoul's 22 remaining districts).
- A 4-week, 200-household pilot in two buildings, measuring diversion rate, stickers not bought,
  rule-matching accuracy on audited receipts, and the miss-sorted-item rate from bin audits.
- Pull live fees from the public data portal APIs (분리배출 정보조회 15156866, 대형폐기물 수수료
  15036341) instead of transcribed tables, with the transcription as a fallback.
- Building-level QR: residents scan, the manager gets a weekly digest.

### Built with
JavaScript, HTML, CSS (no framework, no build), Python, NumPy, QuickJS (tests), GitHub Pages.

---

## Theme paragraph (required: the waste problem + how success is measured)

> Korea throws away 64,921 tonnes of household waste a day — 1.23 kg per person — and recycles
> 58.2 % of it. The gap is not technology, it is the last thirty seconds: whether someone knows
> that a refrigerator is collected free at the door, that the shop must take back the old
> appliance, that the chair that still works is worth ₩30,000 to a neighbour, or that the battery
> in their hand is the one thing that must never enter a bag. Binwise answers that in one screen,
> using the district's own ordinance, and ranks reuse and free take-back above both recycling and
> paying. **Measurement**: a 4-week pilot in two buildings (≈200 households) judges it on
> (1) diversion rate — the share of scans resolved by reuse, free pickup or recycling instead of a
> paid sticker, (2) Σ sticker fees avoided per household per month from the in-app ledger,
> (3) rule-matching accuracy on 50 audited receipts per building, and (4) the change in
> batteries, lamps and medicine found in general waste during bin audits. All four are produced by
> the app itself, so the pilot needs no separate survey instrument.
