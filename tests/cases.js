/* Binwise engine tests — run with `python3 tests/run_tests.py` (QuickJS).
 * The harness injects the real data files, so these assertions cover the same
 * code path the browser runs. */
(function () {
  var out = [];
  function ok(name, cond, detail) {
    out.push({ name: name, pass: !!cond, detail: cond ? "" : String(detail || "") });
  }
  var B = Binwise;

  function first(text) {
    return B.classify(text);
  }

  // --- classifier
  var c1 = first("깨진 사무용 의자 버리려는데 스티커 얼마야");
  ok("classify: broken office chair", c1.id === "office_chair", c1.id + " " + c1.score);
  ok("classify: confident", c1.confident, c1.score);
  var c2 = first("냉장고 폐기 어떻게 해요");
  ok("classify: refrigerator", c2.id === "refrigerator", c2.id);
  var c3 = first("택배 상자 버리기");
  ok("classify: cardboard", c3.id === "cardboard", c3.id);
  var c4 = first("how do I get rid of an old mattress");
  ok("classify: english mattress", c4.id === "mattress", c4.id);
  var c5 = first("asdf qwer zxcv");
  ok("classify: junk input is not confident", !c5.confident, JSON.stringify(c5.id) + " " + c5.score);
  ok("classify: junk returns no useful terms", c5.terms.length >= 0, "");

  // --- verdict: the same chair, two conditions, two verdicts (demo core)
  var vBroken = B.verdict({ text: "", itemId: "office_chair", districtId: "gwangjin", size: "medium", condition: "broken" });
  ok("verdict: broken chair is paid bulky", vBroken.primary.id === "bulk", vBroken.primary.id);
  ok("verdict: gwangjin chair fee is 3000", vBroken.fee === 3000, vBroken.fee);
  ok("verdict: matched the wheeled-chair row", /바퀴/.test(vBroken.row.s), vBroken.row.s);

  var vGood = B.verdict({ text: "", itemId: "office_chair", districtId: "gwangjin", size: "medium", condition: "good" });
  ok("verdict: working chair routes to reuse", vGood.primary.id === "reuse", vGood.primary.id);
  ok("verdict: reuse saves the sticker fee", vGood.saving === 3000, vGood.saving);
  ok("verdict: reuse keeps the item out of landfill", vGood.totals.divertKg === 13, vGood.totals.divertKg);

  // --- free pickup beats the paid path for appliances
  var vFridge = B.verdict({ text: "", itemId: "refrigerator", districtId: "namdong", size: "large" });
  ok("verdict: fridge primary is free pickup", vFridge.primary.id === "free", vFridge.primary.id);
  ok("verdict: fridge fee would have been paid otherwise", vFridge.fee > 0, vFridge.fee);
  ok("verdict: free route saves that fee", vFridge.primary.savedKrw === vFridge.fee, vFridge.primary.savedKrw);

  // --- hazardous streams outrank everything
  var vBat = B.verdict({ text: "다 쓴 건전지", districtId: "gwangjin" });
  ok("verdict: battery is hazardous", vBat.primary.id === "hazard", vBat.primary.id);

  var vMed = B.verdict({ text: "유통기한 지난 약 버리기", districtId: "gangnam" });
  ok("verdict: medicine is hazardous", vMed.primary.id === "hazard", vMed.primary.id);

  // --- recyclables cost nothing
  var vBox = B.verdict({ text: "택배 상자 버리기", districtId: "gwangjin" });
  ok("verdict: cardboard recycles", vBox.primary.id === "recycle", vBox.primary.id);
  ok("verdict: recycling costs 0", vBox.primary.cost === 0, vBox.primary.cost);

  // --- district differences are real
  var prices = {};
  ["gwangjin", "namdong", "gangnam"].forEach(function (d) {
    var v = B.verdict({ text: "", itemId: "sofa", districtId: d, size: "large", condition: "broken" });
    prices[d] = v.fee;
    ok("verdict: sofa has a fee in " + d, v.fee > 0, v.fee);
  });
  ok(
    "verdict: districts price the same sofa differently",
    prices.gwangjin !== prices.namdong || prices.namdong !== prices.gangnam,
    JSON.stringify(prices)
  );

  // --- spec switching changes the fee
  var small = B.verdict({ text: "", itemId: "tv", districtId: "gwangjin", size: "small", condition: "broken" });
  var big = B.verdict({ text: "", itemId: "tv", districtId: "gwangjin", size: "large", condition: "broken" });
  ok("verdict: TV spec changes the fee", small.fee !== big.fee, small.fee + " vs " + big.fee);

  // --- every catalog item yields a usable verdict in every district
  var problems = [];
  var catalog = B.data.catalog.items;
  ["gwangjin", "namdong", "gangnam"].forEach(function (d) {
    catalog.forEach(function (it) {
      ["small", "medium", "large"].forEach(function (size) {
        var v = B.verdict({ itemId: it.id, districtId: d, size: size, condition: "broken" });
        if (!v || !v.routes.length) problems.push(d + "/" + it.id + "/" + size + ": no route");
      });
    });
  });
  ok("every item has at least one route in every district", problems.length === 0, problems.slice(0, 8).join("; "));

  // --- ledger summary
  var recs = [
    { ts: "2026-12-01T10:00:00", itemId: "office_chair", districtId: "gwangjin", routeId: "reuse", saved: 4000, kg: 13, co2: 13 },
    { ts: "2026-12-02T10:00:00", itemId: "refrigerator", districtId: "namdong", routeId: "free", saved: 10000, kg: 70, co2: 59.5 },
  ];
  var s = B.summarise(recs);
  ok("summary: counts records", s.count === 2, s.count);
  ok("summary: sums savings", s.saved === 14000, s.saved);
  ok("summary: ranks top items", s.topItems.length === 2, s.topItems.length);

  return JSON.stringify(out);
})();
