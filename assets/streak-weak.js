/* ExamRankers naya feature (23 Dec 2026): Daily Streak + Kamzor Topic
   - Roz padhai ka streak (localStorage, koi server/login nahi chahiye)
   - Practice history (erMathHist aadi) aur galtiyon (erMistakes) se
     sabse kamzor vishay pehchanta hai
   - Khud chalta hai: home par card dikhata hai, test/practice shuru
     karne par aaj ka din streak me jud jata hai
   - Suraksha: saara text textContent se banta hai (innerHTML me
     user data kabhi nahi), isliye XSS ka raasta nahi khulta */
(function (global) {
  "use strict";
  var KEY = "erStreakV1";
  var SUBJECTS = [
    ["erMathHist", "गणित (Maths)"], ["erReasonHist", "तर्कशक्ति (Reasoning)"],
    ["erGkHist", "सामान्य ज्ञान (GK)"], ["erSciHist", "विज्ञान (Science)"],
    ["erHinHist", "हिंदी व्याकरण"], ["erGramHist", "English Grammar"],
    ["erCompHist", "कंप्यूटर"], ["erDiHist", "आँकड़ा-विश्लेषण (DI)"],
    ["erDrillHist", "गणित गति"]
  ];

  function dayKey(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
  }
  function shiftDay(key, delta) {
    var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + delta);
    return dayKey(d);
  }
  /* days: {"2026-12-23":1,...} -> {current, longest, todayDone, total} */
  function streakStats(days, today) {
    today = today || dayKey();
    var keys = Object.keys(days || {}).filter(function (k) { return days[k]; }).sort();
    var longest = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      run = (prev && shiftDay(prev, 1) === k) ? run + 1 : 1;
      if (run > longest) longest = run;
      prev = k;
    });
    var current = 0, cursor = days && days[today] ? today : shiftDay(today, -1);
    while (days && days[cursor]) { current++; cursor = shiftDay(cursor, -1); }
    return { current: current, longest: longest, todayDone: !!(days && days[today]), total: keys.length };
  }
  /* histories: {key:[{score,total},...]} -> kamzor se majboot kram me
     sirf wahi vishay jisme kam se kam 1 abhyaas aur total>0 ho */
  function weakTopics(histories) {
    var out = [];
    SUBJECTS.forEach(function (s) {
      var h = (histories || {})[s[0]];
      if (!Array.isArray(h) || !h.length) return;
      var score = 0, total = 0, n = 0;
      h.forEach(function (e) {
        if (e && isFinite(e.score) && isFinite(e.total) && e.total > 0) {
          score += Math.max(0, e.score); total += e.total; n++;
        }
      });
      if (total > 0) out.push({ key: s[0], name: s[1], pct: Math.round(100 * score / total), attempts: n });
    });
    return out.sort(function (a, b) { return a.pct - b.pct; });
  }

  var api = { dayKey: dayKey, shiftDay: shiftDay, streakStats: streakStats, weakTopics: weakTopics, SUBJECTS: SUBJECTS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  global.erStreakWeak = api;
  if (typeof document === "undefined") return;

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); return (s && s.days) ? s : { days: {} }; }
    catch (e) { return { days: {} }; }
  }
  function markToday() {
    var s = load(), t = dayKey();
    if (!s.days[t]) {
      s.days[t] = 1;
      /* 400 din se purana hata do, localStorage halka rahe */
      var cut = shiftDay(t, -400);
      Object.keys(s.days).forEach(function (k) { if (k < cut) delete s.days[k]; });
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    }
    return s;
  }
  function histories() {
    var h = {};
    SUBJECTS.forEach(function (s) {
      try { h[s[0]] = JSON.parse(localStorage.getItem(s[0]) || "[]"); } catch (e) { h[s[0]] = []; }
    });
    return h;
  }
  function el(tag, text, style) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (style) n.setAttribute("style", style);
    return n;
  }
  function render() {
    var hash = (location.hash || "").replace(/^#/, "");
    if (hash && hash !== "home") return;
    var app = document.getElementById("app");
    if (!app) return;
    var stats = streakStats(load().days);
    var weak = weakTopics(histories()).slice(0, 3);
    var sig = stats.current + "|" + stats.longest + "|" + stats.total + "|" +
      (stats.todayDone ? 1 : 0) + "|" + weak.map(function (w) { return w.key + w.pct; }).join(",");
    var card = document.getElementById("er-streak-card");
    if (card && card.getAttribute("data-er-sig") === sig && card.children.length) return;
    var fresh = !card;
    if (fresh) {
      card = el("section", null,
        "margin:14px 0;padding:16px;border:1.5px solid var(--line,#d7dee8);border-radius:16px;background:var(--surface,#fff)");
      card.id = "er-streak-card";
    }
    card.setAttribute("aria-label", "रोज़ की पढ़ाई और कमज़ोर विषय");
    card.setAttribute("data-er-sig", sig);
    while (card.firstChild) card.removeChild(card.firstChild);
    card.appendChild(el("h2", "🔥 रोज़ की पढ़ाई — " + stats.current + " दिन का स्ट्रीक",
      "margin:0 0 6px;font-size:18px"));
    card.appendChild(el("p",
      (stats.todayDone ? "आज की पढ़ाई हो गई ✅" : "आज एक टेस्ट या अभ्यास करो, स्ट्रीक जुड़ जाएगा") +
      " · सबसे लंबा स्ट्रीक: " + stats.longest + " दिन · कुल दिन: " + stats.total,
      "margin:0 0 8px;opacity:.85"));
    if (weak.length) {
      card.appendChild(el("p", "कमज़ोर विषय (पहले इन पर ध्यान दो):", "margin:0 0 4px;font-weight:700"));
      var ul = el("ul", null, "margin:0;padding-left:20px");
      weak.forEach(function (w) {
        ul.appendChild(el("li", w.name + " — " + w.pct + "% सही (" + w.attempts + " अभ्यास)"));
      });
      card.appendChild(ul);
    } else {
      card.appendChild(el("p", "प्रैक्टिस सेंटर में एक अभ्यास करो, कमज़ोर विषय यहीं दिखेगा।", "margin:0;opacity:.85"));
    }
    if (fresh) {
      var hero = app.querySelector(".er-hero");
      if (hero && hero.parentNode) hero.parentNode.insertBefore(card, hero.nextSibling);
      else app.insertBefore(card, app.firstChild);
    }
  }
  /* test/practice shuru = aaj ki padhai pakki */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(
      "[data-start],[data-er-start],[id^='er-'][id$='-card']") : null;
    if (b) { markToday(); setTimeout(render, 600); }
  }, true);
  window.addEventListener("hashchange", function () { setTimeout(render, 400); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
  /* home ka asal content baad me banta hai — card gayab ho to phir lagao */
  var tries = 0, iv = setInterval(function () {
    tries++; render();
    var c = document.getElementById("er-streak-card");
    if ((c && c.children.length && tries > 24) || tries > 60) clearInterval(iv);
  }, 500);
})(typeof window !== "undefined" ? window : this);
