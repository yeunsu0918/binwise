/* Binwise engine — item classifier + jurisdiction rule engine.
 *
 * Pure functions, no DOM. Runs in the browser and in the Node/QuickJS test
 * harness. Everything here works offline: the ML model is a multinomial
 * logistic regression whose weights ship in data/model.json, and every fee
 * and disposal rule comes from the district ordinance tables in data/fees.json.
 */
(function (root) {
  "use strict";

  var DATA = null;
  var ITEM_BY_ID = null;

  /* ------------------------------------------------------------ utilities */

  function norm(s) {
    s = String(s == null ? "" : s).toLowerCase().trim();
    s = s.replace(/[\s,."'`~!?()\[\]{}:;·…\-_/]+/g, " ");
    return s.replace(/\s+/g, " ").trim();
  }

  function compactName(s) {
    return norm(s).replace(/ /g, "");
  }

  function features(text) {
    var t = norm(text);
    var c = t.replace(/ /g, "");
    var f = Object.create(null);
    for (var n = 1; n <= 3; n++) {
      for (var i = 0; i + n <= c.length; i++) {
        var g = "c" + c.substr(i, n);
        f[g] = (f[g] || 0) + (n === 1 ? 1.5 : n === 2 ? 1.0 : 0.8);
      }
    }
    var words = t ? t.split(" ") : [];
    for (var w = 0; w < words.length; w++) {
      var k = "w" + words[w];
      f[k] = (f[k] || 0) + 3.0;
    }
    return f;
  }

  function labelOf(feat) {
    // "c사무" -> "사무", "w의자" -> "의자"
    var body = feat.slice(1);
    if (feat[0] === "w") return body;
    return body;
  }

  /* ---------------------------------------------------------------- loading */

  function load(data) {
    DATA = data;
    ITEM_BY_ID = Object.create(null);
    data.catalog.items.forEach(function (it) {
      ITEM_BY_ID[it.id] = it;
    });
    return API;
  }

  function item(id) {
    return ITEM_BY_ID[id] || null;
  }

  function itemName(it, lang) {
    return lang === "ko" ? it.ko[0] : it.en[0];
  }

  function otherNames(it, lang) {
    var a = lang === "ko" ? it.ko : it.en;
    return a.slice(1);
  }

  /* ----------------------------------------------------------- classifier */

  function classify(text) {
    var model = DATA.model;
    var x = Object.create(null);
    var feats = features(text);
    var vocabIndex = model._vi;
    if (!vocabIndex) {
      vocabIndex = model._vi = Object.create(null);
      for (var i = 0; i < model.vocab.length; i++) vocabIndex[model.vocab[i]] = i;
    }
    var vec = new Float64Array(model.vocab.length);
    for (var k in feats) {
      var j = vocabIndex[k];
      if (j !== undefined) vec[j] += feats[k];
    }
    var nrm = 0;
    for (var a = 0; a < vec.length; a++) nrm += vec[a] * vec[a];
    nrm = Math.sqrt(nrm);
    if (nrm > 0) for (var b = 0; b < vec.length; b++) vec[b] /= nrm;

    var K = model.classes.length;
    var logits = new Float64Array(K);
    var max = -Infinity;
    for (var c = 0; c < K; c++) {
      var s = model.b[c];
      var row = model.W[c]; // W is class-major: W[c][j]
      for (var jj = 0; jj < vec.length; jj++) {
        if (vec[jj] !== 0) s += vec[jj] * row[jj];
      }
      logits[c] = s;
      if (s > max) max = s;
    }
    var sum = 0;
    for (var c2 = 0; c2 < K; c2++) {
      logits[c2] = Math.exp(logits[c2] - max);
      sum += logits[c2];
    }
    var dist = [];
    for (var c3 = 0; c3 < K; c3++) {
      dist.push({ id: model.classes[c3], score: logits[c3] / sum });
    }
    dist.sort(function (p, q) {
      return q.score - p.score;
    });

    // model basis: which learned features of the winning class fired
    var best = model.classes.indexOf(dist[0].id);
    var words = [];
    var chars = [];
    for (var j3 in feats) {
      var vi = vocabIndex[j3];
      if (vi === undefined) continue;
      var v = vec[vi] * model.W[best][vi];
      if (v <= 0) continue;
      var item = { term: labelOf(j3), w: v };
      if (j3.charAt(0) === "w") words.push(item);
      else if (item.term.length >= 3) chars.push(item);
    }
    words.sort(function (p, q) { return q.w - p.w; });
    chars.sort(function (p, q) { return q.w - p.w; });
    var seen = {};
    var terms = [];
    words.forEach(function (x) {
      if (terms.length < 3 && !seen[x.term]) { seen[x.term] = 1; terms.push(x.term); }
    });
    chars.forEach(function (x) {
      if (terms.length >= 4 || seen[x.term]) return;
      for (var i = 0; i < terms.length; i++) if (terms[i].indexOf(x.term) !== -1) return;
      seen[x.term] = 1;
      terms.push(x.term);
    });

    return {
      id: dist[0].id,
      score: dist[0].score,
      confident: dist[0].score >= model.abstainThreshold,
      alternatives: dist.slice(1, 5).filter(function (d) {
        return d.score > 0.02;
      }),
      terms: terms,
      isZeroInput: nrm === 0,
    };
  }

  /* -------------------------------------------------------------- fee rows */

  function districts() {
    return DATA.fees.districts;
  }

  function district(id) {
    var ds = districts();
    for (var i = 0; i < ds.length; i++) if (ds[i].id === id) return ds[i];
    return ds[0];
  }

  function n(s) {
    return compactName(s).replace(/[()\[\]{}·,\-]/g, "");
  }

  function findFeeRows(d, it) {
    var names = it.fee || [];
    var rows = [];
    for (var i = 0; i < d.rows.length; i++) {
      var row = d.rows[i];
      var rn = n(row.i);
      for (var j = 0; j < names.length; j++) {
        var nn = n(names[j]);
        if (!nn) continue;
        if (rn === nn || rn.indexOf(nn) === 0 || nn.indexOf(rn) === 0) {
          rows.push(row);
          break;
        }
      }
    }
    return rows;
  }

  function specMatches(spec, hint) {
    var s = n(spec);
    var h = n(hint);
    if (!h) return false;
    return s.indexOf(h) !== -1;
  }

  function pickFeeRow(rows, it, size) {
    if (!rows.length) return null;
    var order = [size || "medium", "medium", "small", "large"];
    var hints = it.spec || {};
    for (var oi = 0; oi < order.length; oi++) {
      var hs = hints[order[oi]] || [];
      for (var h = 0; h < hs.length; h++) {
        for (var r = 0; r < rows.length; r++) {
          if (specMatches(rows[r].s, hs[h])) {
            return { row: rows[r], itemMatched: true, specMatched: true, hint: hs[h] };
          }
        }
      }
    }
    // nothing matched: cheapest row is the safest default, and we say so
    var cheapest = rows[0];
    for (var k = 1; k < rows.length; k++) if (rows[k].f < cheapest.f) cheapest = rows[k];
    return { row: cheapest, itemMatched: true, specMatched: false, hint: null };
  }

  /* similarity used when a district's table has no row for the item at all */
  function dice(a, b) {
    a = n(a);
    b = n(b);
    if (!a || !b) return 0;
    var grams = function (s) {
      var out = {};
      for (var i = 0; i + 2 <= s.length; i++) out[s.substr(i, 2)] = 1;
      return out;
    };
    var ga = grams(a),
      gb = grams(b),
      hit = 0,
      tot = 0;
    for (var k in ga) {
      tot++;
      if (gb[k]) hit++;
    }
    for (var k2 in gb) tot++;
    return (2 * hit) / tot;
  }

  function nearestRows(d, it, limit) {
    var scored = d.rows.map(function (row) {
      var best = 0;
      it.ko.forEach(function (ko) {
        var s = dice(ko, row.i);
        if (s > best) best = s;
      });
      return { row: row, score: best };
    });
    scored.sort(function (a, b) {
      return b.score - a.score;
    });
    return scored.slice(0, limit || 3).filter(function (x) {
      return x.score > 0.18;
    });
  }

  /* ---------------------------------------------------------------- routes */

  var HAZARD_STEPS = {
    battery: {
      ko: ["주민센터·아파트 단지에 있는 폐건전지 수거함에 넣으세요.", "리튬 배터리(보조배터리)는 부풀었으면 단자에 테이프를 붙여 따로 보관하세요.", "일반 종량제 봉투에 넣으면 안 됩니다."],
      en: ["Drop it in a used-battery box at your dong office or apartment complex.", "Tape the terminals on a swollen lithium pack and keep it separate.", "Never put batteries in the general-waste bag."],
    },
    medicine: {
      ko: ["약국이나 보건소의 폐의약품 수거함에 맡기세요.", "알약은 포장에서 빼고, 물약은 병째 넣어도 됩니다.", "변기에 버리면 수질 오염으로 이어집니다."],
      en: ["Take it to a pharmacy or public health centre drug take-back bin.", "Leave pills out of their blister packs; sealed liquids are accepted.", "Never flush medicine — it reaches the water supply."],
    },
    lamp: {
      ko: ["형광등·전구는 주민센터나 아파트 단지의 전용 수거함에 넣으세요.", "깨진 형광등은 신문지에 싸서 '형광등'이라고 적어 내놓으세요.", "가정용 형광등 커버등은 대형폐기물 수수료 대상입니다."],
      en: ["Fluorescent tubes and bulbs go in the lamp box at your dong office or apartment complex.", "Wrap a broken tube in newspaper and label it.", "A household lamp fixture (cover lamp) is charged as bulky waste."],
    },
    paint: {
      ko: ["페인트가 남아 있으면 주민센터 유해폐기물 수거함에 맡기세요.", "빈 통은 대형폐기물 수수료를 내고 배출합니다.", "하수구에 붓지 마세요."],
      en: ["Leftover paint goes to the hazardous-waste box at the dong office.", "An empty can is disposed as charged bulky waste.", "Never pour paint down the drain."],
    },
    oil: {
      ko: ["식용유는 페트병에 모아 뚜껑을 닫고 주민센터·아파트 재활용 수거함에 내놓으세요.", "소량은 키친타월에 흡수시켜 종량제 봉투에 넣어도 됩니다.", "하수구에 붓지 마세요."],
      en: ["Collect used oil in a sealed bottle and drop it at a dong office or apartment recycling point.", "Small amounts can be soaked into kitchen paper and binned.", "Never pour oil down the sink."],
    },
    aerosol: {
      ko: ["부탄가스·스프레이는 내용물을 끝까지 사용한 뒤 구멍을 뚫어 종량제 뻬투에 넣으세요.", "불이 붙을 수 있으니 수거함에 버리지 마세요."],
      en: ["Use butane or spray cans until empty, puncture them, then bin them.", "They are a fire risk — never leave them in a collection box."],
    },
  };

  var RECYCLE_STEPS = {
    paper: {
      ko: ["상자 테이프와 내용물을 빼고 펴서 묶어 내놓으세요.", "비에 젖은 종이는 재활용이 안 됩니다."],
      en: ["Remove tape and contents, flatten and bundle it.", "Wet paper cannot be recycled."],
    },
    plastic: {
      ko: ["내용물을 비우고 라벨을 떼어 깨끗이 헹구세요.", "뚜껑은 따로 모아 플라스틱으로 배출하세요."],
      en: ["Empty, remove the label and rinse.", "Collect caps separately as plastic."],
    },
    vinyl: {
      ko: ["이물질을 털어내고 투명 비닐은 한데 모아 묶으세요.", "음식물이 묻은 비닐은 종량제 봉투로 갑니다."],
      en: ["Shake out food residue and bundle clear film together.", "Greasy film goes in the general-waste bag."],
    },
    glass: {
      ko: ["내용물을 비우고 뚜껑을 닫아 병 수거함에 넣으세요.", "깨진 유리는 신문지에 싸서 '유리'라고 적어 내놓으세요."],
      en: ["Empty and close the bottle, then add it to the glass bin.", "Wrap broken glass in newspaper and label it."],
    },
    metal: {
      ko: ["내용물을 비우고 찌그러뜨려 캔 수거함에 넣으세요.", "부탄가스 캔은 내용물을 다 쓴 뒤 구멍을 내야 합니다."],
      en: ["Empty and crush cans into the metal bin.", "Puncture gas cans only after they are fully used."],
    },
    styrofoam: {
      ko: ["테이프와 라벨을 떼고 깨끗한 것만 모아 내놓으세요.", "음식물이 밴 스티로폼은 재활용이 안 됩니다."],
      en: ["Remove tape and labels; only clean foam is recycled.", "Food-stained foam is not recyclable."],
    },
    textile: {
      ko: ["입을 수 있는 옷은 의류 수거함이나 기부로 보내세요.", "못 입는 옷은 잘라서 재활용 봉투에 넣으세요."],
      en: ["Wearable clothes go to a clothing bank or donation.", "Unwearable items go in the textile recycling bag."],
    },
    appliance: {
      ko: ["소형 가전은 주민센터 소형폐가전 수거함에 넣으세요.", "사용 가능하면 중고로 넘기는 편이 낫습니다."],
      en: ["Small appliances go in the small-appliance box at the dong office.", "If it still works, reselling is better."],
    },
    wood: {
      ko: ["못과 나사를 빼고 묶어서 내놓으세요.", "3자(90cm)가 넘으면 대형폐기물입니다."],
      en: ["Pull out nails and screws, then bundle it.", "Anything over 90 cm counts as bulky waste."],
    },
    mixed: {
      ko: ["재질이 섞인 물건은 분리해서 내놓으세요.", "분리한 뒤에도 크면 대형폐기물 수수료 대상입니다."],
      en: ["Separate mixed materials before putting it out.", "If it is still bulky after separating, a fee applies."],
    },
  };

  var MAT_GROUP = {
    paper: "paper",
    cardboard: "paper",
    plastic: "plastic",
    vinyl: "vinyl",
    glass: "glass",
    metal: "metal",
    styrofoam: "styrofoam",
    textile: "textile",
    appliance: "appliance",
    wood: "wood",
    ceramic: "ceramic",
    rubber: "rubber",
    liquid: "liquid",
    mixed: "mixed",
  };

  /* --------------------------------------------------------------- verdict */

  var ROUTE_ORDER = ["hazard", "reuse", "free", "recycle", "bulk", "office"];

  function fmtKrw(v) {
    if (v == null) return "—";
    return "₩" + v.toLocaleString("en-US");
  }

  function verdict(opts) {
    opts = opts || {};
    var lang = opts.lang || "en";
    var d = district(opts.districtId);
    var it = opts.itemId ? item(opts.itemId) : null;
    var cls = null;
    if (!it) {
      cls = classify(opts.text || "");
      it = item(cls.id);
      if (!it) return null;
    }
    var size = opts.size || "medium";
    var condition = opts.condition || "used"; // used | good | broken
    var rows = findFeeRows(d, it);
    var approx = false;
    var nearest = [];
    var picked = opts.forceRow && rows.indexOf(opts.forceRow) !== -1
      ? { row: opts.forceRow, itemMatched: true, specMatched: true, hint: null }
      : pickFeeRow(rows, it, size);
    if (!picked) {
      nearest = nearestRows(d, it, 3);
      picked = nearest.length ? { row: nearest[0].row, itemMatched: false, specMatched: false, hint: null } : null;
      approx = !!picked;
    }
    var fee = picked ? picked.row.f : null;
    var matGroup = MAT_GROUP[it.mat] || "mixed";
    var factors = DATA.factors;

    var routes = [];

    /* 1. hazardous streams never go in a bag */
    var hazardStream = null;
    if (it.flags.indexOf("h") !== -1) {
      var map = {
        battery: "battery",
        medicine: "medicine",
        fluorescent_lamp: "lamp",
        paint: "paint",
        cooking_oil: "oil",
        aerosol: "aerosol",
        glass_pane: "lamp",
      };
      hazardStream = map[it.id] || null;
      if (it.id === "glass_pane") hazardStream = null; // broken glass is handled below
      if (hazardStream) {
        var hs = HAZARD_STEPS[hazardStream];
        routes.push({
          id: "hazard",
          tag: { ko: "유해폐기물", en: "Hazardous" },
          title: {
            ko: hazardStream === "lamp" ? "전용 수거함에 버리세요" : "전용 수거함에 맡기세요",
            en: hazardStream === "lamp" ? "Use the lamp collection box" : "Take it to a dedicated drop-off",
          },
          cost: 0,
          steps: hs,
          icon: "hazard",
        });
      }
    }

    /* 2. reuse — the cheapest disposal is not disposing */
    if (it.resale && condition !== "broken") {
      routes.push({
        id: "reuse",
        tag: { ko: "재사용", en: "Reuse" },
        title: {
          ko: condition === "good" ? "버리지 말고 파세요" : "아직 팔 수 있다면 파세요",
          en: condition === "good" ? "Sell or donate it instead" : "If it still works, sell it",
        },
        cost: 0,
        resaleMin: it.resale[0],
        resaleMax: it.resale[1],
        steps: {
          ko: [
            "당근마켓·중고나라에 사진 3장과 상태를 적어 올리면 보통 1~7일 안에 팔립니다.",
            "팔리지 않으면 아름다운가게·동주민센터 기부로 보내세요.",
            "상대가 직접 가져가면 운반비도 0원입니다.",
          ],
          en: [
            "List it on a local marketplace with three photos and an honest condition note; most items sell within a week.",
            "If it does not sell, donate it to a charity shop or the dong office.",
            "A buyer who collects it means zero transport cost for you.",
          ],
        },
        icon: "reuse",
      });
    }

    /* 3. free manufacturer / municipal routes */
    var freeAppliance = it.flags.indexOf("a") !== -1 || it.flags.indexOf("e") !== -1;
    if (freeAppliance) {
      var stepsKo = [
        "신품을 사면서 버리는 것이면 판매점이 무상으로 회수해야 합니다 (EPR, 전기·전자제품 재활용 의무).",
        "구매 없이 버릴 때는 폐가전 무상방문수거 1599-0903 또는 1599-0903 예약 사이트에서 1대부터 무료로 예약하세요.",
        "문 앞까지 나와서 가져갑니다. 냉장고·세탁기·에어컨·TV는 원형이 남아 있어야 합니다.",
      ];
      var stepsEn = [
        "If you are buying a replacement, the retailer must take the old unit back free of charge (Korean EPR rules).",
        "Disposing without a purchase: book the free nationwide pickup at 1599-0903 (or its booking site) — free from a single unit.",
        "They collect from your door. Fridges, washers, ACs and TVs must keep their original shape.",
      ];
      if (d.freePickupNote) {
        stepsKo.push(d.freePickupNote.ko);
        stepsEn.push(d.freePickupNote.en);
      }
      routes.push({
        id: "free",
        tag: { ko: "무상수거", en: "Free pickup" },
        title: { ko: "돈 내지 마세요 — 무상 수거됩니다", en: "Do not pay — this one is collected free" },
        cost: 0,
        steps: { ko: stepsKo, en: stepsEn },
        phone: "1599-0903",
        link: "https://www.15990903.or.kr",
        icon: "free",
      });
    }

    /* 4. curbside recycling */
    if (it.flags.indexOf("r") !== -1) {
      var stream = it.mat === "appliance" ? "appliance" : MAT_GROUP[it.mat] || "mixed";
      var rs = RECYCLE_STEPS[stream] || RECYCLE_STEPS.mixed;
      routes.push({
        id: "recycle",
        tag: { ko: "재활용", en: "Recycle" },
        title: { ko: "분리배출로 끝납니다", en: "Straight into the recycling stream" },
        cost: 0,
        steps: rs,
        icon: "recycle",
      });
    }

    /* 5. paid bulky waste — always the fallback */
    if (fee != null) {
      var bulkStepsKo = [
        (d.applyUrl ? "구청 신고 창구(" + d.ko + ")에서 품목·규격을 고르고 수수료를 냅니다." : "구청 신고 창구에서 품목·규격을 고르고 수수료를 냅니다."),
        "신고필증(스티커)을 물건에 붙이고 안내받은 날짜에 문전에 내놓습니다.",
        d.disposal.ko,
      ];
      var bulkStepsEn = [
        "Report the item and spec to the district office and pay the fee.",
        "Attach the sticker and put it out on the assigned day.",
        d.disposal.en,
      ];
      if (!picked.itemMatched) {
        bulkStepsKo.push("주의: 이 품목은 " + d.ko + " 수수료표에 정확히 없어 가장 비슷한 품목(" + picked.row.i + " · " + picked.row.s + ") 기준으로 계산했습니다. 신고할 때 규격을 다시 확인하세요.");
        bulkStepsEn.push("Note: this item has no exact row in the " + d.en + " table; the closest row (" + picked.row.i + " · " + picked.row.s + ") was used. Confirm the spec when you report it.");
      }
      routes.push({
        id: "bulk",
        tag: { ko: "유상 배출", en: "Paid bulky" },
        title: { ko: "수수료를 내고 내놓는 방법", en: "Pay the sticker fee and put it out" },
        cost: fee,
        row: picked.row,
        exact: picked.itemMatched,
        specExact: picked.specMatched,
        steps: { ko: bulkStepsKo, en: bulkStepsEn },
        phone: d.phone,
        link: d.apply_url,
        icon: "bulk",
      });
    }

    if (!routes.length) {
      routes.push({
        id: "office",
        tag: { ko: "확인 필요", en: "Needs a check" },
        title: { ko: "구청에 한 번만 물어보세요", en: "One quick call to the district office" },
        cost: null,
        steps: {
          ko: [
            "이 품목은 " + d.ko + " 수수료표에 비슷한 항목도 없습니다.",
            "청소과(" + (d.phone || "구청 대표번호") + ")에 전화해 품목과 규격을 말하면 수수료와 배출일을 바로 알려줍니다.",
            "인터넷 신고 창구에서 '기타' 품목으로 접수하는 경우도 많습니다.",
          ],
          en: [
            "This item has no close match in the " + d.en + " fee table.",
            "Call the cleaning department (" + (d.phone || "district switchboard") + ") with the item and its size — they will quote the fee and the pickup day.",
            "Many districts also accept it under a generic 'other' item on their online reporting page.",
          ],
        },
        phone: d.phone,
        link: d.apply_url,
        icon: "bulk",
      });
    }

    // A resale route only leads when the item is in genuinely sellable shape;
    // otherwise it stays as a clearly-labelled alternative after the free routes.
    routes.forEach(function (r) {
      r.rank = ROUTE_ORDER.indexOf(r.id);
      if (r.id === "reuse" && condition !== "good") r.rank = 2.5;
    });
    routes.sort(function (a, b) {
      return a.rank - b.rank;
    });

    var primary = routes[0] || null;
    var f = factors[matGroup] || factors.mixed;
    routes.forEach(function (r) {
      // Only claim a saving against a fee we actually found in the table;
      // an item that is not listed is not "money avoided" for free routes.
      var baseline = fee == null || !picked || !picked.itemMatched ? 0 : fee;
      r.savedKrw = Math.max(0, baseline - r.cost);
      var divert =
        r.id === "bulk"
          ? f.bulkDivert
          : r.id === "reuse"
          ? 1.0
          : r.id === "hazard"
          ? 0.95
          : f.divert;
      r.divertKg = +(it.kg * divert).toFixed(2);
      r.co2Kg = +(r.divertKg * f.co2).toFixed(2);
    });

    var feeRange = rows.length
      ? {
          min: Math.min.apply(null, rows.map(function (r) { return r.f; })),
          max: Math.max.apply(null, rows.map(function (r) { return r.f; })),
        }
      : null;

    return {
      item: it,
      itemName: itemName(it, lang),
      classInfo: cls,
      district: d,
      size: size,
      condition: condition,
      feeRows: rows,
      feeRange: feeRange,
      row: picked ? picked.row : null,
      rowExact: picked ? picked.itemMatched : false,
      specExact: picked ? picked.specMatched : false,
      nearest: nearest,
      fee: fee,
      routes: routes,
      primary: primary,
      saving: primary ? primary.savedKrw : 0,
      resale: it.resale,
      totals: {
        saved: primary ? primary.savedKrw : 0,
        resaleMin: primary && primary.id === "reuse" ? it.resale[0] : 0,
        divertKg: primary ? primary.divertKg : 0,
        co2Kg: primary ? primary.co2Kg : 0,
      },
      factors: f,
    };
  }

  /* ------------------------------------------------------------- analytics */

  function summarise(records) {
    var t = {
      count: records.length,
      saved: 0,
      resale: 0,
      kg: 0,
      co2: 0,
      byItem: {},
      byRoute: {},
      byDistrict: {},
      month: {},
    };
    records.forEach(function (r) {
      t.saved += r.saved || 0;
      t.resale += r.resale || 0;
      t.kg += r.kg || 0;
      t.co2 += r.co2 || 0;
      t.byItem[r.itemId] = (t.byItem[r.itemId] || 0) + 1;
      t.byRoute[r.routeId] = (t.byRoute[r.routeId] || 0) + 1;
      t.byDistrict[r.districtId] = (t.byDistrict[r.districtId] || 0) + 1;
      var m = (r.ts || "").slice(0, 7);
      if (m) t.month[m] = (t.month[m] || 0) + (r.saved || 0);
    });
    t.topItems = Object.keys(t.byItem)
      .map(function (id) {
        return { id: id, n: t.byItem[id] };
      })
      .sort(function (a, b) {
        return b.n - a.n;
      })
      .slice(0, 5);
    return t;
  }

  var API = {
    load: load,
    norm: norm,
    features: features,
    classify: classify,
    verdict: verdict,
    item: item,
    itemName: itemName,
    otherNames: otherNames,
    districts: districts,
    district: district,
    findFeeRows: findFeeRows,
    nearestRows: nearestRows,
    summarise: summarise,
    fmtKrw: fmtKrw,
    get data() {
      return DATA;
    },
  };

  root.Binwise = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
