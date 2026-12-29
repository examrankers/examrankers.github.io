/* ExamRankers Ask Tutor v997 (29 Dec 2026)
   Solution-based tutor — AI nahi, Cloudflare nahi, paisa/API key nahi.
   Sab phone par hi: hint/step, doubt ke shabd se solution ka sahi
   hissa, formula/key point, galat option kyun, practice suggestion. */
(function () {
  "use strict";
  if (window.__erTutor) return;
  window.__erTutor = 1;
  function lang() {
    try { return localStorage.getItem("erUiLang") === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  var CSS = ".er-tutor{margin:12px 0 4px}" +
    ".er-tutor-btn{min-height:44px;padding:10px 18px;border:0;border-radius:12px;" +
    "background:#f5821f;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}" +
    ".er-tutor-panel{margin-top:10px;padding:14px;border:1.5px solid rgba(245,130,31,.55);" +
    "border-radius:14px;background:rgba(245,130,31,.08)}" +
    ".er-tutor-panel p{margin:0 0 8px;font-size:15px;line-height:1.55;white-space:pre-wrap}" +
    ".er-tutor-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
    ".er-tutor-row button,.er-tutor-row a{min-height:44px;padding:9px 16px;border-radius:11px;cursor:pointer;" +
    "border:1.5px solid #f5821f;background:transparent;color:inherit;font:700 14.5px system-ui,sans-serif;" +
    "display:inline-flex;align-items:center;text-decoration:none}" +
    ".er-tutor-row input{flex:1;min-width:180px;min-height:44px;padding:9px 12px;border-radius:11px;" +
    "border:1.5px solid rgba(128,140,165,.6);background:transparent;color:inherit;font:inherit;font-size:15px}";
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
    return { steps: steps.slice(0, 12), extra: extra.slice(0, 4),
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
      var msg = document.createElement("p");
      msg.textContent = en
        ? "First a hint, then one step at a time. Try yourself first."
        : "पहले hint, फिर एक-एक step। पहले खुद सोचो।";
      panel.appendChild(msg);
      var row = document.createElement("div");
      row.className = "er-tutor-row";
      var hintBtn = document.createElement("button");
      hintBtn.type = "button"; hintBtn.textContent = en ? "Hint" : "Hint दो";
      var input = document.createElement("input");
      input.type = "text";
      input.placeholder = en ? "Write your doubt…" : "अपना doubt लिखो…";
      input.setAttribute("aria-label", "Doubt");
      var askBtn = document.createElement("button");
      askBtn.type = "button"; askBtn.textContent = en ? "Ask" : "पूछो";
      row.appendChild(hintBtn); row.appendChild(input); row.appendChild(askBtn);
      panel.appendChild(row);
      var chips = document.createElement("div");
      chips.className = "er-tutor-row";
      function ask(doubt) {
        var out = document.createElement("p");
        out.textContent = answerDoubt(doubt, p, en);
        panel.insertBefore(out, row);
      }
      [[en ? "Formula?" : "Formula क्या है?", "formula"],
       [en ? "Why is my option wrong?" : "मेरा option गलत क्यों?", "galat option kyun"],
       [en ? "Practice more" : "और practice करो", "__practice"]].forEach(function (c) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = c[0];
        b.addEventListener("click", function () {
          if (c[1] === "__practice") {
            var out = document.createElement("p");
            out.textContent = en
              ? "Do this topic again in Practice, then reattempt this test. Weak questions come first there."
              : "Practice में यही topic फिर करो, फिर यह test दोबारा दो। वहाँ कमज़ोर सवाल पहले आते हैं।";
            panel.insertBefore(out, chips);
            var linkRow = document.createElement("div");
            linkRow.className = "er-tutor-row";
            var a = document.createElement("a");
            a.href = "#/practice";
            a.textContent = en ? "Open Practice" : "Practice खोलो";
            linkRow.appendChild(a);
            panel.insertBefore(linkRow, chips);
          } else ask(c[1]);
        });
        chips.appendChild(b);
      });
      panel.appendChild(chips);
      wrap.appendChild(panel);
      hintBtn.addEventListener("click", function () {
        if (shown < p.steps.length) {
          var el = document.createElement("p");
          el.textContent = (shown === 0 ? "Hint: " : (en ? "Next step: " : "अगला step: "))
            + p.steps[shown];
          panel.insertBefore(el, row);
          shown++;
          if (shown >= p.steps.length)
            hintBtn.textContent = en ? "All steps shown" : "सारे step दिख गए";
        } else {
          msg.textContent = en
            ? "All steps are shown above. See the full solution."
            : "सारे step ऊपर दिख गए हैं। पूरा solution देखो।";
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
