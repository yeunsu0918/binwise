/* Binwise UI — plain JS, no build step, no framework. */
(function () {
  "use strict";

  var B = window.Binwise;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------ i18n */
  var I18N = {
    en: {
      tagline: "don't pay for what the city takes for free",
      district: "District",
      "tab.scan": "Scan",
      "tab.rules": "District rules",
      "tab.ledger": "My ledger",
      "tab.impact": "Building view",
      "tab.method": "Method",
      "scan.title": "What are you getting rid of?",
      "scan.sub":
        "One line or one photo. Binwise identifies the item, looks up your district's real bulky-waste fee, and shows the route that costs you nothing first.",
      "scan.photo": "Photo",
      "scan.check": "Check",
      "scan.placeholder": "e.g. broken office chair",
      "cond.q": "Still usable?",
      "cond.good": "Like new",
      "cond.used": "Worn",
      "cond.broken": "Broken",
      "size.q": "Size",
      "size.small": "Small",
      "size.medium": "Medium",
      "size.large": "Large",
      "res.conf": "model confidence",
      "res.why": "matched on",
      "res.altnames": "also called",
      "res.notsure": "Not sure what this is. Pick the closest:",
      "res.otherways": "Other ways to get rid of it",
      "res.fee": "Your district's fee table",
      "res.row": "matched row",
      "res.exact": "exact row",
      "res.approx": "closest row — the table has no exact match, please confirm when you report it",
      "res.effective": "effective",
      "res.source": "source",
      "res.saving": "you avoid",
      "res.stickercost": "sticker cost",
      "res.specguessed": "No exact spec matched — pick the right row below if yours differs.",
      "res.kg": "kg kept out of landfill",
      "res.co2": "kg CO₂e avoided (est.)",
      "res.resale": "estimated resale",
      "res.log": "Add to my ledger",
      "res.copy": "Copy steps",
      "res.logged": "Added to your ledger",
      "res.copied": "Steps copied",
      "res.paid": "This one costs money",
      "res.call": "Call",
      "res.open": "Open",
      "photo.needkey":
        "Photo reading needs a free Google AI Studio key (optional — typing works fully without it). Add one in Method, or type the item above.",
      "photo.reading": "Reading the photo…",
      "photo.found": "Photo says:",
      "photo.fail": "Could not read the photo: ",
      "photo.note": "Photo attached — it is kept in this page only.",
      "ledger.title": "My ledger",
      "ledger.sub": "Everything you kept from the paid route, recorded on this device only.",
      "ledger.chart": "Saved by month",
      "ledger.history": "History",
      "ledger.seed": "Load sample month",
      "ledger.export": "Export CSV",
      "ledger.clear": "Clear",
      "ledger.empty": "Nothing logged yet",
      "ledger.emptysub": "Check an item, then press “Add to my ledger”. Your savings and kilos add up here.",
      "ledger.count": "items diverted",
      "ledger.saved": "fees avoided",
      "ledger.kg": "kg diverted",
      "ledger.co2": "kg CO₂e avoided",
      "ledger.sample": "sample data",
      "impact.title": "Building view",
      "impact.sub":
        "What a building manager sees: what people here pay for that they did not have to, and a notice they can pin by the bins.",
      "impact.top": "Most-discarded items here",
      "impact.money": "Money left on the table",
      "impact.notice": "Notice for the bin area",
      "impact.copy": "Copy",
      "impact.download": "Download .txt",
      "impact.scans": "scans logged",
      "impact.free": "went a free route",
      "impact.paid": "paid a sticker",
      "impact.wasted": "paid when it was free",
      "impact.none": "No paid-and-avoidable cases yet. Log a few items to see this.",
      "method.title": "How it works, and what it doesn't do",
      "rules.fee": "Bulky-waste fee table",
      "rules.search": "Search the fee table (e.g. sofa, 냉장고)",
      "rules.rows": "rows",
      "rules.free": "Collected free (district list)",
      "rules.nofree": "This district has no published free-pickup list in our data; major appliances are still free nationwide via 1599-0903.",
      "rules.apply": "Report an item",
      "rules.phone": "Cleaning department",
      "rules.bag": "20 L rubbish bag",
      "rules.disposal": "How to put it out",
      "rules.refund": "Refund",
      "rules.ordinance": "Ordinance",
      "rules.note": "Data note",
      "toast.cleared": "Ledger cleared",
      "toast.seeded": "Sample month loaded",
      "confirm.clear": "Delete every record on this device?",
      "confirm.seed": "This adds 14 sample records so the charts have something to show. Continue?",
    },
    ko: {
      tagline: "돈 안 내고 버릴 수 있는 건 돈 내지 마세요",
      district: "지역",
      "tab.scan": "판정",
      "tab.rules": "지역 규칙",
      "tab.ledger": "내 장부",
      "tab.impact": "건물 관리",
      "tab.method": "방법",
      "scan.title": "무엇을 버리시나요?",
      "scan.sub":
        "한 줄 또는 사진 한 장. 품목을 알아보고 우리 구의 실제 대형폐기물 수수료를 찾아, 돈이 안 드는 방법부터 보여드립니다.",
      "scan.photo": "사진",
      "scan.check": "확인",
      "scan.placeholder": "예: 깨진 사무용 의자",
      "cond.q": "아직 쓸 수 있나요?",
      "cond.good": "새것같음",
      "cond.used": "중고",
      "cond.broken": "고장",
      "size.q": "크기",
      "size.small": "소",
      "size.medium": "중",
      "size.large": "대",
      "res.conf": "모델 신뢰도",
      "res.why": "판단 근거",
      "res.altnames": "다른 이름",
      "res.notsure": "무엇인지 확실하지 않습니다. 가장 가까운 것을 골라주세요:",
      "res.otherways": "다른 처리 방법",
      "res.fee": "우리 구 수수료표",
      "res.row": "적용한 행",
      "res.exact": "정확히 일치",
      "res.approx": "가장 비슷한 행 — 표에 정확한 항목이 없어 신고할 때 규격을 확인하세요",
      "res.effective": "시행",
      "res.source": "출처",
      "res.saving": "아끼는 금액",
      "res.stickercost": "내야 하는 수수료",
      "res.specguessed": "규격이 자동으로 맞지 않았습니다. 아래에서 실제 규격을 골라주세요.",
      "res.kg": "매립 회피 kg",
      "res.co2": "CO₂e 절감 kg (추정)",
      "res.resale": "예상 중고가",
      "res.log": "장부에 기록",
      "res.copy": "단계 복사",
      "res.logged": "장부에 기록했습니다",
      "res.copied": "복사했습니다",
      "res.paid": "이건 돈이 듭니다",
      "res.call": "전화",
      "res.open": "열기",
      "photo.needkey":
        "사진 판독은 구글 AI 스튜디오 키가 있어야 합니다(선택 사항 — 없어도 직접 입력하면 모두 동작합니다). '방법' 탭에서 키를 넣거나 위에 품목을 적어주세요.",
      "photo.reading": "사진을 읽는 중…",
      "photo.found": "사진 판독 결과:",
      "photo.fail": "사진을 읽지 못했습니다: ",
      "photo.note": "사진은 이 페이지 안에서만 쓰입니다.",
      "ledger.title": "내 장부",
      "ledger.sub": "유상 배출을 피해서 아낀 것들을 이 기기에만 기록합니다.",
      "ledger.chart": "월별 절감액",
      "ledger.history": "기록",
      "ledger.seed": "샘플 한 달 넣기",
      "ledger.export": "CSV 내보내기",
      "ledger.clear": "지우기",
      "ledger.empty": "아직 기록이 없습니다",
      "ledger.emptysub": "품목을 확인한 뒤 '장부에 기록'을 누르면 절감액과 무게가 쌓입니다.",
      "ledger.count": "건 처리",
      "ledger.saved": "아낀 수수료",
      "ledger.kg": "매립 회피 kg",
      "ledger.co2": "CO₂e 절감 kg",
      "ledger.sample": "샘플 데이터",
      "impact.title": "건물 관리 화면",
      "impact.sub": "관리사무소가 보는 것: 여기서 안 내도 될 돈을 낸 항목과, 게시판에 붙일 안내문.",
      "impact.top": "여기서 가장 많이 버린 품목",
      "impact.money": "그냥 버린 돈",
      "impact.notice": "분리수거장 게시용 안내문",
      "impact.copy": "복사",
      "impact.download": "txt 내려받기",
      "impact.scans": "기록된 판정",
      "impact.free": "무료 경로 이용",
      "impact.paid": "스티커 구매",
      "impact.wasted": "무료인데 낸 돈",
      "impact.none": "아직 '무료인데 낸' 사례가 없습니다. 몇 건 기록해 보세요.",
      "method.title": "어떻게 동작하고, 무엇은 하지 않는가",
      "rules.fee": "대형폐기물 수수료표",
      "rules.search": "수수료표 검색 (예: 소파, 냉장고)",
      "rules.rows": "행",
      "rules.free": "무상 수거 품목 (구 목록)",
      "rules.nofree": "이 구의 무상수거 목록은 자료에 없습니다. 주요 가전은 전국 공통으로 1599-0903에서 무료 수거됩니다.",
      "rules.apply": "배출 신고",
      "rules.phone": "청소과",
      "rules.bag": "20L 종량제 봉투",
      "rules.disposal": "배출 방법",
      "rules.refund": "환불",
      "rules.ordinance": "조례",
      "rules.note": "데이터 주의",
      "toast.cleared": "장부를 지웠습니다",
      "toast.seeded": "샘플 한 달을 넣었습니다",
      "confirm.clear": "이 기기의 기록을 모두 지울까요?",
      "confirm.seed": "차트를 보여주기 위해 샘플 14건을 넣습니다. 계속할까요?",
    },
  };

  var STATE = {
    lang: "en",
    districtId: "gwangjin",
    condition: "used",
    size: "medium",
    sizeTouched: false,
    itemId: null,
    lastText: "",
    verdict: null,
    records: [],
    rulesQuery: "",
    tab: "scan",
  };

  function L(o) {
    if (!o) return "";
    if (typeof o === "string") return o;
    return o[STATE.lang] || o.en || "";
  }
  function t(k) {
    return (I18N[STATE.lang] || I18N.en)[k] || k;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function krw(v) {
    if (v == null) return "—";
    return "₩" + Number(v).toLocaleString("en-US");
  }

  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem("bw." + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem("bw." + k, JSON.stringify(v));
      } catch (e) {}
    },
  };

  /* ------------------------------------------------------------------ toast */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(function () {
        fallbackCopy(txt);
      });
    }
    fallbackCopy(txt);
    return Promise.resolve();
  }
  function fallbackCopy(txt) {
    var ta = document.createElement("textarea");
    ta.value = txt;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------------- boot */
  function boot() {
    $("#scan-result").innerHTML =
      '<div class="card muted small" id="booting">Loading district tables and the model…</div>';
    STATE.lang = store.get("lang", "en");
    STATE.districtId = store.get("district", "gwangjin");
    STATE.records = store.get("records", []);

    Promise.all([
      fetch("data/catalog.json").then(function (r) { return r.json(); }),
      fetch("data/fees.json").then(function (r) { return r.json(); }),
      fetch("data/model.json").then(function (r) { return r.json(); }),
      fetch("data/factors.json").then(function (r) { return r.json(); }),
    ])
      .then(function (res) {
        B.load({ catalog: res[0], fees: res[1], model: res[2], factors: res[3] });
        init();
      })
      .catch(function (err) {
        $("#scan-result").innerHTML =
          '<div class="card warn">Could not load the data files (' +
          esc(err.message) +
          "). If you opened index.html directly, serve the folder instead: <code>python3 -m http.server</code>.</div>";
      });
  }

  function init() {
    var booting = $("#booting");
    if (booting) booting.remove();
    fillDistricts();
    applyLang();
    bindEvents();
    renderChips();
    renderAll();
    var q = new URLSearchParams(location.search).get("q");
    if (q) {
      $("#query").value = q;
      runCheck();
    }
  }

  function fillDistricts() {
    var sel = $("#district-select");
    sel.innerHTML = B.districts()
      .map(function (d) {
        return '<option value="' + d.id + '">' + esc(L({ ko: d.ko, en: d.en })) + "</option>";
      })
      .join("");
    sel.value = STATE.districtId;
  }

  function applyLang() {
    document.documentElement.lang = STATE.lang;
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      var s = t(k);
      if (s) el.textContent = s;
    });
    $("#query").placeholder = t("scan.placeholder");
    $("#lang-toggle").textContent = STATE.lang === "en" ? "한국어" : "English";
    fillDistricts();
  }

  /* ---------------------------------------------------------------- events */
  function bindEvents() {
    $$(".tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTab(btn.getAttribute("data-tab"));
      });
    });

    $("#lang-toggle").addEventListener("click", function () {
      STATE.lang = STATE.lang === "en" ? "ko" : "en";
      store.set("lang", STATE.lang);
      applyLang();
      renderAll();
      if (STATE.verdict) renderResult(STATE.verdict);
    });

    $("#district-select").addEventListener("change", function (e) {
      STATE.districtId = e.target.value;
      store.set("district", STATE.districtId);
      if (STATE.lastText || STATE.itemId) runCheck();
      renderRules();
      renderMethod();
    });

    $("#scan-form").addEventListener("submit", function (e) {
      e.preventDefault();
      runCheck();
    });

    var q = $("#query");
    q.addEventListener("input", function () {
      suggest(q.value);
    });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape") hideSuggest();
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".scanbar-field")) hideSuggest();
    });

    $("#photo").addEventListener("change", onPhoto);

    $("#ledger-list").addEventListener("click", function (e) {
      var del = e.target.closest("[data-del]");
      if (del) {
        var i = Number(del.getAttribute("data-del"));
        STATE.records.splice(i, 1);
        store.set("records", STATE.records);
        renderLedger();
        renderImpact();
      }
    });

    $("#seed-btn").addEventListener("click", seedLedger);
    $("#export-btn").addEventListener("click", exportCsv);
    $("#clear-btn").addEventListener("click", function () {
      if (!STATE.records.length) return;
      if (!confirm(t("confirm.clear"))) return;
      STATE.records = [];
      store.set("records", STATE.records);
      renderLedger();
      renderImpact();
      toast(t("toast.cleared"));
    });

    $("#copy-notice").addEventListener("click", function () {
      copyText($("#notice").textContent).then(function () {
        toast(t("res.copied"));
      });
    });
    $("#download-notice").addEventListener("click", function () {
      download("binwise-notice.txt", $("#notice").textContent);
    });

    // delegated result actions
    $("#scan-result").addEventListener("click", function (e) {
      var alt = e.target.closest("[data-pick]");
      if (alt) {
        STATE.itemId = alt.getAttribute("data-pick");
        $("#query").value = itemLabel(STATE.itemId);
        runCheck();
        return;
      }
      var cond = e.target.closest("[data-cond]");
      if (cond) {
        STATE.condition = cond.getAttribute("data-cond");
        runCheck();
        return;
      }
      var size = e.target.closest("[data-size]");
      if (size) {
        STATE.size = size.getAttribute("data-size");
        STATE.sizeTouched = true;
        runCheck();
        return;
      }
      if (e.target.closest("#log-btn")) {
        logCurrent();
        return;
      }
      if (e.target.closest("#copy-btn")) {
        copyText(stepsText(STATE.verdict)).then(function () {
          toast(t("res.copied"));
        });
      }
    });

    $("#scan-result").addEventListener("change", function (e) {
      if (e.target.id === "spec-select") {
        var idx = Number(e.target.value);
        var row = STATE.verdict.feeRows[idx];
        if (row) runCheck(row);
      }
    });

    $("#rules-body").addEventListener("input", function (e) {
      if (e.target.id === "rules-search") {
        STATE.rulesQuery = e.target.value;
        renderFeeTable();
      }
    });

    $("#method-body").addEventListener("click", function (e) {
      if (e.target.id === "save-key") {
        var v = $("#vision-key").value.trim();
        window.BinwiseVision.setKey(v);
        renderMethod();
        toast(v ? "Key saved on this device" : "Key removed");
      }
      if (e.target.id === "clear-key") {
        window.BinwiseVision.setKey("");
        renderMethod();
        toast("Key removed");
      }
    });
  }

  function setTab(name) {
    STATE.tab = name;
    $$(".tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$(".panel").forEach(function (p) {
      p.classList.toggle("is-active", p.id === "panel-" + name);
    });
    if (name === "ledger") renderLedger();
    if (name === "impact") renderImpact();
    if (name === "rules") renderRules();
    if (name === "method") renderMethod();
  }

  function renderAll() {
    renderChips();
    if (STATE.tab === "rules") renderRules();
    if (STATE.tab === "ledger") renderLedger();
    if (STATE.tab === "impact") renderImpact();
    if (STATE.tab === "method") renderMethod();
  }

  function inferSize(text) {
    var t = String(text || "").toLowerCase();
    if (/(대형|큰|large|big|\b3\s*-?\s*(인용|seater|seat))/i.test(t)) return "large";
    if (/(소형|작은|small|\b1\s*-?\s*(인용|seater|seat))/i.test(t)) return "small";
    if (/(중형|medium|\b2\s*-?\s*(인용|seater|seat))/i.test(t)) return "medium";
    return null;
  }

  function itemLabel(id) {
    var it = B.item(id);
    if (!it) return "";
    return STATE.lang === "ko" ? it.ko[0] : it.en[0];
  }

  /* --------------------------------------------------------------- suggest */
  var suggestItems = [];
  var suggestCursor = -1;

  function suggest(text) {
    hideSuggest();
    if (!text || text.trim().length < 2) return;
    var c = B.classify(text);
    var list = [{ id: c.id, score: c.score }].concat(c.alternatives || []);
    suggestItems = list
      .filter(function (d) { return B.item(d.id); })
      .slice(0, 5);
    if (!suggestItems.length) return;
    var ul = $("#suggest");
    ul.innerHTML = suggestItems
      .map(function (d) {
        return (
          '<li data-id="' + d.id + '"><span>' +
          esc(itemLabel(d.id)) +
          '</span><span class="conf">' + Math.round(d.score * 100) + "%</span></li>"
        );
      })
      .join("");
    ul.hidden = false;
    suggestCursor = -1;
    $$("#suggest li").forEach(function (li) {
      li.addEventListener("mousedown", function (e) {
        e.preventDefault();
        STATE.itemId = li.getAttribute("data-id");
        STATE.sizeTouched = false;
        $("#query").value = itemLabel(STATE.itemId);
        hideSuggest();
        runCheck();
      });
    });
  }

  function hideSuggest() {
    var ul = $("#suggest");
    if (ul) ul.hidden = true;
  }

  function renderChips() {
    var samples =
      STATE.lang === "ko"
        ? ["깨진 사무용 의자", "안 쓰는 냉장고", "택배 상자", "다 쓴 건전지", "3인용 소파", "유통기한 지난 약"]
        : ["broken office chair", "old refrigerator", "cardboard box", "used batteries", "3-seat sofa", "expired medicine"];
    $("#chips").innerHTML = samples
      .map(function (s) {
        return '<button class="chip" type="button" data-sample="' + esc(s) + '">' + esc(s) + "</button>";
      })
      .join("");
    $$("#chips .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.itemId = null;
        STATE.sizeTouched = false;
        $("#query").value = b.getAttribute("data-sample");
        runCheck();
      });
    });
  }

  /* ------------------------------------------------------------------ check */
  function runCheck(forceRow) {
    var text = $("#query").value.trim();
    if (!text && !STATE.itemId) {
      $("#scan-result").innerHTML =
        '<div class="card warn">' + esc(t("scan.placeholder")) + "</div>";
      return;
    }
    STATE.lastText = text;
    var size = STATE.sizeTouched ? STATE.size : inferSize(text) || STATE.size;
    var v = B.verdict({
      text: text,
      itemId: STATE.itemId || undefined,
      districtId: STATE.districtId,
      size: size,
      condition: STATE.condition,
      forceRow: forceRow || null,
      lang: STATE.lang,
    });
    if (!v) {
      $("#scan-result").innerHTML = '<div class="card warn">' + esc(t("res.notsure")) + "</div>";
      return;
    }
    STATE.verdict = v;
    renderResult(v);
  }

  /* ----------------------------------------------------------- result render */
  function renderResult(v) {
    var it = v.item;
    var lang = STATE.lang;
    var name = lang === "ko" ? it.ko[0] : it.en[0];
    var others = (lang === "ko" ? it.ko : it.en).slice(1, 4).join(" · ");
    var cls = v.classInfo;
    var p = v.primary;
    var html = "";

    /* identity + confidence */
    html += '<div class="card">';
    html += '<div class="verdict-head"><div class="verdict-id">';
    html += '<div class="item-icon">' + iconFor(it) + "</div>";
    html += "<div><h2>" + esc(name) + "</h2>";
    if (others) html += '<div class="alt-names">' + esc(t("res.altnames")) + ": " + esc(others) + "</div>";
    html += "</div></div>";
    if (cls) {
      html +=
        '<div class="confidence"><div class="label"><span>' +
        esc(t("res.conf")) +
        "</span><span>" +
        Math.round(cls.score * 100) +
        '%</span></div><div class="bar"><i style="width:' +
        Math.round(cls.score * 100) +
        '%"></i></div></div>';
    }
    html += "</div>";

    if (cls && cls.terms && cls.terms.length) {
      html += '<div class="why">' + esc(t("res.why")) + ": <b>" + esc(cls.terms.join(", ")) + "</b></div>";
    }

    if (cls && !cls.confident) {
      html += '<div class="warn" style="margin-top:12px">' + esc(t("res.notsure"));
      html += '<div class="chips" style="margin:8px 0 0">';
      var cands = [{ id: cls.id, score: cls.score }].concat(cls.alternatives || []);
      cands.slice(0, 5).forEach(function (c) {
        if (!B.item(c.id)) return;
        html +=
          '<button class="chip" type="button" data-pick="' +
          c.id +
          '">' +
          esc(itemLabel(c.id)) +
          " · " +
          Math.round(c.score * 100) +
          "%</button>";
      });
      html += "</div></div>";
    }

    /* controls */
    html += '<div class="fee-row" style="margin-top:14px">';
    html += '<span class="muted small">' + esc(t("cond.q")) + "</span>";
    html += '<div class="seg">';
    ["good", "used", "broken"].forEach(function (c) {
      html +=
        '<button type="button" data-cond="' + c + '" class="' + (STATE.condition === c ? "is-on" : "") + '">' +
        esc(t("cond." + c)) +
        "</button>";
    });
    html += "</div>";
    html += '<span class="muted small" style="margin-left:8px">' + esc(t("size.q")) + "</span>";
    html += '<div class="seg">';
    ["small", "medium", "large"].forEach(function (s) {
      html +=
        '<button type="button" data-size="' + s + '" class="' + (v.size === s ? "is-on" : "") + '">' +
        esc(t("size." + s)) +
        "</button>";
    });
    html += "</div></div></div>";

    /* primary route */
    if (p) {
      var paid = p.id === "bulk" || p.id === "office";
      html += '<div class="card route-main' + (paid ? " is-paid" : "") + '">';
      html += '<div class="route-top"><div>';
      html += '<span class="badge ' + p.id + '">' + esc(L(p.tag)) + "</span>";
      html += '<div class="route-title" style="margin-top:6px">' + esc(L(p.title)) + "</div>";
      html += "</div>";
      html +=
        '<div class="cost ' + (p.cost === 0 ? "zero" : "") + '">' +
        (p.cost == null ? esc(t("res.paid")) : krw(p.cost)) +
        "</div></div>";
      html += '<ol class="steps">' + L(p.steps).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
      html += '<div class="links">';
      if (p.phone) html += '<a href="tel:' + esc(p.phone) + '">📞 ' + esc(p.phone) + "</a>";
      if (p.link) html += '<a href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(t("res.open")) + " ↗</a>";
      html += "</div></div>";
    }

    /* savings strip */
    html += '<div class="savings">';
    if (p && p.cost > 0) html += savePill(krw(p.cost), t("res.stickercost"));
    else html += savePill(krw(p ? p.savedKrw : 0), t("res.saving"));
    html += savePill((p ? p.divertKg : 0) + " kg", t("res.kg"));
    html += savePill((p ? p.co2Kg : 0) + " kg", t("res.co2"));
    if (p && p.id === "reuse" && it.resale) {
      html += savePill(krw(it.resale[0]) + "–" + krw(it.resale[1]).replace("₩", ""), t("res.resale"));
    }
    html += "</div>";

    /* fee table panel */
    html += '<div class="card fee-panel">';
    html += "<h3>" + esc(t("res.fee")) + "</h3>";
    if (v.row) {
      html += '<div class="fee-row"><strong>' + esc(v.row.i) + "</strong>";
      if (v.feeRows && v.feeRows.length > 1) {
        html += '<select id="spec-select" aria-label="spec">';
        v.feeRows.forEach(function (r, i) {
          var sel = r === v.row ? " selected" : "";
          html += '<option value="' + i + '"' + sel + ">" + esc(r.s) + " — " + krw(r.f) + "</option>";
        });
        html += "</select>";
      } else {
        html += "<span>" + esc(v.row.s) + "</span>";
      }
      html += '<span style="margin-left:auto" class="cost">' + krw(v.row.f) + "</span></div>";
      html +=
        '<div class="muted small">' +
        esc(v.district.ko + " · " + L(v.district.ordinance)) +
        " · " +
        esc(t("res.effective")) +
        " " +
        esc(v.district.effective) +
        ' · <a href="' +
        esc(v.district.source_url) +
        '" target="_blank" rel="noopener">' +
        esc(t("res.source")) +
        " ↗</a></div>";
      if (!v.rowExact) html += '<div class="warn">' + esc(t("res.approx")) + "</div>";
      else if (!v.specExact && v.feeRows.length > 1) html += '<div class="warn">' + esc(t("res.specguessed")) + "</div>";
    } else {
      html += '<div class="warn">' + esc(t("res.approx")) + "</div>";
    }
    if (v.feeRange && v.feeRange.min !== v.feeRange.max) {
      html +=
        '<div class="muted small">' +
        esc(L({ ko: "이 품목의 수수료 범위", en: "Fee range for this item" })) +
        ": " + krw(v.feeRange.min) + " – " + krw(v.feeRange.max) + "</div>";
    }
    html += "</div>";

    /* alternatives */
    var alts = v.routes.slice(1);
    if (alts.length) {
      html += '<div class="alt-routes"><div class="muted small" style="margin-left:4px">' + esc(t("res.otherways")) + "</div>";
      alts.forEach(function (r) {
        html += '<details class="alt"><summary><span><span class="badge ' + r.id + '">' + esc(L(r.tag)) + "</span> " +
          esc(L(r.title)) +
          '</span><span class="muted small">' + (r.cost == null ? "" : krw(r.cost)) + "</span></summary>";
        html += '<div class="body"><ol class="steps">';
        html += L(r.steps).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
        html += "</ol>";
        html += '<div class="links">';
        if (r.phone) html += '<a href="tel:' + esc(r.phone) + '">📞 ' + esc(r.phone) + "</a>";
        if (r.link) html += '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(t("res.open")) + " ↗</a>";
        html += "</div></div></details>";
      });
      html += "</div>";
    }

    /* actions */
    html += '<div class="actions"><button type="button" class="solid" id="log-btn">' + esc(t("res.log")) + "</button>";
    html += '<button type="button" class="outline" id="copy-btn">' + esc(t("res.copy")) + "</button></div>";

    $("#scan-result").innerHTML = html;
  }

  function savePill(n, k) {
    return '<div class="save-pill"><div class="n">' + n + '</div><div class="k">' + esc(k) + "</div></div>";
  }

  function iconFor(it) {
    if (it.cat === "appliance") return "🔌";
    if (it.cat === "furniture") return "🪑";
    if (it.cat === "hazard") return "⚠️";
    if (it.cat === "recycle") return "♻️";
    if (it.cat === "sport") return "🚲";
    if (it.cat === "baby") return "🧸";
    if (it.cat === "textile") return "🧵";
    return "📦";
  }

  function stepsText(v) {
    if (!v || !v.primary) return "";
    var it = v.item;
    var name = STATE.lang === "ko" ? it.ko[0] : it.en[0];
    var lines = [];
    lines.push(name + " — " + L(v.district.short) + " (" + v.district.effective + ")");
    lines.push(L(v.primary.title) + " · " + (v.primary.cost === 0 ? "₩0" : krw(v.primary.cost)));
    L(v.primary.steps).forEach(function (s, i) { lines.push(i + 1 + ". " + s); });
    if (v.primary.phone) lines.push("☎ " + v.primary.phone);
    if (v.row) lines.push("Fee table row: " + v.row.i + " · " + v.row.s + " · " + krw(v.row.f));
    return lines.join("\n");
  }

  /* ----------------------------------------------------------------- ledger */
  function logCurrent() {
    var v = STATE.verdict;
    if (!v) return;
    var maxSaving = 0;
    v.routes.forEach(function (r) {
      if (r.savedKrw > maxSaving) maxSaving = r.savedKrw;
    });
    STATE.records.unshift({
      ts: new Date().toISOString(),
      itemId: v.item.id,
      districtId: v.district.id,
      routeId: v.primary.id,
      fee: v.fee || 0,
      saved: v.primary.savedKrw || 0,
      maxSaving: maxSaving,
      kg: v.primary.divertKg || 0,
      co2: v.primary.co2Kg || 0,
      text: STATE.lastText || "",
    });
    if (STATE.records.length > 500) STATE.records.length = 500;
    store.set("records", STATE.records);
    toast(t("res.logged"));
    if (STATE.tab === "ledger") renderLedger();
    if (STATE.tab === "impact") renderImpact();
  }

  function renderLedger() {
    var s = B.summarise(STATE.records);
    $("#ledger-stats").innerHTML = [
      stat(s.count, t("ledger.count")),
      stat(krw(s.saved), t("ledger.saved")),
      stat(s.kg.toFixed(1) + " kg", t("ledger.kg")),
      stat(s.co2.toFixed(1) + " kg", t("ledger.co2")),
    ].join("");

    var list = $("#ledger-list");
    if (!STATE.records.length) {
      list.innerHTML =
        '<div class="empty"><strong>' + esc(t("ledger.empty")) + "</strong>" + esc(t("ledger.emptysub")) + "</div>";
      $("#chart-note").textContent = "";
      drawChart({});
      return;
    }
    var byMonth = {};
    STATE.records.forEach(function (r) {
      var m = (r.ts || "").slice(0, 7);
      byMonth[m] = (byMonth[m] || 0) + (r.saved || 0);
    });
    drawChart(byMonth);
    $("#chart-note").textContent =
      Object.keys(byMonth).length + (STATE.lang === "ko" ? "개월" : Object.keys(byMonth).length === 1 ? " month" : " months");

    list.innerHTML = STATE.records
      .slice(0, 80)
      .map(function (r, i) {
        var it = B.item(r.itemId);
        var d = B.district(r.districtId);
        var nm = it ? (STATE.lang === "ko" ? it.ko[0] : it.en[0]) : r.itemId;
        var date = (r.ts || "").slice(0, 10);
        return (
          '<div class="rec"><div class="main"><div class="t">' +
          esc(nm) +
          '</div><div class="m">' +
          esc(date) +
          " · " +
          esc(d ? L(d.short) : r.districtId) +
          " · " +
          esc(routeLabel(r.routeId)) +
          '</div></div><div class="amt">' +
          (r.saved ? krw(r.saved) : "—") +
          '<span class="sub">' +
          (r.kg || 0) +
          " kg</span></div>" +
          '<button class="icon-btn" data-del="' + i + '" aria-label="delete">✕</button>' +
          "</div>"
        );
      })
      .join("");
  }

  function routeLabel(id) {
    var m = {
      hazard: { ko: "유해 수거함", en: "Hazardous drop-off" },
      reuse: { ko: "재사용·판매", en: "Reuse / resale" },
      free: { ko: "무상 수거", en: "Free pickup" },
      recycle: { ko: "분리배출", en: "Recycling" },
      bulk: { ko: "유상 배출", en: "Paid bulky" },
      office: { ko: "구청 확인", en: "District check" },
    };
    return L(m[id] || { ko: id, en: id });
  }

  function stat(n, k) {
    return '<div class="stat"><div class="n">' + esc(n) + '</div><div class="k">' + esc(k) + "</div></div>";
  }

  function drawChart(byMonth) {
    var canvas = $("#chart");
    if (!canvas) return;
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 600;
    var h = 180;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var months = Object.keys(byMonth).sort().slice(-6);
    if (!months.length) {
      ctx.fillStyle = "#9aa8a0";
      ctx.font = "13px -apple-system, sans-serif";
      ctx.fillText("—", w / 2 - 4, h / 2);
      return;
    }
    var max = Math.max.apply(null, months.map(function (m) { return byMonth[m]; }).concat([1]));
    var pad = 26;
    var bw = (w - pad * 2) / months.length;
    months.forEach(function (m, i) {
      var val = byMonth[m];
      var bh = Math.max(2, ((h - 46) * val) / max);
      var x = pad + i * bw + bw * 0.18;
      var y = h - 26 - bh;
      ctx.fillStyle = "#16a06a";
      roundRect(ctx, x, y, bw * 0.64, bh, 6);
      ctx.fillStyle = "#6b7f74";
      ctx.font = "11px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.slice(2), x + bw * 0.32, h - 9);
      ctx.fillStyle = "#10231c";
      ctx.font = "600 11px -apple-system, sans-serif";
      ctx.fillText(val >= 1000 ? Math.round(val / 1000) + "k" : String(val), x + bw * 0.32, y - 5);
    });
    ctx.textAlign = "left";
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function exportCsv() {
    var rows = [["timestamp", "item_id", "item_en", "district", "route", "fee_krw", "saved_krw", "kg", "co2e_kg", "text"]];
    STATE.records.forEach(function (r) {
      var it = B.item(r.itemId);
      rows.push([
        r.ts,
        r.itemId,
        it ? it.en[0] : "",
        r.districtId,
        r.routeId,
        r.fee || 0,
        r.saved || 0,
        r.kg || 0,
        r.co2 || 0,
        '"' + String(r.text || "").replace(/"/g, '""') + '"',
      ]);
    });
    download(
      "binwise-ledger.csv",
      rows.map(function (r) { return r.join(","); }).join("\n"),
      "text/csv"
    );
  }

  function seedLedger() {
    if (!confirm(t("confirm.seed"))) return;
    var samples = [
      ["office_chair", "gwangjin", "reuse", "good", 3],
      ["refrigerator", "namdong", "free", "used", 4],
      ["sofa", "gwangjin", "bulk", "broken", 6],
      ["cardboard", "gwangjin", "recycle", "used", 11],
      ["washing_machine", "namdong", "free", "used", 9],
      ["mattress", "gwangjin", "bulk", "broken", 12],
      ["battery", "gwangjin", "hazard", "used", 8],
      ["bicycle", "namdong", "reuse", "good", 14],
      ["desk", "gwangjin", "bulk", "broken", 17],
      ["tv", "gangnam", "free", "used", 15],
      ["blanket", "gwangjin", "reuse", "good", 19],
      ["vinyl", "gwangjin", "recycle", "used", 21],
      ["air_conditioner", "namdong", "free", "used", 23],
      // two households paid a sticker for something the district collects free:
      // this is the number the building view exists to show
      ["refrigerator", "gwangjin", "bulk", "used", 13],
      ["air_conditioner", "gwangjin", "bulk", "used", 16],
      ["pillow", "gwangjin", "recycle", "used", 18],
    ];
    samples.forEach(function (s) {
      var v = B.verdict({ itemId: s[0], districtId: s[1], condition: s[3], size: "medium" });
      var maxSaving = 0;
      v.routes.forEach(function (r) { if (r.savedKrw > maxSaving) maxSaving = r.savedKrw; });
      // keep the seeded route honest: use the route the person actually took
      var route = null;
      v.routes.forEach(function (r) { if (r.id === s[2]) route = r; });
      if (!route) route = v.primary;
      var d = new Date();
      d.setDate(d.getDate() - s[4]);
      STATE.records.push({
        ts: d.toISOString(),
        itemId: s[0],
        districtId: s[1],
        routeId: route.id,
        fee: v.fee || 0,
        saved: route.savedKrw || 0,
        maxSaving: maxSaving,
        kg: route.divertKg || 0,
        co2: route.co2Kg || 0,
        text: "sample",
      });
    });
    STATE.records.sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    store.set("records", STATE.records);
    renderLedger();
    renderImpact();
    toast(t("toast.seeded"));
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  /* ----------------------------------------------------------------- impact */
  function renderImpact() {
    var s = B.summarise(STATE.records);
    var paid = STATE.records.filter(function (r) { return r.routeId === "bulk" || r.routeId === "office"; });
    var free = STATE.records.length - paid.length;
    var wasted = paid.reduce(function (a, r) { return a + (r.maxSaving || 0); }, 0);

    $("#impact-stats").innerHTML = [
      stat(s.count, t("impact.scans")),
      stat(free, t("impact.free")),
      stat(paid.length, t("impact.paid")),
      stat(krw(wasted), t("impact.wasted")),
    ].join("");

    var top = s.topItems;
    if (!top.length) {
      $("#impact-top").innerHTML = '<p class="muted small">' + esc(t("ledger.empty")) + "</p>";
    } else {
      var max = top[0].n;
      $("#impact-top").innerHTML = top
        .map(function (x) {
          var nm = itemLabel(x.id);
          return (
            '<div class="bar-row"><span>' + esc(nm) + '</span><span class="n">' + x.n + "</span>" +
            '<span class="track"><i style="width:' + Math.round((x.n / max) * 100) + '%"></i></span></div>'
          );
        })
        .join("");
    }

    var leftByItem = {};
    paid.forEach(function (r) {
      if ((r.maxSaving || 0) > 0) leftByItem[r.itemId] = (leftByItem[r.itemId] || 0) + r.maxSaving;
    });
    var keys = Object.keys(leftByItem).sort(function (a, b) { return leftByItem[b] - leftByItem[a]; });
    $("#impact-money").innerHTML = keys.length
      ? '<ul class="steps" style="margin-top:6px">' +
        keys
          .slice(0, 5)
          .map(function (k) {
            return "<li>" + esc(itemLabel(k)) + " — <b>" + krw(leftByItem[k]) + "</b></li>";
          })
          .join("") +
        "</ul>"
      : '<p class="muted small">' + esc(t("impact.none")) + "</p>";

    $("#notice").textContent = buildNotice(s, leftByItem);
  }

  function buildNotice(s, leftByItem) {
    var d = B.district(STATE.districtId);
    var ko = STATE.lang === "ko";
    var out = [];
    var month = new Date().toISOString().slice(0, 7);
    out.push(ko ? "[안내] 대형폐기물, 이렇게 버리면 돈이 안 듭니다" : "[NOTICE] Bulky waste — the free way out");
    out.push(ko ? L(d.ko) + " · " + month + " 기준" : L(d.short) + ", " + month);
    out.push("");
    if (s.topItems.length) {
      out.push(ko ? "이 건물에서 자주 나온 품목" : "Most frequent items here");
      s.topItems.forEach(function (x, i) {
        out.push(" " + (i + 1) + ". " + itemLabel(x.id) + " (" + x.n + ")");
      });
      out.push("");
    }
    out.push(ko ? "버리기 전에 확인하세요" : "Check before you pay");
    out.push(
      ko
        ? " 1. 냉장고·세탁기·에어컨·TV는 폐가전 무상방문수거 1599-0903 (1대부터 무료)"
        : " 1. Fridges, washers, ACs and TVs: free nationwide pickup 1599-0903 (free from one unit)"
    );
    out.push(
      ko
        ? " 2. 신품을 살 때는 판매점이 기존 제품을 무상 회수해야 합니다"
        : " 2. When you buy a replacement, the retailer must take the old one back for free"
    );
    out.push(ko ? " 3. 폐건전지·폐의약품·형광등은 전용 수거함으로" : " 3. Batteries, medicine and lamps go to dedicated boxes");
    out.push(ko ? " 4. 그 외 대형폐기물은 " + L(d.ko) + " 수수료표 확인 후 신고" : " 4. Everything else: check the " + L(d.short) + " fee table, then report it");
    if (Object.keys(leftByItem).length) {
      out.push("");
      out.push(
        ko
          ? "지난달 이 건물에서 무료로 버릴 수 있었는데 수수료를 낸 금액: 약 " +
            krw(Object.keys(leftByItem).reduce(function (a, k) { return a + leftByItem[k]; }, 0))
          : "Paid last month although a free route existed: about " +
            krw(Object.keys(leftByItem).reduce(function (a, k) { return a + leftByItem[k]; }, 0))
      );
    }
    out.push("");
    out.push(ko ? "문의 " + (d.phone || "구청") : "Contact " + (d.phone || "district office"));
    return out.join("\n");
  }

  /* ------------------------------------------------------------------ rules */
  function renderRules() {
    var d = B.district(STATE.districtId);
    var ko = STATE.lang === "ko";
    $("#rules-title").textContent = L({ ko: d.ko, en: d.en }) + " — " + t("tab.rules");
    $("#rules-sub").textContent = L(d.ordinance) + " · " + t("res.effective") + " " + d.effective;

    var html = '<div class="card rule-block"><dl class="kv">';
    html += "<dt>" + esc(t("rules.ordinance")) + "</dt><dd>" + esc(L(d.ordinance)) + "</dd>";
    html += "<dt>" + esc(t("rules.apply")) + '</dt><dd><a href="' + esc(d.apply_url) + '" target="_blank" rel="noopener">' + esc(d.apply_url) + " ↗</a></dd>";
    if (d.phone) html += "<dt>" + esc(t("rules.phone")) + '</dt><dd><a href="tel:' + esc(d.phone) + '">' + esc(d.phone) + "</a></dd>";
    if (d.bag20l) html += "<dt>" + esc(t("rules.bag")) + "</dt><dd>" + krw(d.bag20l) + "</dd>";
    html += "<dt>" + esc(t("rules.disposal")) + "</dt><dd>" + esc(L(d.disposal)) + "</dd>";
    if (d.refund) html += "<dt>" + esc(t("rules.refund")) + "</dt><dd>" + esc(L(d.refund)) + "</dd>";
    html += "<dt>" + esc(t("rules.note")) + "</dt><dd>" + esc(L(d.source_note)) + "</dd>";
    html += "</dl></div>";

    html += '<div class="card rule-block"><h3>' + esc(t("rules.free")) + "</h3>";
    if (d.freePickup && d.freePickup.length) {
      html += '<div class="free-list">' + d.freePickup.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
    } else {
      html += '<p class="muted small" style="margin-top:8px">' + esc(t("rules.nofree")) + "</p>";
    }
    html += "</div>";

    html += '<div class="card rule-block"><h3>' + esc(t("rules.fee")) + " · " + d.rowCount + " " + t("rules.rows") + "</h3>";
    html += '<div class="search-row"><input id="rules-search" type="search" placeholder="' + esc(t("rules.search")) + '" value="' + esc(STATE.rulesQuery) + '"></div>';
    html += '<div class="table-wrap"><table><thead><tr><th>' +
      esc(L({ ko: "품목", en: "Item" })) + "</th><th>" + esc(L({ ko: "규격", en: "Spec" })) +
      "</th><th>" + esc(L({ ko: "수수료", en: "Fee" })) + "</th></tr></thead><tbody id=\"fee-rows\"></tbody></table></div></div>";

    $("#rules-body").innerHTML = html;
    renderFeeTable();
  }

  function renderFeeTable() {
    var d = B.district(STATE.districtId);
    var q = (STATE.rulesQuery || "").trim().toLowerCase();
    var rows = d.rows.filter(function (r) {
      if (!q) return true;
      return (r.i + " " + r.s + " " + r.c).toLowerCase().indexOf(q) !== -1;
    });
    var body = $("#fee-rows");
    if (!body) return;
    body.innerHTML = rows
      .slice(0, 400)
      .map(function (r) {
        return "<tr><td>" + esc(r.i) + '</td><td class="muted">' + esc(r.s) + '</td><td class="num">' + krw(r.f) + "</td></tr>";
      })
      .join("");
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="3" class="muted">' + esc(t("rules.search")) + "</td></tr>";
    }
  }

  /* ----------------------------------------------------------------- method */
  function renderMethod() {
    var m = B.data.model.metrics;
    var ko = STATE.lang === "ko";
    var key = window.BinwiseVision ? window.BinwiseVision.getKey() : "";
    var html = '<div class="method-grid">';

    html += '<div class="card"><h3>' + esc(L({ ko: "판정은 세 단계입니다", en: "Three steps, no black box" })) + "</h3><ul>";
    html +=
      "<li>" +
      esc(L({
        ko: "① 품목 식별 — 브라우저에서 바로 도는 로지스틱 회귀 분류기. 서버도 API 키도 필요 없습니다.",
        en: "① Identify — a logistic-regression classifier that runs in your browser. No server, no API key.",
      })) +
      "</li>";
    html +=
      "<li>" +
      esc(L({
        ko: "② 규칙 판정 — 우리 구 조례 별표에서 품목·규격을 찾아 금액을 정합니다. 모델은 금액을 만들지 않습니다.",
        en: "② Rule engine — the district's ordinance table supplies the item, spec and fee. The model never invents a price.",
      })) +
      "</li>";
    html +=
      "<li>" +
      esc(L({
        ko: "③ 경로 정렬 — 무상수거·재사용·분리배출을 먼저, 유상 배출을 마지막에 둡니다.",
        en: "③ Route ranking — free pickup, reuse and recycling come first; the paid sticker is the fallback.",
      })) +
      "</li></ul></div>";

    html += '<div class="card"><h3>' + esc(L({ ko: "분류기 성능 (실측)", en: "Classifier performance (measured)" })) + "</h3>";
    html += '<table class="metric-table">';
    html += metricRow(L({ ko: "학습 문장", en: "Training utterances" }), m.corpusSize);
    html += metricRow(L({ ko: "학습/검증 분리", en: "Train / holdout" }), m.trainSize + " / " + m.holdoutSize);
    html += metricRow(L({ ko: "템플릿 홀드아웃 정확도", en: "Template holdout accuracy" }), (m.holdoutAccuracy * 100).toFixed(1) + "%");
    html += metricRow(L({ ko: "손으로 쓴 벤치마크 정확도", en: "Hand-written benchmark accuracy" }), (m.benchmarkAccuracy * 100).toFixed(1) + "%");
    html += metricRow(L({ ko: "유보 기준 신뢰도", en: "Abstain threshold" }), m.abstainThreshold);
    html += metricRow(L({ ko: "응답 커버리지 / 정밀도", en: "Answered coverage / precision" }), (m.answeredCoverage * 100).toFixed(0) + "% / " + (m.answeredPrecision * 100).toFixed(0) + "%");
    html += "</table>";
    html += '<p class="muted small" style="margin-top:8px">' + esc(L({
      ko: "벤치마크는 학습에 쓰지 않은 문장 " + m.benchmarkSize + "건입니다. 확신이 낮으면 앱이 답을 단정하지 않고 후보를 보여줍니다.",
      en: "The benchmark is " + m.benchmarkSize + " sentences kept out of training. When confidence is low the app refuses to guess and shows candidates instead.",
    })) + "</p></div>";

    html += '<div class="card"><h3>' + esc(L({ ko: "수수료 데이터 출처", en: "Where the fee data comes from" })) + "</h3><ul>";
    B.districts().forEach(function (d) {
      html +=
        "<li><b>" + esc(L(d.ko)) + "</b> — " + esc(L(d.ordinance)) + " · " + esc(t("res.effective")) + " " + esc(d.effective) +
        " · " + d.rowCount + " " + esc(t("rules.rows")) +
        ' · <a href="' + esc(d.source_url) + '" target="_blank" rel="noopener">' + esc(t("res.source")) + " ↗</a></li>";
    });
    html += "</ul><p class=\"muted small\" style=\"margin-top:8px\">" + esc(L({
      ko: "조례 별표를 그대로 옮겼고, 표에 없는 품목은 '가장 비슷한 행'으로 계산한 뒤 화면에 그 사실을 표시합니다.",
      en: "Transcribed from each ordinance table. When a table has no exact row we compute from the closest row and say so on screen.",
    })) + "</p></div>";

    html += '<div class="card"><h3>' + esc(L({ ko: "사진 판독 (선택)", en: "Photo reading (optional)" })) + "</h3>";
    html += '<p class="muted small">' + esc(L({
      ko: "본인 구글 AI 스튜디오 키를 넣으면 사진에서 품목 이름을 읽어 옵니다. 키는 이 브라우저에만 저장되고, 분류·수수료·경로 판단은 여전히 기기 안에서 이뤄집니다.",
      en: "Add your own Google AI Studio key and a photo is turned into an item label. The key stays in this browser; classification, fees and routing still happen on-device.",
    })) + "</p>";
    html += '<div class="key-row"><input id="vision-key" type="password" placeholder="' + (key ? "•••••••• saved" : "AIza…") + '">' +
      '<button class="outline" id="save-key" type="button">' + esc(L({ ko: "저장", en: "Save" })) + "</button>" +
      (key ? '<button class="outline danger" id="clear-key" type="button">' + esc(L({ ko: "삭제", en: "Remove" })) + "</button>" : "") +
      "</div></div>";

    html += '<div class="card"><h3>' + esc(L({ ko: "하지 않는 것", en: "What it does not do" })) + "</h3><ul>";
    html +=
      "<li>" +
      esc(L({
        ko: "수수료를 대신 내지 않습니다. 신고·결제는 구청 창구에서 본인이 합니다.",
        en: "It never pays a fee for you. Reporting and payment happen at the district's own channel.",
      })) +
      "</li>";
    html +=
      "<li>" +
      esc(L({
        ko: "모든 지자체를 지원하지 않습니다. 지금은 3개 구의 조례 별표만 들어 있고, 다른 구는 같은 형식으로 추가할 수 있습니다.",
        en: "It does not cover every district yet — three ordinance tables ship today; adding another is one data file.",
      })) +
      "</li>";
    html +=
      "<li>" +
      esc(L({
        ko: "탄소·무게는 추정치입니다. 계수는 data/factors.json에 있고 근거를 함께 적어 두었습니다.",
        en: "Weight and CO₂e are estimates. The factors live in data/factors.json with their basis written down.",
      })) +
      "</li></ul></div>";

    html += "</div>";
    $("#method-body").innerHTML = html;
  }

  function metricRow(k, v) {
    return "<tr><td>" + esc(k) + "</td><td>" + esc(v) + "</td></tr>";
  }

  /* ------------------------------------------------------------------ photo */
  function onPhoto(e) {
    var file = e.target.files && e.target.files[0];
    var note = $("#photo-note");
    var prev = $("#photo-preview");
    if (!file) return;
    prev.hidden = false;
    prev.innerHTML = '<img alt="attached" src="' + URL.createObjectURL(file) + '">';
    note.hidden = false;

    if (!window.BinwiseVision || !window.BinwiseVision.getKey()) {
      note.textContent = t("photo.needkey");
      $("#query").focus();
      return;
    }
    note.textContent = t("photo.reading");
    window.BinwiseVision.read(file)
      .then(function (r) {
        note.textContent = t("photo.found") + " " + (r.label || "");
        var q = [r.item, r.korean].filter(Boolean).join(" ");
        if (q) {
          $("#query").value = q;
          if (r.condition) STATE.condition = r.condition;
          if (r.size) STATE.size = r.size;
          STATE.itemId = null;
          runCheck();
        }
      })
      .catch(function (err) {
        note.textContent = t("photo.fail") + err.message;
      });
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
