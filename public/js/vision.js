/* Optional photo reader.
 *
 * Binwise works fully without this file: the on-device classifier handles
 * text. If the user pastes their own Google AI Studio key, a photo is turned
 * into a short label by Gemini and that label is then grounded in the local
 * catalog by the same on-device classifier — vision proposes, the catalog and
 * the rule engine decide. The key never leaves the browser except to Google's
 * endpoint, and is stored in localStorage on this device only.
 */
(function (root) {
  "use strict";

  var KEY_STORAGE = "bw.visionKey";
  var MODEL = "gemini-2.0-flash";

  function getKey() {
    try {
      return localStorage.getItem(KEY_STORAGE) || "";
    } catch (e) {
      return "";
    }
  }

  function setKey(k) {
    try {
      if (k) localStorage.setItem(KEY_STORAGE, k.trim());
      else localStorage.removeItem(KEY_STORAGE);
    } catch (e) {}
  }

  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var s = String(reader.result || "");
        resolve({ data: s.split(",")[1] || "", mime: file.type || "image/jpeg" });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  var PROMPT =
    "You help a South Korean household dispose of one thing. Look at the photo and name the single " +
    "object the person is most likely throwing away. Answer with JSON only, no prose: " +
    '{"item": "short English name", "korean": "짧은 한국어 이름", "confidence": 0.0-1.0, ' +
    '"condition": "good|used|broken", "size": "small|medium|large"}';

  async function read(file) {
    var key = getKey();
    if (!key) throw new Error("no-key");
    var img = await fileToBase64(file);
    var body = {
      contents: [
        {
          parts: [{ text: PROMPT }, { inline_data: { mime_type: img.mime, data: img.data } }],
        },
      ],
      generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
    };
    var res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        MODEL +
        ":generateContent?key=" +
        encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );
    if (!res.ok) {
      var txt = await res.text().catch(function () {
        return "";
      });
      throw new Error("vision-http-" + res.status + (txt ? ": " + txt.slice(0, 160) : ""));
    }
    var json = await res.json();
    var text =
      json &&
      json.candidates &&
      json.candidates[0] &&
      json.candidates[0].content &&
      json.candidates[0].content.parts &&
      json.candidates[0].content.parts.map(function (p) {
        return p.text || "";
      }).join("");
    if (!text) throw new Error("vision-empty");
    var parsed;
    try {
      parsed = JSON.parse(text.replace(/^```json\s*|```$/g, "").trim());
    } catch (e) {
      throw new Error("vision-parse");
    }
    return {
      label: [parsed.item, parsed.korean].filter(Boolean).join(" / "),
      item: parsed.item || "",
      korean: parsed.korean || "",
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : null,
      condition: parsed.condition,
      size: parsed.size,
    };
  }

  root.BinwiseVision = { getKey: getKey, setKey: setKey, read: read, model: MODEL };
})(typeof globalThis !== "undefined" ? globalThis : this);
