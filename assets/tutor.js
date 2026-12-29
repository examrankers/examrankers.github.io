/* ExamRankers Ask Tutor v996 (29 Dec 2026)
   Solution screen par doubt button. Pehle hint, phir step.
   AI jawab Cloudflare Worker se aayega — API key site par kabhi nahi.
   Worker live na ho to solution ke steps ek-ek karke dikhte hain,
   student atka nahi rehta. Roz limit 20, jawab cache. */
(function () {
  "use strict";
  if (window.__erTutor) return;
  window.__erTutor = 1;
  // Worker deploy ke baad yahan uska address aayega (key nahi, sirf address).
  var ENDPOINT = window.ER_TUTOR_ENDPOINT || "";
  var DAILY_LIMIT = 20;

  function lang() {
    try { return localStorage.getItem("erUiLang") === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function usedToday() {
    try {
      var d = JSON.parse(localStorage.getItem("erTutorDay") || "{}");
      return d.date === today() ? (d.n || 0) : 0;
    } catch (e) { return 0; }
  }
  function bumpUsed() {
    try {
      localStorage.setItem("erTutorDay",
        JSON.stringify({ date: today(), n: usedToday() + 1 }));
    } catch (e) {}
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return "erTutorC" + (h >>> 0).toString(36);
  }
  function cacheGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function cacheSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }

  var CSS = ".er-tutor{margin:12px 0 4px}" +
    ".er-tutor-btn{min-height:44px;padding:10px 18px;border:0;border-radius:12px;" +
    "background:#f5821f;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}" +
    ".er-tutor-panel{margin-top:10px;padding:14px;border:1.5px solid rgba(245,130,31,.55);" +
    "border-radius:14px;background:rgba(245,130,31,.08)}" +
    ".er-tutor-panel p{margin:0 0 8px;font-size:15px;line-height:1.55;white-space:pre-wrap}" +
    ".er-tutor-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
    ".er-tutor-row button{min-height:44px;padding:9px 16px;border-radius:11px;cursor:pointer;" +
    "border:1.5px solid #f5821f;background:transparent;color:inherit;font:700 14.5px system-ui,sans-serif}" +
    ".er-tutor-row input{flex:1;min-width:180px;min-height:44px;padding:9px 12px;border-radius:11px;" +
    "border:1.5px solid rgba(128,140,165,.6);background:transparent;color:inherit;font:inherit;font-size:15px}";

  function stepsOf(qa) {
    var out = [];
    qa.querySelectorAll(".sol-body .key-points > li").forEach(function (li) {
      var t = (li.innerText || "").trim();
      if (t) out.push(t);
    });
    return out;
  }
  function contextOf(qa) {
    var q = qa.querySelector(".q-text");
    var sol = qa.querySelector(".sol-body");
    var opts = [];
    qa.querySelectorAll(".opt-row, [data-opt]").forEach(function (o) {
      var t = (o.innerText || "").trim().replace(/\s+/g, " ");
      if (t && opts.indexOf(t) < 0) opts.push(t);
    });
    return {
      question: q ? (q.innerText || "").trim().slice(0, 1500) : "",
      options: opts.slice(0, 6),
      solution: sol ? (sol.innerText || "").trim().slice(0, 2500) : ""
    };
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
      var steps = stepsOf(qa);
      var shown = 0;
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
      hintBtn.type = "button";
      hintBtn.textContent = en ? "Hint" : "Hint दो";
      var input = document.createElement("input");
      input.type = "text";
      input.placeholder = en ? "Write your doubt…" : "अपना doubt लिखो…";
      input.setAttribute("aria-label", "Doubt");
      var askBtn = document.createElement("button");
      askBtn.type = "button";
      askBtn.textContent = en ? "Ask" : "पूछो";
      row.appendChild(hintBtn); row.appendChild(input); row.appendChild(askBtn);
      panel.appendChild(row);
      wrap.appendChild(panel);

      hintBtn.addEventListener("click", function () {
        if (shown < steps.length) {
          var p = document.createElement("p");
          p.textContent = (shown === 0
            ? (en ? "Hint: " : "Hint: ") : (en ? "Next step: " : "अगला step: "))
            + steps[shown];
          panel.insertBefore(p, row);
          shown++;
          if (shown >= steps.length)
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
        var ctx = contextOf(qa);
        var key = hash(ctx.question + "|" + doubt + "|" + lang());
        var cached = cacheGet(key);
        var out = document.createElement("p");
        panel.insertBefore(out, row);
        if (cached) { out.textContent = cached; return; }
        if (usedToday() >= DAILY_LIMIT) {
          out.textContent = en
            ? "Today's tutor limit is over. See the solution steps above."
            : "आज की tutor limit पूरी हो गई। ऊपर solution के step देखो।";
          return;
        }
        if (!ENDPOINT) {
          out.textContent = en
            ? "Tutor is being set up. Use the Hint button — steps come one by one."
            : "Tutor अभी तैयार हो रहा है। Hint button दबाओ — step एक-एक करके आएँगे।";
          return;
        }
        out.textContent = en ? "Tutor is thinking…" : "Tutor सोच रहा है…";
        askBtn.disabled = true;
        bumpUsed();
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: ctx.question, options: ctx.options,
            solution: ctx.solution, doubt: doubt, lang: lang()
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          var ans = (d && d.answer) ? String(d.answer) : "";
          if (!ans) throw new Error("empty");
          out.textContent = ans;
          cacheSet(key, ans);
        }).catch(function () {
          out.textContent = en
            ? "Tutor could not answer. See the solution steps above."
            : "पक्का नहीं है, solution देखो। ऊपर Hint से step भी मिलेंगे।";
        }).then(function () { askBtn.disabled = false; });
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
