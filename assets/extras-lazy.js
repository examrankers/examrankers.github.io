/* ExamRankers extras-lazy (13 Dec 2026 speed split): figure
   zoom, keyboard shortcut, modal focus, status suchna, result
   card aur homepage card (aaj ka sawaal + ulti ginti) ke chhote
   trigger yahan hain. Ye homepage ke pehle paint ke liye zaroori
   nahi, isliye extras.js ka halka stub inhe khaali samay (idle)
   ya pehle sparsh/kunji/scroll par load karta hai — pehla page
   halka khulta hai. Pehla event (figure click, Ctrl+K, sandesh)
   stub yaad rakhkar yahan replay kar deta hai, isliye koi kaam
   chhootta nahi. Bhaari code pehle ki tarah alag fileon mein
   zaroorat par hi load hota hai. Naya aisa trigger yahin jodo,
   extras.js mein nahi. */
/* Figure zoom lazy (13 Dec 2026): badi image ka poora code
   assets/img-zoom.js mein hai aur sirf pehli figure click par
   load hota hai — bina figure wale page use download/parse
   nahi karte. Loader pehli click rok kar yaad rakhta hai aur
   load hote hi wahi click dobara chala deta hai, isliye pehli
   baar bhi figure badi khulti hai aur option galti se nahi
   chunta. */
(function () {
  if (window.__erZoomLoader || window.__erImgZoom) return;
  window.__erZoomLoader = 1;
  var loading = false;
  if (window.__erZoomSeed && !window.__erImgZoom) {
    loading = true;
    var s0 = document.createElement("script");
    s0.src = "assets/img-zoom.js";
    s0.onerror = function () { loading = false; };
    document.head.appendChild(s0);
  }
  document.addEventListener("click", function (e) {
    if (window.__erImgZoom) return;
    var t = e.target;
    if (!t || !t.classList ||
        !(t.classList.contains("q-fig") ||
          t.classList.contains("opt-img"))) return;
    e.preventDefault(); e.stopPropagation();
    window.__erZoomSeed = t;
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/img-zoom.js";
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }, true);
})();

/* Keyboard lazy: poora code assets/keyboard.js mein, sirf
   pehli shortcut kunji (Ctrl/Cmd+K, / ya ?) par load; loader
   wahi kaam load ke turant baad kar deta hai. Test/type karte
   samay loader band rehta hai. */
(function () {
  if (window.__erKeysLoader) return;
  window.__erKeysLoader = 1;
  function en() { return window.erUiLangPref === "en"; }
  function typing(t) {
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
      t.tagName === "SELECT" || t.isContentEditable);
  }
  function busy() {
    return document.querySelector(".player-page,.instr-page") ||
      document.querySelector(".modal-overlay:not([hidden])") ||
      document.querySelector(".er-img-zoom");
  }
  function hasSearch() {
    return !!(document.getElementById("er-hero-search") ||
      document.getElementById("header-search"));
  }
  var loading = false, queue = [];
  if (window.__erKeysEarly) {
    var _early = window.__erKeysEarly;
    window.__erKeysEarly = null;
    setTimeout(function () { load(_early); }, 0);
  }
  function load(action) {
    queue.push(action);
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/keyboard.js";
    s.onload = function () {
      var q = queue; queue = [];
      q.forEach(function (a) {
        if (window.__erKeysAction) window.__erKeysAction(a);
      });
    };
    s.onerror = function () {
      loading = false;
      var q = queue; queue = [];
      /* file na aaye to khoj wala kaam yahin kar do */
      if (q.indexOf("search") >= 0) {
        var hero = document.getElementById("er-hero-search");
        var head = document.getElementById("header-search");
        var box = (hero && hero.offsetParent !== null) ? hero : head;
        if (box) { box.focus(); try { box.select(); } catch (e) {} }
      }
    };
    document.head.appendChild(s);
  }
  document.addEventListener("keydown", function (e) {
    if (window.__erKeys) return; /* asal handler lag chuka */
    if ((e.ctrlKey || e.metaKey) && !e.altKey &&
        (e.key === "k" || e.key === "K")) {
      if (busy() || !hasSearch()) return;
      e.preventDefault(); load("search"); return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing(e.target) || busy()) return;
    if (e.key === "/" && hasSearch()) {
      e.preventDefault(); load("search");
    } else if (e.key === "?") {
      e.preventDefault(); load("help");
    }
  });
  function mark() {
    ["header-search", "er-hero-search"].forEach(function (id) {
      var b = document.getElementById(id);
      if (b && !b.getAttribute("aria-keyshortcuts")) {
        b.setAttribute("aria-keyshortcuts", "Control+K");
        b.title = en() ? "Search tests (Ctrl+K)" : "टेस्ट खोजें (Ctrl+K)";
      }
    });
  }
  mark();
  var markQueued = false;
  new MutationObserver(function () {
    if (markQueued) return; markQueued = true;
    requestAnimationFrame(function () { markQueued = false; mark(); });
  }).observe(document.documentElement,
    { childList: true, subtree: true });
})();

/* Modal focus lazy: poora code assets/modal-focus.js mein,
   sirf pehla modal khulte hi load. Loader kholne wala button
   yaad rakhta hai, scroll band karta hai aur load tak Tab
   rokta hai — pehle modal par bhi focus surakshit rehta hai. */
(function () {
  if (window.__erModalLoader || window.__erModalFocus) return;
  window.__erModalLoader = 1;
  var SEL = ".modal-overlay:not([hidden]),.er-img-zoom,.er-a11y-back,.er-keys-ov";
  var loading = false, queued = false,
      lastOut = window.__erModalEarlyOut || null, prevOv = null;
  function noteOut(e) {
    var t = e.target;
    if (!t || !t.closest || t.closest(SEL)) return;
    var el = t.closest("button,a[href],input,select,textarea,[tabindex]");
    if (el) lastOut = el;
  }
  document.addEventListener("focusin", noteOut, true);
  document.addEventListener("click", noteOut, true);
  function load() {
    if (loading || window.__erModalFocus) return;
    loading = true;
    if (document.body && prevOv === null) {
      prevOv = document.body.style.overflow || "";
      document.body.style.overflow = "hidden";
    }
    window.__erModalSeed = { lastOut: lastOut, prevOv: prevOv };
    var s = document.createElement("script");
    s.src = "assets/modal-focus.js";
    s.onerror = function () {
      loading = false;
      if (document.body && prevOv !== null &&
          !document.querySelector(SEL)) {
        document.body.style.overflow = prevOv; prevOv = null;
      }
    };
    document.head.appendChild(s);
  }
  function check() {
    queued = false;
    if (!window.__erModalFocus && document.querySelector(SEL)) load();
  }
  function queue() {
    if (queued) return; queued = true;
    if (window.requestAnimationFrame) requestAnimationFrame(check);
    else setTimeout(check, 0);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || window.__erModalFocus) return;
    if (document.querySelector(SEL)) { e.preventDefault(); load(); }
  }, true);
  new MutationObserver(queue).observe(document.documentElement,
    { childList: true, subtree: true, attributes: true,
      attributeFilter: ["hidden"] });
  queue();
})();

/* Status suchna lazy: toast/aria-live ka poora code
   assets/status-toast.js mein, sirf pehli zaroorat par load
   (erAnnounce, Mark/Bookmark/Clear/raat-mode click, test ki
   ghadi, internet wapas). Loader pehla sandesh yaad rakhkar
   load ke turant baad dikha deta hai. */
(function () {
  if (window.__erStatusLoader) return;
  window.__erStatusLoader = 1;
  var loading = false,
      queue = window.__erStatusEarlyQueue || [];
  window.__erStatusQueue = queue;
  if (queue.length) setTimeout(load, 0);
  function load() {
    if (loading || window.__erStatusToast) return;
    loading = true;
    var s = document.createElement("script");
    s.src = "assets/status-toast.js";
    s.onload = function () { loading = false; };
    s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }
  window.erAnnounce = function (hi, enText, urgent) {
    queue.push(["announce", hi, enText, urgent]);
    load();
  };
  document.addEventListener("click", function (e) {
    if (window.__erStatusToast) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("#btn-mark,#btn-mark-next,#btn-bookmark," +
      "#btn-clear,#btn-night");
    if (!b) return;
    queue.push(["click", {
      id: b.id || "btn-night",
      on: b.classList.contains("is-on"),
      answered: !!document.querySelector('[data-opt][aria-pressed="true"]')
    }]);
    load();
  }, true);
  window.addEventListener("online", function () {
    if (window.__erStatusToast) return;
    queue.push(["announce", "इंटरनेट वापस आ गया",
      "You are back online", false]);
    load();
  });
  /* test ki ghadi dikhte hi load — samay padav na chhoote.
     Poll nahi: MutationObserver, ghadi milte hi band, taaki
     homepage par hamesha timer na chale. */
  var obs = null, queued = false;
  function checkTimer() {
    queued = false;
    if (window.__erStatusToast || document.getElementById("timer-val")) {
      if (obs) { obs.disconnect(); obs = null; }
      if (!window.__erStatusToast) load();
      return true;
    }
    return false;
  }
  if (!checkTimer() && window.MutationObserver) {
    obs = new MutationObserver(function () {
      if (queued) return; queued = true;
      if (window.requestAnimationFrame) requestAnimationFrame(checkTimer);
      else setTimeout(checkTimer, 0);
    });
    obs.observe(document.documentElement,
      { childList: true, subtree: true });
  }
})();

/* Result Card lazy: poora code assets/result-card.js mein,
   sirf result page ka print button dikhne par load; card code
   MutationObserver se Download/Share button jodta hai. */
(function () {
  if (window.__erResultCardLoader) return;
  window.__erResultCardLoader = 1;
  var done = false, queued = false;
  function maybe() {
    queued = false;
    if (done || !document.getElementById("btn-print-result")) return;
    done = true;
    var s = document.createElement("script");
    s.src = "assets/result-card.js";
    document.head.appendChild(s);
  }
  function queue() {
    if (queued || done) return; queued = true;
    setTimeout(maybe, 60);
  }
  function start() {
    maybe();
    if (!done && window.MutationObserver && document.body)
      new MutationObserver(queue).observe(document.body,
        { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Homepage card lazy: aaj ka sawaal + ulti ginti ka code
   assets/home-cards.js mein hai aur card homepage ke sabse
   neeche hain, isliye file (aur uske peeche qotd-pool.js)
   homepage khulte hi load NAHI hoti — pehle paint ke baad
   khaali samay (idle) mein load hoti hai, taaki neeche
   pahunchte hi card taiyaar milein aur seedha neeche jaane
   (End/scrollbar) par bhi dikhein; Data Saver/2g par idle
   load nahi, wahan sirf neeche wala hissa paas aane par
   (.site-foot IntersectionObserver rootMargin 1800px, ya
   scroll par neeche se 1600px ke andar) load hoti hai.
   Card MutationObserver se sahi jagah/kram mein judte hain,
   der se load par bhi wahi card dikhta hai. */
(function () {
  if (window.__erHomeCards) return;
  window.__erHomeCards = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var done = false, io = null, mo = null;
  function load() {
    if (done) return;
    done = true;
    if (io) io.disconnect();
    if (mo) mo.disconnect();
    window.removeEventListener("scroll", onScroll);
    if (window.__erLoadI18nLazy) window.__erLoadI18nLazy();
    var s = document.createElement("script");
    s.src = "assets/home-cards.js";
    s.async = true;
    document.head.appendChild(s);
  }
  window.__erLoadHomeCards = load;
  function nearBottom() {
    var de = document.documentElement;
    var h = Math.max(de.scrollHeight, document.body ?
      document.body.scrollHeight : 0);
    return window.scrollY > 300 &&
      h - (window.scrollY + window.innerHeight) < 1600;
  }
  function onScroll() { if (nearBottom()) load(); }
  function watch() {
    if (done) return true;
    var anchor = document.querySelector(".er-final-cta, .site-foot");
    if (!anchor) return false;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) load();
      }, { rootMargin: "1800px 0px" });
      io.observe(anchor);
    }
    return true;
  }
  function start() {
    if (watch()) { /* anchor mil gaya */ }
    else if (window.MutationObserver && document.body) {
      mo = new MutationObserver(function () {
        if (watch() && mo) { mo.disconnect(); mo = null; }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    if (window.scrollY > 300 && nearBottom()) load();
    /* Khaali samay mein pehle se load (13 Dec 2026): homepage
       bahut lamba hai aur scroll par aur badhta hai, isliye
       sirf neeche-paas wale trigger se card aksar der se aate
       the. Idle load se pehla paint halka rehta hai aur card
       neeche taiyaar milte hain. Data Saver/2g/low-data par
       idle load band — wahan scroll trigger hi chalega. */
    try {
      var conn = navigator.connection || {};
      var slow = conn.saveData ||
        /^(slow-)?2g$/.test(conn.effectiveType || "") ||
        (window.erLowDataOn && window.erLowDataOn());
      if (!slow) {
        if (window.requestIdleCallback)
          requestIdleCallback(function () { load(); },
            { timeout: 4000 });
        else setTimeout(load, 3500);
      }
    } catch (e) {}
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile My Study kendra collapse (17 Dec 2026): 97 kendra card
   phone par ~1,900px lete the, Practice Centre bahut neeche
   chala jata tha. Phone par shuru mein 12 kendra, baaki ek
   button se; khoj/samuh-chip/pin par sab match dikhte hain. */
(function () {
  var expanded = false;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refresh(root) {
    var input = root.querySelector("[data-er-kendra-search]");
    var chip = root.querySelector(
      ".er-kendra-chip[aria-pressed='true']" +
      ":not([data-er-kendra-group='all'])");
    var searching = (input && input.value.trim()) || chip;
    root.classList.toggle("er-kendra-collapsed",
      !expanded && !searching);
    var btn = root.querySelector("#er-kendra-more");
    if (btn) {
      var n = root.querySelectorAll(".er-kendra-closed").length;
      btn.textContent = searching
        ? (isEnglish() ? "Search results are shown above"
                       : "खोज के परिणाम ऊपर दिख रहे हैं")
        : expanded
          ? (isEnglish() ? "Show fewer centres ▴"
                         : "कम केंद्र दिखाओ ▴")
          : (isEnglish() ? "Show all " + n + " centres ▾"
                         : "सभी " + n + " केंद्र देखो ▾");
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
  }
  function init() {
    var root = document.getElementById("er-my-study");
    if (!root || root.querySelector("#er-kendra-more")) return;
    var cards = root.querySelectorAll(".er-kendra-closed");
    var search = root.querySelector("#er-kendra-search-card");
    if (!search || cards.length < 20) return;
    cards.forEach(function (c) {
      var pin = c.querySelector(".er-kendra-pin[aria-pressed='true']");
      if (pin) c.classList.add("er-kendra-keep");
    });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "er-kendra-more";
    btn.className = "btn btn-ghost er-kendra-more";
    btn.addEventListener("click", function () {
      expanded = !expanded;
      refresh(root);
      if (!expanded)
        search.scrollIntoView({ block: "start" });
    });
    search.appendChild(btn);
    root.addEventListener("input", function (e) {
      if (e.target.matches("[data-er-kendra-search]"))
        setTimeout(function () { refresh(root); }, 60);
    });
    root.addEventListener("click", function (e) {
      if (e.target.closest(".er-kendra-chip") ||
          e.target.closest("[data-er-kendra-all='1']")) {
        if (e.target.closest("[data-er-kendra-all='1']"))
          expanded = true;
        setTimeout(function () { refresh(root); }, 80);
      }
      var pin = e.target.closest(".er-kendra-pin");
      if (pin) setTimeout(function () {
        var card = pin.closest(".er-kendra-closed");
        if (card) card.classList.toggle("er-kendra-keep",
          pin.getAttribute("aria-pressed") === "true");
      }, 80);
    });
    refresh(root);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; init(); }, 120);
  });
  function start() {
    init();
    if (document.body)
      mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Mobile series list collapse (17 Dec 2026): ek exam ki series
   page par 36-109 test row phone par hazaron px lete the.
   Phone par pehle 10 test dikhte hain, baaki "aur test dekho"
   button se khulte hain; tab/filter badalne par ginati phir
   se hoti hai, adhura (resume) test hamesha dikhta hai. */
(function () {
  var LIMIT = 10;
  function isEnglish() {
    try {
      var l = localStorage.getItem("erUiLang") ||
        document.documentElement.lang || "";
      return /^en/i.test(l);
    } catch (e) { return false; }
  }
  function refreshPanel(panel) {
    var rows = panel.querySelectorAll(":scope > .test-row");
    var btn = panel.nextElementSibling;
    if (!btn || !btn.classList.contains("er-list-more")) btn = null;
    if (getComputedStyle(panel).display === "none") {
      if (btn) btn.hidden = true;
      return;
    }
    if (rows.length <= LIMIT) {
      panel.classList.add("er-list-open");
      if (btn) btn.hidden = true;
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost er-list-more";
      btn.addEventListener("click", function () {
        panel.dataset.erOpen =
          panel.dataset.erOpen === "1" ? "" : "1";
        refreshPanel(panel);
        if (panel.dataset.erOpen !== "1")
          panel.scrollIntoView({ block: "start" });
      });
      panel.parentNode.insertBefore(btn, panel.nextSibling);
    }
    rows.forEach(function (r) {
      if (r.querySelector(".resume-info"))
        r.classList.add("er-row-keep");
    });
    /* ginati ke liye ek pal sab kholo, taaki filter se chhupe
       row aur collapse se chhupe row alag pehchane jaayein */
    panel.classList.add("er-list-open");
    var visible = 0, kept = 0, seen = 0;
    rows.forEach(function (r) {
      if (getComputedStyle(r).display === "none" &&
          !r.classList.contains("er-row-keep")) return;
      visible++;
      var keep = visible <= LIMIT ||
        r.classList.contains("er-row-keep");
      r.classList.toggle("er-row-hidden", !keep);
      if (keep) kept++;
    });
    var open = panel.dataset.erOpen === "1" || visible <= LIMIT;
    panel.classList.toggle("er-list-open", open);
    [...panel.children].forEach(function (c) {
      if (c.classList.contains("test-row")) seen++;
      if (c.classList.contains("year-divider"))
        c.classList.toggle("er-row-divider-hidden",
          !open && seen >= LIMIT);
    });
    if (visible <= LIMIT) { btn.hidden = true; return; }
    btn.hidden = false;
    var rest = visible - kept;
    var label = open
      ? (isEnglish() ? "Show fewer tests ▴"
                     : "कम टेस्ट दिखाओ ▴")
      : (isEnglish() ? "Show " + rest + " more tests ▾"
                     : "और " + rest + " टेस्ट देखो ▾");
    if (btn.textContent !== label) btn.textContent = label;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function init() {
    document.querySelectorAll(".series-panel").forEach(refreshPanel);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; init(); }, 120);
  });
  function start() {
    init();
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
      document.addEventListener("click", function (e) {
        if (e.target.closest("#series-page") &&
            !e.target.closest(".er-list-more"))
          setTimeout(init, 90);
      });
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
