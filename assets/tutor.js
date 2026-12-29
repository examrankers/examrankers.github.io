/* ExamRankers AI Tutor v1002 (29 Dec 2026) — saaf professional chat design (safed panel, orange accent, chat bubbles). Amarjeet ka order: hint-only nahi, koi bhi sawal poochho seedha jawab, sab subject sikhao, Gemini-jaisi baat-cheet (asal Gemini nahi). Free AI (Pollinations) pehle, limit par solution fallback, paisa/card/Cloudflare nahi. v1002 fix: Solutions par button kabhi banta hi nahi tha (scan jaldi, governor ne observer roka) — ab baar-baar scan.
   Asal AI, bina Cloudflare account/deploy, bina paisa/card/API key:
   Pollinations free anonymous AI (model openai-fast / Nemotron).
   Limit: service ki per-IP seema (lagbhag 45 sec gap, 100/day/IP);
   limit/fail par phone par solution-based tutor fallback, student
   atka nahi. Naam/email AI ko kabhi nahi, sirf sawal+solution+doubt.
   Phone-browser model (Qwen3-0.6B ~358MB download, ~1.3GB RAM,
   Hindi kamzor) isliye nahi lagaya — phone bhari padega. */
(function () {
  "use strict";
  if (window.__erTutor) return;
  window.__erTutor = 1;
  function lang() {
    try { return localStorage.getItem("erUiLang") === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  var CSS = ".er-tutor{margin:14px 0 4px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".er-tutor-btn{min-height:44px;padding:10px 20px;border:0;border-radius:999px;" +
    "background:#f6821f;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;" +
    "box-shadow:0 1px 2px rgba(16,24,40,.18)}" +
    ".er-tutor-panel{margin-top:12px;border:1px solid #e5e7eb;border-radius:16px;background:#fff;" +
    "color:#1f2937;overflow:hidden;box-shadow:0 4px 16px rgba(16,24,40,.10);text-align:left}" +
    ".er-tutor-head{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #f0f1f3;background:#fff}" +
    ".er-tutor-ava{width:34px;height:34px;flex:0 0 34px;border-radius:9px;background:#f6821f;color:#fff;" +
    "display:flex;align-items:center;justify-content:center;font:800 16px system-ui,sans-serif}" +
    ".er-tutor-head b{font-size:15px;color:#111827;display:block;line-height:1.25}" +
    ".er-tutor-head span{font-size:12px;color:#6b7280}" +
    ".er-tutor-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;margin-left:auto;flex:0 0 8px}" +
    ".er-tutor-msgs{padding:14px 14px 6px;background:#f9fafb;display:flex;flex-direction:column;gap:8px}" +
    ".er-tutor-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.55;" +
    "white-space:pre-wrap;word-break:break-word}" +
    ".er-tutor-msg.ai{align-self:flex-start;background:#fff;border:1px solid #e5e7eb;color:#1f2937;border-bottom-left-radius:4px}" +
    ".er-tutor-msg.me{align-self:flex-end;background:#fff3e8;border:1px solid #ffd9b3;color:#7c3a06;border-bottom-right-radius:4px}" +
    ".er-tutor-msg.sys{align-self:center;background:transparent;color:#6b7280;font-size:12.5px;text-align:center;max-width:100%}" +
    ".er-tutor-typing i{display:inline-block;width:6px;height:6px;margin-right:3px;border-radius:50%;background:#f6821f;opacity:.35;animation:erTb 1s infinite}" +
    ".er-tutor-typing i:nth-child(2){animation-delay:.15s}.er-tutor-typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes erTb{0%,100%{opacity:.25}50%{opacity:1}}" +
    ".er-tutor-chips{display:flex;gap:8px;flex-wrap:wrap;padding:10px 14px 2px;background:#f9fafb}" +
    ".er-tutor-chips button,.er-tutor-chips a{min-height:38px;padding:7px 14px;border-radius:999px;cursor:pointer;" +
    "border:1px solid #e5e7eb;background:#fff;color:#374151;font:600 13.5px system-ui,sans-serif;" +
    "display:inline-flex;align-items:center;text-decoration:none}" +
    ".er-tutor-bar{display:flex;gap:8px;align-items:center;padding:12px 14px 14px;background:#f9fafb}" +
    ".er-tutor-bar input{flex:1;min-width:120px;min-height:46px;padding:10px 16px;border-radius:999px;" +
    "border:1px solid #d1d5db;background:#fff;color:#111827;font:inherit;font-size:15px;outline:none}" +
    ".er-tutor-bar input:focus{border-color:#f6821f;box-shadow:0 0 0 3px rgba(246,130,31,.18)}" +
    ".er-tutor-send{width:46px;height:46px;flex:0 0 46px;border:0;border-radius:50%;background:#f6821f;color:#fff;" +
    "font-size:19px;font-weight:800;cursor:pointer;box-shadow:0 1px 2px rgba(16,24,40,.2)}" +
    ".er-tutor-hint{min-height:46px;padding:10px 16px;border-radius:999px;cursor:pointer;border:1px solid #f6821f;" +
    "background:#fff;color:#c75b06;font:700 14px system-ui,sans-serif}";
  function txt(el) { return el ? (el.innerText || "").trim().replace(/\s+/g, " ") : ""; }
  function partsOf(qa) {
    var steps = [], extra = [], opts = [];
    qa.querySelectorAll(".sol-body .key-points > li").forEach(function (li) {
      var t = txt(li); if (t) steps.push(t);
    });
    qa.querySelectorAll(".sol-body .sol-extra, .sol-body .sol-note").forEach(function (el) {
      var t = txt(el); if (t && extra.indexOf(t) < 0) extra.push(t);
    });
    if (!steps.length) {
      qa.querySelectorAll(".sol-body p, .sol-body li").forEach(function (el) {
        var t = txt(el);
        if (t && t.length > 15 && steps.indexOf(t) < 0) steps.push(t);
      });
    }
    qa.querySelectorAll(".opt-row, [data-opt]").forEach(function (o) {
      var t = txt(o);
      if (t && opts.indexOf(t) < 0) opts.push(t);
    });
    return { question: txt(qa.querySelector(".q-text")).slice(0, 1200),
             steps: steps.slice(0, 12), extra: extra.slice(0, 4),
             options: opts.slice(0, 6),
             correct: txt(qa.querySelector(".sol-correct-line, .sol-ans")) };
  }
  var STOP = ("hai hain ka ki ke ko mein me se aur ye yeh woh wo kya kyun kyu kaise " +
    "nahi aaya aayi gaya hua hui tha thi ek do is us par bhi to hi na " +
    "the a an are was were of to in on for and or why how what this that it").split(" ");
  function words(s) {
    return (s.toLowerCase().match(/[a-z0-9%]+|[\u0900-\u097F]+/g) || [])
      .filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
  }
  function bestLines(doubt, lines, n) {
    var dw = words(doubt);
    var scored = lines.map(function (line, i) {
      var lw = words(line), score = 0;
      dw.forEach(function (w) {
        if (lw.indexOf(w) >= 0) score += 2;
        else if (line.toLowerCase().indexOf(w) >= 0) score += 1;
      });
      return { line: line, score: score, i: i };
    }).filter(function (x) { return x.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return scored.slice(0, n).map(function (x) { return x.line; });
  }
  function formulaLine(p) {
    var all = p.steps.concat(p.extra);
    for (var i = 0; i < all.length; i++)
      if (/[=×÷√%]|formula|सूत्र/i.test(all[i])) return all[i];
    return all[0] || "";
  }
  function answerDoubt(doubt, p, en) {
    var d = doubt.toLowerCase(), out = [];
    if (/galat|wrong|option|विकल्प|गलत/.test(d)) {
      if (p.correct) out.push((en ? "Correct answer: " : "सही जवाब: ") + p.correct);
      var m = d.match(/\b([a-d])\b|option\s*([1-4])/);
      var idx = m ? (m[1] ? "abcd".indexOf(m[1]) : (+m[2] - 1)) : -1;
      if (idx >= 0 && p.options[idx])
        out.push((en ? "That option says: " : "वह option कहता है: ") + p.options[idx]);
      var why = bestLines(doubt + " " + (idx >= 0 ? (p.options[idx] || "") : ""),
                          p.steps.concat(p.extra), 2);
      if (!why.length) why = p.steps.slice(0, 2);
      out.push((en ? "Why it does not fit — solution says:\n" : "वह क्यों नहीं बैठता — solution कहता है:\n") +
               why.join("\n"));
      return out.join("\n\n");
    }
    if (/formula|सूत्र|key|नियम|rule|trick/.test(d)) {
      var f = formulaLine(p);
      return f ? ("Formula / key point:\n" + f)
               : (en ? "No formula in this solution. See the steps with Hint."
                     : "इस solution में formula नहीं है। Hint से step देखो।");
    }
    if (/example|उदाहरण|aur samjhao|और समझाओ/.test(d)) {
      var ex = p.extra[0] || p.steps[1] || p.steps[0];
      return ex ? ((en ? "From the solution:\n" : "Solution से:\n") + ex)
                : (en ? "See the full solution above." : "ऊपर पूरा solution देखो।");
    }
    var hits = bestLines(doubt, p.steps.concat(p.extra), 2);
    if (hits.length)
      return (en ? "This part of the solution matches your doubt:\n"
                 : "Solution का यह हिस्सा तुम्हारे doubt से मिलता है:\n") + hits.join("\n\n");
    return en
      ? "This doubt is not covered in the solution. Use Hint for the steps, or see the full solution above."
      : "यह doubt solution में नहीं है। Hint से step देखो, या ऊपर पूरा solution पढ़ो।";
  }

  var AI_URL = "https://text.pollinations.ai/openai";
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return "erAiTutor" + (h >>> 0).toString(36); }
  function aiCacheGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function aiCacheSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function localTimeAnswer(doubt, en) {
    var d = String(doubt || "").toLowerCase();
    var isTime = /(time|samay|समय|टाइम|बजे|बजा|घड़ी)/.test(d) && /(kya|क्या|abhi|अभी|now|current|kitna|कितना|batao|बताओ)/.test(d);
    var isDate = /(date|tarikh|तारीख|दिनांक|aaj ka din|आज का दिन|day|वार)/.test(d) && /(kya|क्या|aaj|आज|today|kaun|कौन)/.test(d);
    if (!isTime && !isDate) return null;
    var now = new Date();
    try {
      var loc = en ? "en-IN" : "hi-IN";
      var dateStr = now.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      var timeStr = now.toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" });
      return en ? ("Right now it is " + timeStr + ", " + dateStr + " (your phone time).")
                : ("अभी " + timeStr + " बजे हैं, " + dateStr + " (तुम्हारे phone का समय)।");
    } catch (e) { return null; }
  }

  function weatherText(code, en) {
    var m = {0:["साफ़ आसमान","Clear sky"],1:["ज़्यादातर साफ़","Mostly clear"],2:["आंशिक बादल","Partly cloudy"],
      3:["बादल छाए हैं","Cloudy"],45:["कोहरा","Fog"],48:["कोहरा","Fog"],51:["हल्की बूंदाबांदी","Light drizzle"],
      53:["बूंदाबांदी","Drizzle"],55:["तेज़ बूंदाबांदी","Heavy drizzle"],61:["हल्की बारिश","Light rain"],
      63:["बारिश","Rain"],65:["तेज़ बारिश","Heavy rain"],71:["हल्की बर्फ़","Light snow"],73:["बर्फ़","Snow"],
      75:["तेज़ बर्फ़","Heavy snow"],80:["बारिश की बौछार","Rain showers"],81:["बारिश की बौछार","Rain showers"],
      82:["तेज़ बौछार","Heavy showers"],95:["गरज के साथ बारिश","Thunderstorm"],96:["ओले के साथ गरज","Thunderstorm with hail"],
      99:["ओले के साथ गरज","Thunderstorm with hail"]};
    var v = m[code]; return v ? v[en ? 1 : 0] : (en ? "Weather code " + code : "मौसम code " + code);
  }
  function fetchWeather(lat, lon, place, en) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto";
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var c = j.current || {};
        return en
          ? (place + " weather now: " + weatherText(c.weather_code, en) + ", " + c.temperature_2m + "°C, humidity " +
             c.relative_humidity_2m + "%, wind " + c.wind_speed_10m + " km/h. (Source: Open-Meteo)")
          : (place + " का मौसम अभी: " + weatherText(c.weather_code, en) + ", " + c.temperature_2m + "°C, नमी " +
             c.relative_humidity_2m + "%, हवा " + c.wind_speed_10m + " km/h। (Source: Open-Meteo)");
      });
  }
  function weatherAnswer(doubt, en) {
    var d = String(doubt || "");
    if (!/(weather|mausam|मौसम|बारिश होगी|तापमान|temperature)/i.test(d)) return null;
    var city = d.replace(/(weather|mausam|मौसम|बारिश होगी|तापमान|temperature|kaisa|कैसा|hai|है|aaj|आज|abhi|अभी|batao|बताओ|ka|का|ki|की|mein|में|par|पर|\?)/gi, " ")
      .replace(/\s+/g, " ").trim();
    if (city && city.length >= 3) {
      var g = "https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&language=" + (en ? "en" : "hi") +
        "&name=" + encodeURIComponent(city.slice(0, 60));
      return fetch(g).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          var hit = j && j.results && j.results[0];
          if (!hit) throw new Error("city");
          return fetchWeather(hit.latitude, hit.longitude, hit.name, en);
        }).catch(function () {
          return en ? "I could not find that city. Write the city name clearly, for example: Delhi weather."
                    : "वह शहर नहीं मिला। शहर का नाम साफ़ लिखो, जैसे: दिल्ली का मौसम।";
        });
    }
    return new Promise(function (resolve) {
      if (!navigator.geolocation) {
        resolve(en ? "Which city? Write the city name, for example: Delhi weather."
                   : "किस शहर का मौसम? शहर का नाम लिखो, जैसे: दिल्ली का मौसम।");
        return;
      }
      navigator.geolocation.getCurrentPosition(function (pos) {
        fetchWeather(pos.coords.latitude.toFixed(3), pos.coords.longitude.toFixed(3),
          en ? "Your location" : "तुम्हारी जगह", en)
          .then(resolve, function () {
            resolve(en ? "Weather could not be loaded. Write the city name."
                       : "मौसम नहीं आ पाया। शहर का नाम लिखकर पूछो।");
          });
      }, function () {
        resolve(en ? "Which city? Write the city name, for example: Delhi weather."
                   : "किस शहर का मौसम? शहर का नाम लिखो, जैसे: दिल्ली का मौसम।");
      }, { timeout: 8000 });
    });
  }

  function newsAnswer(doubt, en) {
    var d = String(doubt || "");
    if (!/(news|khabar|खबर|ख़बर|समाचार|current affairs|aaj ki|आज की)/i.test(d)) return null;
    var topic = d.replace(/(news|khabar|खबर|ख़बर|समाचार|current affairs|aaj|आज|ki|की|ka|का|batao|बताओ|kya|क्या|hai|है|\?)/gi, " ")
      .replace(/\s+/g, " ").trim();
    if (!topic || /[^\x00-\x7F]/.test(topic)) topic = "India";
    var url = "https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&maxrecords=5&format=json&sort=datedesc&timespan=1d&query=" +
      encodeURIComponent(topic.slice(0, 80));
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (to) clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var arts = (j && j.articles) || [];
        if (!arts.length) throw new Error("empty");
        var lines = arts.slice(0, 5).map(function (a, i) {
          var dt = String(a.seendate || "");
          var when = dt.length >= 8 ? dt.slice(6, 8) + "/" + dt.slice(4, 6) + "/" + dt.slice(0, 4) : dt;
          return (i + 1) + ". " + a.title + "\n   " + when + " · " + (a.domain || "") + "\n   " + a.url;
        });
        return (en ? "Latest news (last 24 hours, Source: GDELT):\n" : "ताज़ा खबर (पिछले 24 घंटे, Source: GDELT):\n") + lines.join("\n");
      }).catch(function () {
        if (to) clearTimeout(to);
        return en ? "News could not be loaded right now. I will not call old news today's news. Ask again in a little while."
                  : "अभी खबर नहीं आ पाई। पुरानी खबर को आज की नहीं कहूँगा। थोड़ी देर में फिर पूछो।";
      });
  }
  function wikiSearch(doubt, en) {
    var host = en ? "en.wikipedia.org" : "hi.wikipedia.org";
    var url = "https://" + host + "/w/api.php?action=query&list=search&srlimit=2&format=json&origin=*&srsearch=" +
      encodeURIComponent(String(doubt || "").slice(0, 200));
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (to) clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var hits = (j && j.query && j.query.search) || [];
        if (!hits.length) return "";
        return hits.map(function (h) {
          var snip = String(h.snippet || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
          return h.title + ": " + snip;
        }).join("\n").slice(0, 1200);
      }).catch(function () { if (to) clearTimeout(to); return ""; });
  }
  function askAI(doubt, p, en, hist, wiki) {
    var key = hash(p.question + "|" + doubt + "|" + (en ? "en" : "hi"));
    var hit = aiCacheGet(key);
    if (hit) return Promise.resolve(hit);
    var now = Date.now(), last = 0, day = null;
    try { last = +localStorage.getItem("erAiTutorLast") || 0;
      day = JSON.parse(localStorage.getItem("erAiTutorDay") || "{}"); } catch (e) {}
    var today = new Date().toISOString().slice(0, 10);
    var used = day && day.date === today ? (day.n || 0) : 0;
    if (used >= 20 || now - last < 45000) return Promise.reject(new Error("limit"));
    try { localStorage.setItem("erAiTutorLast", String(now));
      localStorage.setItem("erAiTutorDay", JSON.stringify({ date: today, n: used + 1 })); } catch (e) {}
    var system = en
      ? "You are ExamRankers AI Tutor, an expert teacher for SSC, Railway, Banking, Defence, BPSC, UPSC and UP Police exams. You know Maths, Reasoning, GK, GS, Science, English, Hindi and also general world knowledge: science, history, geography, computer and everyday questions. Answer any question, not only exam questions. For latest news or live information you are not sure about, say clearly that it may have changed, never invent. If web search results are given, use them and name the source (Wikipedia). Answer the student's question DIRECTLY first, in simple easy English, then explain in 2-4 short lines. Add one exam trick or common mistake when it helps. The given question, options, correct answer and solution are the truth for this site question: never contradict the correct answer, never invent facts. For a general study question beyond the solution, answer from your knowledge. If you are not sure, say clearly: Not sure, see the solution. Keep the chat going like a helpful teacher. Under 150 words."
      : "तुम ExamRankers AI Tutor हो, SSC, Railway, Banking, Defence, BPSC, UPSC और UP Police exam के expert teacher। तुम्हें Maths, Reasoning, GK, GS, Science, English, Hindi और पूरी दुनिया की आम जानकारी भी आती है: विज्ञान, इतिहास, भूगोल, computer और रोज़ के सवाल। सिर्फ़ exam के सवाल नहीं, कोई भी सवाल का जवाब दो। ताज़ा ख़बर या live जानकारी पक्की न हो तो साफ़ कहो कि बदल सकती है, invent मत करो। Web search का नतीजा दिया हो तो उसी से जवाब दो और source का नाम (Wikipedia) बताओ। Student जो भी सवाल पूछे, पहले सीधा जवाब दो आसान Hindi (Devanagari) में, technical शब्द English में, फिर 2-4 छोटी line में समझाओ। जहाँ मदद करे वहाँ एक exam trick या आम गलती भी बताओ। दिया गया सवाल, options, सही जवाब और solution इस site के सवाल का सच है: सही जवाब से उल्टा कभी मत बोलो, तथ्य invent मत करो। Solution से बाहर का आम पढ़ाई का सवाल हो तो अपने ज्ञान से जवाब दो। पक्का न हो तो साफ़ कहो: पक्का नहीं है, solution देखो। अच्छे teacher की तरह बातचीत जारी रखो। 150 शब्द से कम।";
    var user = "Question:\n" + p.question + "\n\nOptions:\n" + p.options.join("\n") +
      "\n\nCorrect answer:\n" + p.correct + "\n\nSolution:\n" +
      p.steps.concat(p.extra).join("\n").slice(0, 2200) +
      "\n\nStudent doubt:\n" + doubt.slice(0, 500) +
      (wiki ? "\n\nWeb search results (Wikipedia):\n" + wiki : "");
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 35000) : null;
    return fetch(AI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai-fast", messages: [{ role: "system", content: system }].concat(hist || []).concat([{ role: "user", content: user }]) }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (to) clearTimeout(to);
      if (!r.ok) throw new Error("ai " + r.status);
      return r.json();
    }).then(function (j) {
      var a = j && j.choices && j.choices[0] && j.choices[0].message
        ? String(j.choices[0].message.content || "") : "";
      a = a.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (!a || a.length < 10 || /payment required|api key|enter\.pollinations/i.test(a))
        throw new Error("empty");
      aiCacheSet(key, a);
      return a;
    });
  }
  function attach(qa) {
    var sol = qa.querySelector(".sol-body");
    if (!sol || qa.querySelector(".er-tutor")) return;
    if (!document.getElementById("er-tutor-css")) {
      var st = document.createElement("style");
      st.id = "er-tutor-css"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var en = lang() === "en";
    var wrap = document.createElement("div");
    wrap.className = "er-tutor";
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "er-tutor-btn";
    btn.textContent = en ? "Ask Tutor" : "Ask Tutor — doubt पूछो";
    wrap.appendChild(btn);
    sol.appendChild(wrap);
    btn.addEventListener("click", function () {
      if (wrap.querySelector(".er-tutor-panel")) return;
      var p = partsOf(qa), shown = 0;
      var panel = document.createElement("div");
      panel.className = "er-tutor-panel";
      var head = document.createElement("div");
      head.className = "er-tutor-head";
      head.innerHTML = '<div class="er-tutor-ava">T</div><div><b>AI Tutor</b><span>' +
        (en ? "Free \u00b7 Ask anything, direct answer" : "Free \u00b7 कुछ भी पूछो, सीधा जवाब") +
        '</span></div><div class="er-tutor-dot"></div>';
      panel.appendChild(head);
      var msgs = document.createElement("div");
      msgs.className = "er-tutor-msgs";
      panel.appendChild(msgs);
      function addMsg(text, who) {
        var m = document.createElement("div");
        m.className = "er-tutor-msg " + (who || "ai");
        m.textContent = text;
        msgs.appendChild(m);
        return m;
      }
      addMsg(en
        ? "Ask me anything — this question or any study topic. I give a direct answer in simple language. Your name or email is never sent."
        : "मुझसे कुछ भी पूछो — इस सवाल पर या पढ़ाई के किसी भी topic पर। मैं आसान भाषा में सीधा जवाब दूँगा। तुम्हारा नाम/email कभी नहीं जाता।", "ai");
      var chips = document.createElement("div");
      chips.className = "er-tutor-chips";
      panel.appendChild(chips);
      var bar = document.createElement("div");
      bar.className = "er-tutor-bar";
      var hintBtn = document.createElement("button");
      hintBtn.type = "button"; hintBtn.className = "er-tutor-hint";
      hintBtn.textContent = en ? "Hint" : "Hint दो";
      var input = document.createElement("input");
      input.type = "text";
      input.placeholder = en ? "Write your doubt\u2026" : "अपना doubt लिखो\u2026";
      input.setAttribute("aria-label", "Doubt");
      var askBtn = document.createElement("button");
      askBtn.type = "button"; askBtn.className = "er-tutor-send";
      askBtn.textContent = "\u2191";
      askBtn.setAttribute("aria-label", en ? "Ask" : "पूछो");
      bar.appendChild(hintBtn); bar.appendChild(input); bar.appendChild(askBtn);
      panel.appendChild(bar);
      wrap.appendChild(panel);
      var hist = [];
      function ask(doubt) {
        addMsg(doubt, "me");
        var out = addMsg("", "ai");
        out.innerHTML = '<span class="er-tutor-typing"><i></i><i></i><i></i></span>';
        var lt = localTimeAnswer(doubt, en);
        if (lt) { out.textContent = lt; return; }
        var wa = weatherAnswer(doubt, en);
        if (wa) { wa.then(function (a) { out.textContent = a; }); return; }
        var na = newsAnswer(doubt, en);
        if (na) { na.then(function (a) { out.textContent = a; }); return; }
        wikiSearch(doubt, en).then(function (wiki) {
        return askAI(doubt, p, en, hist.slice(-6), wiki).then(function (a) {
          out.textContent = a;
          hist.push({ role: "user", content: doubt.slice(0, 300) });
          hist.push({ role: "assistant", content: a.slice(0, 600) });
        }).catch(function () {
          out.textContent = (wiki ? (en ? "From Wikipedia search:\n" : "Wikipedia search से:\n") + wiki + "\n\n" : "") + (en
            ? "Free AI limit is over right now, so this answer is from the solution:\n"
            : "अभी free AI की limit पूरी है, इसलिए यह जवाब solution से है:\n") +
            answerDoubt(doubt, p, en);
        });
        });
      }
      function askLocal(label, doubt) {
        addMsg(label, "me");
        addMsg(answerDoubt(doubt, p, en), "ai");
      }
      [[en ? "Formula?" : "Formula क्या है?", "formula"],
       [en ? "Why is my option wrong?" : "मेरा option गलत क्यों?", "galat option kyun"],
       [en ? "Practice more" : "और practice करो", "__practice"]].forEach(function (c) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = c[0];
        b.addEventListener("click", function () {
          if (c[1] === "__practice") {
            addMsg(c[0], "me");
            addMsg(en
              ? "Do this topic again in Practice, then reattempt this test. Weak questions come first there."
              : "Practice में यही topic फिर करो, फिर यह test दोबारा दो। वहाँ कमज़ोर सवाल पहले आते हैं।", "ai");
            var a = document.createElement("a");
            a.href = "#/practice";
            a.textContent = en ? "Open Practice" : "Practice खोलो";
            chips.appendChild(a);
          } else ask(c[0]);
        });
        chips.appendChild(b);
      });
      hintBtn.addEventListener("click", function () {
        if (shown < p.steps.length) {
          addMsg((shown === 0 ? "Hint: " : (en ? "Next step: " : "अगला step: "))
            + p.steps[shown], "ai");
          shown++;
          if (shown >= p.steps.length)
            hintBtn.textContent = en ? "All steps shown" : "सारे step दिख गए";
        } else {
          addMsg(en
            ? "All steps are shown above. See the full solution."
            : "सारे step ऊपर दिख गए हैं। पूरा solution देखो।", "sys");
        }
      });
      askBtn.addEventListener("click", function () {
        var doubt = (input.value || "").trim();
        if (!doubt) { input.focus(); return; }
        ask(doubt); input.value = "";
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") askBtn.click();
      });
    });
  }

  function ensureHomeTutor() {
    var h = location.hash || "";
    if (h && h !== "#/" && h !== "#home") return;
    if (document.getElementById("er-home-tutor")) return;
    var hero = document.querySelector(".er-hero");
    if (!hero || !hero.parentNode) return;
    var en = lang() === "en";
    if (!document.getElementById("er-tutor-css")) {
      var st = document.createElement("style");
      st.id = "er-tutor-css"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var sec = document.createElement("section");
    sec.id = "er-home-tutor";
    sec.setAttribute("aria-label", "AI Tutor");
    sec.style.cssText = "margin:14px 0;padding:18px 16px;border-radius:18px;background:#141f4d;border:1px solid #26356e;box-shadow:0 6px 0 #060b24;color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
    sec.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' +
      '<div style="width:44px;height:44px;flex:0 0 44px;border-radius:12px;background:#f6821f;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px">T</div>' +
      '<div style="flex:1;min-width:0"><h2 style="margin:0;font-size:20px;line-height:1.25">AI Tutor</h2>' +
      '<p style="margin:3px 0 0;color:#cdd7ff;font-size:14px;line-height:1.45">' +
      (en ? "Ask anything without giving a test — Maths, Reasoning, GK, Science, news, weather. Direct answer, free."
          : "बिना test दिए कुछ भी पूछो — Maths, Reasoning, GK, Science, खबर, मौसम। सीधा जवाब, free।") + "</p></div></div>" +
      '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">' +
      ["Maths", "Reasoning", "GK", "Science", en ? "Today's news" : "आज की खबर", en ? "Weather" : "मौसम"].map(function (c) {
        return '<span style="background:#1c2a5e;border:1px solid #3a4a8a;color:#cdd7ff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600">' + c + "</span>";
      }).join("") + "</div>" +
      '<button type="button" id="er-home-tutor-btn" style="width:100%;min-height:52px;margin-top:14px;border:0;border-radius:12px;background:#f6821f;color:#fff;font-weight:800;font-size:16px;cursor:pointer">' +
      (en ? "Ask AI Tutor" : "AI Tutor से पूछो") + "</button>" +
      '<div id="er-home-tutor-box"></div>';
    hero.parentNode.insertBefore(sec, hero.nextSibling);
    var hist = [];
    sec.querySelector("#er-home-tutor-btn").addEventListener("click", function () {
      var box = sec.querySelector("#er-home-tutor-box");
      if (box.querySelector(".er-tutor-panel")) { box.querySelector("input").focus(); return; }
      var panel = document.createElement("div");
      panel.className = "er-tutor-panel";
      panel.innerHTML =
        '<div class="er-tutor-head"><div class="er-tutor-ava">T</div><div><b>AI Tutor</b><span>' +
        (en ? "Free \u00b7 Ask anything, direct answer" : "Free \u00b7 कुछ भी पूछो, सीधा जवाब") +
        '</span></div><div class="er-tutor-dot"></div></div>' +
        '<div class="er-tutor-msgs"></div>' +
        '<div class="er-tutor-bar"><input type="text" aria-label="Question" placeholder="' +
        (en ? "Write your question\u2026" : "अपना सवाल लिखो\u2026") +
        '"><button type="button" class="er-tutor-send" aria-label="Ask">\u2191</button></div>';
      box.appendChild(panel);
      var msgs = panel.querySelector(".er-tutor-msgs");
      function addMsg(text, who) {
        var m = document.createElement("div");
        m.className = "er-tutor-msg " + (who || "ai");
        m.textContent = text; msgs.appendChild(m); return m;
      }
      addMsg(en ? "Ask me anything — study, general knowledge, news, weather or time."
                : "मुझसे कुछ भी पूछो — पढ़ाई, आम जानकारी, खबर, मौसम या समय।", "ai");
      var input = panel.querySelector("input");
      function ask() {
        var doubt = (input.value || "").trim();
        if (!doubt) { input.focus(); return; }
        input.value = "";
        addMsg(doubt, "me");
        var out = addMsg("", "ai");
        out.innerHTML = '<span class="er-tutor-typing"><i></i><i></i><i></i></span>';
        var lt = localTimeAnswer(doubt, en);
        if (lt) { out.textContent = lt; return; }
        var wa = weatherAnswer(doubt, en);
        if (wa) { wa.then(function (a) { out.textContent = a; }); return; }
        var na = newsAnswer(doubt, en);
        if (na) { na.then(function (a) { out.textContent = a; }); return; }
        wikiSearch(doubt, en).then(function (wiki) {
          var p = { question: doubt, options: [], correct: "", steps: [], extra: [] };
          return askAI(doubt, p, en, hist.slice(-6), wiki).then(function (a) {
            out.textContent = a;
            hist.push({ role: "user", content: doubt.slice(0, 300) });
            hist.push({ role: "assistant", content: a.slice(0, 600) });
          }).catch(function () {
            out.textContent = (wiki
              ? (en ? "From Wikipedia search:\n" : "Wikipedia search से:\n") + wiki
              : (en ? "Free AI limit is over right now. Ask again in a little while."
                    : "अभी free AI की limit पूरी है। थोड़ी देर में फिर पूछो।"));
          });
        });
      }
      panel.querySelector(".er-tutor-send").addEventListener("click", ask);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") ask(); });
      input.focus();
    });
  }
  function scan() {
    if (!/^#\/solutions/.test(location.hash || "")) return;
    document.querySelectorAll(".q-area").forEach(attach);
  }
  var timer = null;
  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 300);
  }
  window.addEventListener("hashchange", function () {
    queue(); setTimeout(scan, 1200); setTimeout(scan, 3000);
  });
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("button,a") : null;
    if (t && /solutions/i.test(t.textContent || "")) {
      setTimeout(scan, 800); setTimeout(scan, 2000); setTimeout(scan, 4000);
    }
  }, true);
  try {
    new MutationObserver(queue).observe(document.documentElement,
      { childList: true, subtree: true });
  } catch (e) {}
  (function loop() {
    if (/^#\/solutions/.test(location.hash || "") &&
        document.querySelector(".q-area .sol-body") &&
        !document.querySelector(".er-tutor-btn")) scan();
    ensureHomeTutor();
    try {
      document.querySelectorAll(".pal-tile").forEach(function (tile) {
        tile.style.setProperty("min-height", "44px", "important");
        tile.style.setProperty("height", "44px", "important");
        var bg = tile.classList.contains("st-answered") ? "#16a34a"
          : tile.classList.contains("st-marked-answered") || tile.classList.contains("st-marked") ? "#8e44ad"
          : tile.classList.contains("st-not-answered") ? "#c0392b" : "#1c2a5e";
        tile.style.setProperty("background", bg, "important");
        tile.style.setProperty("color", "#fff", "important");
        if (tile.classList.contains("st-marked") || tile.classList.contains("st-marked-answered"))
          tile.style.setProperty("border-radius", "22px", "important");
        if (tile.classList.contains("is-current"))
          tile.style.setProperty("outline", "3px solid #f5821f", "important");
      });
      var tm = document.querySelector(".q-timer");
      if (tm) {
        var parts = (tm.textContent || "").trim().split(":").map(Number);
        var secs = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2]
          : parts.length === 2 ? parts[0] * 60 + parts[1] : 9999;
        tm.style.setProperty("background", secs <= 60 ? "#c0392b" : secs <= 300 ? "#f5821f" : "#1c2a5e", "important");
        tm.style.setProperty("color", "#fff", "important");
      }
      var tiles = document.querySelectorAll(".pal-tile");
      var bar = document.getElementById("er-test-progress");
      if (tiles.length && /^#\/test/.test(location.hash || "")) {
        if (!bar) { bar = document.createElement("div"); bar.id = "er-test-progress"; document.body.appendChild(bar); }
        var done = document.querySelectorAll(".pal-tile.st-answered,.pal-tile.st-marked-answered").length;
        bar.style.width = Math.round(done * 100 / tiles.length) + "%";
        bar.style.display = "block";
      } else if (bar) bar.style.display = "none";
    } catch (e) {}
    setTimeout(loop, 700);
  })();
  queue();
})();
