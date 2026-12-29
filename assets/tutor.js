/* ExamRankers AI Tutor v1001 (29 Dec 2026) — Cloudflare-style saaf professional chat design (safed panel, orange accent, chat bubbles). Cloudflare Workers AI endpoint pehle, phir Pollinations, phir solution fallback.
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
  var CF_URL = "https://examrankers-tutor.amarjitkumar3210.workers.dev/";
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return "erAiTutor" + (h >>> 0).toString(36); }
  function aiCacheGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function aiCacheSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function askAI(doubt, p, en) {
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
      ? "You are a tutor for Indian competitive exams. Use ONLY the given question, options, correct answer and solution. First a hint, then one small step explaining the student's doubt. Do not invent facts. If the solution does not cover the doubt, say: Not sure, see the solution. Short, simple English, under 110 words."
      : "तुम Indian competitive exam के tutor हो। सिर्फ़ दिए गए सवाल, options, सही जवाब और solution से बोलो, बाहर से नया तथ्य मत बनाओ। पहले hint, फिर doubt समझाने का एक छोटा step। Solution में doubt का जवाब न हो या पक्का न हो तो साफ़ कहो: पक्का नहीं है, solution देखो। आसान Hindi (Devanagari) में, technical शब्द English में, 110 शब्द से कम।";
    var user = "Question:\n" + p.question + "\n\nOptions:\n" + p.options.join("\n") +
      "\n\nCorrect answer:\n" + p.correct + "\n\nSolution:\n" +
      p.steps.concat(p.extra).join("\n").slice(0, 2200) +
      "\n\nStudent doubt:\n" + doubt.slice(0, 500);
    var ctrl0 = ("AbortController" in window) ? new AbortController() : null;
    var to0 = ctrl0 ? setTimeout(function () { ctrl0.abort(); }, 15000) : null;
    return fetch(CF_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: p.question, options: p.options,
        solution: p.steps.concat(p.extra).join("\n").slice(0, 2200),
        doubt: doubt.slice(0, 500), lang: en ? "en" : "hi" }),
      signal: ctrl0 ? ctrl0.signal : undefined
    }).then(function (r) {
      if (to0) clearTimeout(to0);
      if (!r.ok) throw new Error("cf " + r.status);
      return r.json();
    }).then(function (j) {
      var a = String((j && j.answer) || "").trim();
      if (!a || a.length < 10) throw new Error("cf empty");
      aiCacheSet(key, a);
      return a;
    }).catch(function () {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 35000) : null;
    return fetch(AI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai-fast", messages: [
        { role: "system", content: system }, { role: "user", content: user }] }),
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
        (en ? "Free \u00b7 Hint first, then one step" : "Free \u00b7 पहले hint, फिर एक step") +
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
        ? "Ask your doubt on this question. I answer only from the question and solution \u2014 your name or email is never sent."
        : "इस सवाल पर अपना doubt पूछो। मैं सिर्फ़ सवाल और solution से जवाब दूँगा \u2014 तुम्हारा नाम/email कभी नहीं जाता।", "ai");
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
      function ask(doubt) {
        addMsg(doubt, "me");
        var out = addMsg("", "ai");
        out.innerHTML = '<span class="er-tutor-typing"><i></i><i></i><i></i></span>';
        askAI(doubt, p, en).then(function (a) {
          out.textContent = a;
        }).catch(function () {
          out.textContent = (en
            ? "AI is busy or today's free limit is over. From the solution:\n"
            : "AI busy है या आज की free limit पूरी हो गई। Solution से:\n") +
            answerDoubt(doubt, p, en);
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
          } else askLocal(c[0], c[1]);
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
  function scan() {
    if (!/^#\/solutions/.test(location.hash || "")) return;
    document.querySelectorAll(".q-area").forEach(attach);
  }
  var timer = null;
  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 400);
  }
  window.addEventListener("hashchange", queue);
  new MutationObserver(queue).observe(document.documentElement,
    { childList: true, subtree: true });
  queue();
})();
