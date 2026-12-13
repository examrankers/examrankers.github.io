/* ExamRankers extras: homepage aur saare category page ka
   saajha code — offline banner, PWA/SW suchna, offline/settings/
   bhasha/zoom/keyboard/modal/status/result/home-card ke chhote
   lazy loader. Bhaari code alag fileon mein hai aur zaroorat
   par hi load hota hai, isliye ye file halki rakho. */
function __erExtrasStyle(id, css) {
  var s = document.createElement("style");
  if (id) s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}
    (function () {
      function el(tag, id, css, text) {
        var n = document.createElement(tag);
        n.id = id; n.style.cssText = css; if (text) n.textContent = text;
        document.body.appendChild(n); return n;
      }
      var banner = el("div", "er-offline-banner",
        "display:none;position:fixed;top:0;left:0;right:0;z-index:99999;" +
        "background:#b45309;color:#fff;text-align:center;padding:8px 12px;" +
        "font:600 14px/1.4 system-ui,sans-serif",
        "इंटरनेट बंद है — खुले हुए पेज और टेस्ट ऑफ़लाइन चलेंगे");
      function netState() {
        banner.style.display = navigator.onLine ? "none" : "block";
      }
      window.addEventListener("offline", netState);
      window.addEventListener("online", netState);
      netState();
      /* Install button lazy (13 Dec 2026): button ka poora UI
         assets/pwa-install.js mein hai, sirf beforeinstallprompt
         aane par load hota hai. Stub event yaad rakh leta hai,
         isliye pehli baar bhi button dikhta hai. */
      window.addEventListener("beforeinstallprompt", function (e) {
        if (window.__erPwaInstall) return;
        e.preventDefault();
        window.__erInstallSeed = e;
        if (window.__erPwaInstallLoading) return;
        window.__erPwaInstallLoading = 1;
        var s = document.createElement("script");
        return; /* Install sirf sidebar */ s.src = "assets/pwa-install.js"; s.async = true;
        s.onerror = function () { window.__erPwaInstallLoading = 0; };
        document.head.appendChild(s);
      });
      window.addEventListener("appinstalled", function () {
        window.__erInstallSeed = null;
      });
      /* Naya version suchna (13 Dec 2026): khula tab har 30 minute,
         tab wapas dikhne aur online aane par naya version jaanchta
         hai. Suchna ka poora UI assets/sw-notice.js mein hai aur
         sirf naya worker sambhalne par lazy-load hota hai — aam
         session use download/parse nahi karta. Test/instructions
         chalte ya type karte samay suchna nahi aati, surakshit
         samay par aati hai. Refresh student ke haath mein hai. */
      if ("serviceWorker" in navigator &&
          (location.protocol === "https:" ||
           location.hostname === "localhost")) {
        var erSwReg = null, erSwLastCheck = 0;
        var erSwHadController = !!navigator.serviceWorker.controller;
        var erSwNoticeTimer = null;
        var erSwLoading = null;
        function erSwLoadNotice(cb) {
          if (window.__erSwNoticeShow) { if (cb) cb(); return; }
          if (erSwLoading) { if (cb) erSwLoading.push(cb); return; }
          erSwLoading = cb ? [cb] : [];
          var s = document.createElement("script");
          s.src = "assets/sw-notice.js"; s.async = true;
          s.onload = function () {
            var q = erSwLoading; erSwLoading = null;
            q.forEach(function (f) { f(); });
          };
          s.onerror = function () { erSwLoading = null; };
          document.head.appendChild(s);
        }
        function erSwShowNotice() {
          erSwLoadNotice(function () {
            if (window.__erSwNoticeShow) window.__erSwNoticeShow();
          });
        }
        function erSwCheckUpdate() {
          var now = Date.now();
          if (!erSwReg || now - erSwLastCheck < 300000) return;
          erSwLastCheck = now;
          try {
            var p = erSwReg.update();
            if (p && p.catch) p.catch(function () {});
          } catch (e) {}
        }
        navigator.serviceWorker.addEventListener("controllerchange", function () {
          if (erSwHadController && !document.querySelector(".player-page") &&
              !sessionStorage.getItem("erSwReloaded")) {
            try { sessionStorage.setItem("erSwReloaded", "1"); } catch (e) {}
            location.reload(); return;
          }
          if (erSwHadController && !erSwNoticeTimer)
            erSwNoticeTimer = setTimeout(erSwShowNotice, 800);
          erSwHadController = true;
        });
        window.addEventListener("load", function () {
          navigator.serviceWorker.register("sw.js").then(function (reg) {
            erSwReg = reg || null;
            erSwLastCheck = Date.now();
            if (reg) reg.update();
          }).catch(function () {});
        });
        setInterval(erSwCheckUpdate, 1800000);
        document.addEventListener("visibilitychange", function () {
          if (!document.hidden) erSwCheckUpdate();
        });
        window.addEventListener("online", erSwCheckUpdate);
        window.__erSwUpdate = { check: erSwCheckUpdate, show: erSwShowNotice };
      }
      window.__erPwa = { version: 1 };
    })();
    
/* er-offline lazy (13 Dec 2026): offline pack/series/size ka
   poora code assets/offline-ui.js mein hai aur ab sirf saved
   pack / series-exams-instructions page / us taraf ke sanket
   (hover/focus/click) / homepage scroll / profile sanket par
   load hota hai — aam homepage session use download/parse
   nahi karta. Offline page refresh par app.js erLoadOffline
   se turant mangta hai. Sudhaar offline-ui.js mein karo. */
(function () {
  var loading = null;
  window.erLoadOffline = function (cb) {
    if (window.erOfflinePage) { if (cb) cb(true); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    if (window.erLoadHomeCss) window.erLoadHomeCss(function () {});
    var s = document.createElement("script");
    s.src = "assets/offline-ui.js"; s.async = true;
    s.onload = function () {
      var done = function () {
        var q = loading; loading = null;
        q.forEach(function (f) { f(true); });
      };
      if (window.erLoadHomeCss) window.erLoadHomeCss(done); else done();
    };
    s.onerror = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(false); });
    };
    document.head.appendChild(s);
  };
  /* idle load band: sirf zaroorat par load (neeche ke sanket) */
  var wanted = false;
  function load() {
    if (wanted) return;
    wanted = true;
    window.erLoadOffline();
  }
  function savedPacks() {
    try {
      var m = JSON.parse(localStorage.getItem("erOfflinePacks") || "{}");
      return !!(m && Object.keys(m).length);
    } catch (e) { return false; }
  }
  function hashWanted() {
    var h = location.hash || "";
    return h === "#test-series" || h === "#exams" ||
      h.indexOf("#exams-") === 0 ||
      h === "#previous-year-papers" ||
      h.indexOf("#/exam/") === 0 ||
      h.indexOf("#/pyq-bank") === 0 ||
      h === "#/offline" ||
      /^#\/test\/[^/]+$/.test(h);
  }
  function check() { if (savedPacks() || hashWanted()) load(); }
  /* category page seedha series dikhata hai — wahan turant */
  var page = (location.pathname.split("/").pop() || "");
  if (page && page !== "index.html" && /\.html$/.test(page)) load();
  else check();
  window.addEventListener("hashchange", check);
  /* series/exam/test/profile ki taraf sanket milte hi load,
     taaki panel/button page khulne tak taiyaar rahein */
  var SEL = "#profile-btn,[data-side='series']," +
    "[data-side='papers'],[data-side^='cat:'],[data-examlink]," +
    "[data-open-exam],[data-nav-cat],[data-start],[data-resume]," +
    "[data-fresh],[data-series-tab],[data-series-jump]," +
    "[data-pyq-bank],[data-er-allpapers]";
  ["pointerover", "focusin", "click"].forEach(function (type) {
    document.addEventListener(type, function (ev) {
      var t = ev.target;
      if (!wanted && t && t.closest && t.closest(SEL)) load();
    }, true);
  });
  /* homepage par neeche scroll: home card discoverability
     bani rahe — hub card viewport ke paas aate hi load */
  function onScroll() {
    if (!wanted && (window.scrollY || 0) > 700) load();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        load();
      }
    }, { rootMargin: "600px" });
    var tries = 0;
    (function findHub() {
      if (wanted) return;
      var hub = document.getElementById("er-hub-card");
      if (hub) { io.observe(hub); return; }
      if (++tries < 24) setTimeout(findHub, 500);
    })();
  }
})();

/* er-settings lazy (13 Dec 2026): kam-data + padhne-suvidha ka
   poora code assets/settings-ui.js mein hai aur ab sirf saved
   pasand / dheema internet / profile button (hover/focus/click)
   par load hota hai — bina pasand wale aam session use
   download/parse nahi karte. Stub turant erLowDataOn, chuni
   suvidha ki class aur early style lagata hai, pehli paint
   pehle jaisi (koi FOUC nahi). Sudhaar settings-ui.js mein karo. */
(function () {
  function conn() {
    try { return navigator.connection || null; } catch (e) { return null; }
  }
  function isSlow() {
    var c = conn();
    if (!c) return false;
    if (c.saveData) return true;
    if (c.effectiveType === "slow-2g" || c.effectiveType === "2g")
      return true;
    if (c.downlink && c.downlink < 0.5) return true;
    return false;
  }
  function lowOn() {
    var s = null;
    try { s = localStorage.getItem("erLowData"); } catch (e) {}
    if (s === "on") return true;
    if (s === "off") return false;
    return isSlow();
  }
  window.ER_LOWDATA = 1;
  window.erLowDataOn = lowOn;
  /* chuni suvidha turant lagu; early style ke niyam
     settings-ui.js ke er-a11y-style jaise hi hain */
  var a11yOn = false, focusOn = true;
  try {
    var v = JSON.parse(localStorage.getItem("erA11y") || "{}");
    var h = document.documentElement;
    h.classList.toggle("er-a11y-big", v.size === 1);
    h.classList.toggle("er-a11y-huge", v.size === 2);
    h.classList.toggle("er-a11y-spacing", !!v.spacing);
    h.classList.toggle("er-a11y-contrast", !!v.contrast);
    h.classList.toggle("er-a11y-motion", !!v.motion);
    h.classList.toggle("er-a11y-focus", v.focus !== false);
    focusOn = v.focus !== false;
    a11yOn = v.size === 1 || v.size === 2 || !!v.spacing ||
      !!v.contrast || !!v.motion || v.focus === false;
  } catch (e) {}
  if (a11yOn || focusOn)
    __erExtrasStyle("er-a11y-early-style", "html.er-a11y-big body{zoom:1.12}html.er-a11y-huge body{zoom:1.25}html.er-a11y-spacing body p,html.er-a11y-spacing .q-text,html.er-a11y-spacing .opt-row,html.er-a11y-spacing li,html.er-a11y-spacing .menu-item{line-height:1.75!important;letter-spacing:.02em;word-spacing:.08em}html.er-a11y-contrast body{background:#fff!important;color:#000!important}html.er-a11y-contrast a{color:#0033cc!important;text-decoration:underline!important}html.er-a11y-contrast button,html.er-a11y-contrast input,html.er-a11y-contrast select,html.er-a11y-contrast textarea{border-color:#000!important}html.er-a11y-contrast .q-text,html.er-a11y-contrast .opt-row,html.er-a11y-contrast p,html.er-a11y-contrast li{color:#000!important}html.er-a11y-motion *,html.er-a11y-motion *::before,html.er-a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}html.er-a11y-focus :focus-visible{outline:3px solid #b45309!important;outline-offset:2px!important}");
  var loading = null;
  window.erLoadSettings = function (cb) {
    if (window.__erSettingsUi) { if (cb) cb(true); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    if (window.erLoadHomeCss) window.erLoadHomeCss(function () {});
    var s = document.createElement("script");
    s.src = "assets/settings-ui.js"; s.async = true;
    s.onload = function () {
      var done = function () {
        var q = loading; loading = null;
        q.forEach(function (f) { f(true); });
      };
      if (window.erLoadHomeCss) window.erLoadHomeCss(done); else done();
    };
    s.onerror = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(false); });
    };
    document.head.appendChild(s);
  };
  /* profile menu ka sanket (hover/focus/click) milte hi load */
  ["pointerover", "focusin", "click"].forEach(function (type) {
    document.addEventListener(type, function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest("#profile-btn"))
        window.erLoadSettings();
    }, true);
  });
  /* saved pasand / dheema internet: turant load */
  if (lowOn() || isSlow() || a11yOn) window.erLoadSettings();
  /* internet baad mein dheema ho to bhi load */
  var c = conn();
  if (c && c.addEventListener)
    c.addEventListener("change", function () {
      if (lowOn() || isSlow()) window.erLoadSettings();
    });
})();

__erExtrasStyle("er-i18n-css", "\n.er-ui-lang{display:inline-flex;align-items:center;border:1.5px solid var(--line,#d7dee8);border-radius:999px;overflow:hidden;background:var(--surface,#fff);flex:none}\n.er-ui-lang button{border:0;background:transparent;color:var(--muted,#5b6b7f);font:inherit;font-size:12.5px;font-weight:700;padding:5px 9px;cursor:pointer;line-height:1.2}\n.er-ui-lang button.on{background:var(--tb-cyan,#0891b2);color:#fff}\n@media(max-width:640px){.er-ui-lang button{font-size:11px;padding:4px 6px}}\n.series-lang,.test-lang,.card-lang{background:rgba(8,145,178,.10);border:1px solid rgba(8,145,178,.35);border-radius:999px;padding:2px 10px}\n.test-lang,.card-lang{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#0090c1}\n.er-lang-ask{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:1200;background:var(--surface,#fff);color:var(--ink,#141a24);border:1.5px solid var(--line,#d7dee8);border-radius:16px;box-shadow:0 12px 40px rgba(10,25,47,.25);padding:14px 16px;text-align:center;max-width:min(92vw,420px)}\n.er-lang-ask p{margin:0 0 10px;font-weight:700;font-size:15px}\n.er-lang-ask .row{display:flex;gap:10px;justify-content:center}\n.er-lang-ask .row button{font:inherit;font-weight:800;font-size:15px;padding:10px 22px;border-radius:999px;border:1.5px solid var(--tb-cyan,#0891b2);background:transparent;color:var(--tb-cyan,#0891b2);cursor:pointer}\n.er-lang-ask .row button:hover{background:var(--tb-cyan,#0891b2);color:#fff}\n.er-lang-ask .x{position:absolute;top:4px;right:8px;border:0;background:transparent;font-size:16px;cursor:pointer;color:var(--muted,#5b6b7f);padding:6px}\n");
/* Interface bhasha: header mein हिंदी | English switch, default
   Hindi, chunav erUiLang mein (logout par stash, wahi account
   par wapas). Bhaari hissa assets/lang-ui.js mein hai — English
   pref par turant, pehli baar 700ms par load; returning
   Hindi user par load NAHI hota — pref watcher (login/
   logout/dusra tab) isi stub mein hai. Dictionary sirf
   English par. Switch stub yahin rehta hai. */
(function () {
  var KEY = "erUiLang";
  function pref() {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  window.erUiLangPref = pref();
  var loading = null;
  function loadLang(cb) {
    if (window.__erLangUi) { if (cb) cb(); return; }
    if (loading) { if (cb) loading.push(cb); return; }
    loading = cb ? [cb] : [];
    var s = document.createElement("script");
    s.src = "assets/lang-ui.js"; s.async = true;
    s.onload = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(); });
    };
    s.onerror = function () { loading = null; };
    document.head.appendChild(s);
  }
  window.__erLoadLangUi = loadLang;
  function paint() {
    var p = pref();
    document.querySelectorAll("#er-ui-lang button").forEach(function (b) {
      var on = b.getAttribute("data-ui-lang") === p;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  window.__erLangPaint = paint;
  /* pref bahar se badle (login/logout par stash wapas, ya
     dusra tab) to interface bhi badle — ye halka watcher
     stub mein hai, isliye returning Hindi user ko sirf iske
     liye lang-ui.js idle mein load nahi karna padta */
  var last = pref();
  function watch() {
    var p = pref();
    if (p === last) return;
    last = p;
    window.erUiLangPref = p;
    paint();
    if (p === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
    });
    else location.reload();
  }
  /* event-only watcher: dusra tab = storage event;
     isi tab mein login/logout/backup se pref badle
     to woh code "er-lang-pref-check" bhejta hai;
     tab par wapas aane par ek jaanch aur. Koi
     permanent interval nahi chalta. */
  window.addEventListener("storage", watch);
  window.addEventListener("er-lang-pref-check", watch);
  window.addEventListener("focus", watch);
  document.addEventListener("visibilitychange",
    function () { if (!document.hidden) watch(); });
  function setLang(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    last = v;
    window.erUiLangPref = v;
    paint();
    if (v === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
    });
    else location.reload();
  }
  window.__erSetUiLang = setLang;
  function build() {
    if (document.getElementById("er-ui-lang")) { paint(); return; }
    var host = document.querySelector(".top-icons");
    if (!host) return;
    var wrap = document.createElement("div");
    wrap.className = "er-ui-lang";
    wrap.id = "er-ui-lang";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "भाषा / Language");
    wrap.innerHTML = '<button type="button" data-ui-lang="hi">हिंदी</button>' +
      '<button type="button" data-ui-lang="en">English</button>';
    var langWrap = host.querySelector(".lang-wrap");
    host.insertBefore(wrap, langWrap || host.firstChild);
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-ui-lang]") : null;
      if (b) setLang(b.getAttribute("data-ui-lang"));
    });
    paint();
  }
  function firstVisit() {
    try {
      return !localStorage.getItem(KEY) &&
        !localStorage.getItem("erUiLangAsked");
    } catch (e) { return false; }
  }
  function start() {
    build();
    if (pref() === "en") loadLang(function () {
      if (window.__erLangApplyEn) window.__erLangApplyEn();
    });
    else if (firstVisit()) setTimeout(function () { loadLang(); }, 700);
    /* returning Hindi user: lang-ui load nahi — watcher upar hai */
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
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
  var loading = false, queued = false, lastOut = null, prevOv = null;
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
  var loading = false, queue = [];
  window.__erStatusQueue = queue;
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
