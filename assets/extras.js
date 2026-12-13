/* ExamRankers extras (12 Dec 2026): homepage aur saare category
   page ka saajha code (homepage expander, PWA, offline/settings loader,
   bhasha switch, figure zoom). Pehle home-extras.js aur
   page-extras.js mein yahi code do baar tha — home se category
   page jaane par ~16 KB gzip phir download hota tha. Ab ek hi
   file hai, browser/SW cache se har page par turant milti hai.
   Homepage expander sirf homepage par chalta hai (pathname
   guard), baaki sab har page par bilkul pehle jaisa. Purani
   dono file abhi repo mein rakhi hain taaki cache mein atka
   purana page bhi toote nahi; agle run mein hatengi. */
function __erExtrasStyle(id, css) {
  var s = document.createElement("style");
  if (id) s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}
/* homepage half expander (11 Dec 2026): lambe homepage list ko
   "sabhi dekho / kam dekho" button ke peeche rakho. Render ke baad
   chalta hai; home dobara render ho to phir lag jata hai. */
(function () {
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  function addMore(grid, total, mobileOnly) {
    if (!grid || grid.classList.contains("hh-cap")) return;
    grid.classList.add("hh-cap");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hh-more" + (mobileOnly ? " hh-more-monly" : "");
    btn.setAttribute("aria-expanded", "false");
    function label() {
      var open = grid.classList.contains("hh-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.innerHTML = (open ? "कम देखो" : "सभी देखो (" + total + ")") +
        ' <span class="hh-chev" aria-hidden="true">▾</span>';
    }
    btn.addEventListener("click", function () {
      grid.classList.toggle("hh-open");
      label();
    });
    label();
    grid.parentNode.insertBefore(btn, grid.nextSibling);
  }
  function enhance() {
    var home = document.querySelector(".tb-home");
    if (!home || home.getAttribute("data-hh-done")) return;
    home.setAttribute("data-hh-done", "1");
    var cat = home.querySelector(".er-cat-grid");
    if (cat && cat.children.length > 4) addMore(cat, cat.children.length, false);
    var sec = home.querySelector(".er-sec-grid");
    if (sec && sec.children.length > 3) addMore(sec, sec.children.length, false);
    home.querySelectorAll(".er-year-chip").forEach(function (chip) {
      var wrap = chip.parentNode;
      if (wrap && !wrap.classList.contains("hh-year-chips")) {
        wrap.classList.add("hh-year-chips");
        if (wrap.children.length > 8) addMore(wrap, wrap.children.length, false);
      }
    });
    home.querySelectorAll(".cat-block .series-grid").forEach(function (grid) {
      var n = grid.children.length;
      if (n > 4) addMore(grid, n, false);
      else if (n > 1) addMore(grid, n, true);
    });
    var why = home.querySelector(".er-why-grid");
    if (why && why.children.length > 3) addMore(why, why.children.length, false);
    var faq = home.querySelector(".er-faq");
    if (faq && faq.children.length > 2) addMore(faq, faq.children.length, false);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { enhance(); })
      .observe(app, { childList: true });
  }
  enhance();
})();
__erExtrasStyle("", ".tb-home .er-final-cta{margin-top:14px;padding:18px 22px}.tb-home .site-foot{margin-top:16px}.tb-home .er-faq summary{padding:8px 0}");
    (function () {
      var deferred = null;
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
      var standalone = window.matchMedia &&
        window.matchMedia("(display-mode: standalone)").matches;
      var btn = el("button", "er-install-btn",
        "display:none;position:fixed;right:14px;bottom:14px;z-index:99999;" +
        "background:#0c1a36;color:#fff;border:2px solid #f5b301;border-radius:999px;" +
        "padding:12px 18px;font:700 15px/1 system-ui,sans-serif;cursor:pointer;" +
        "box-shadow:0 6px 20px rgba(0,0,0,.35)",
        "📲 ऐप इंस्टॉल करें");
      btn.type = "button";
      btn.setAttribute("aria-label", "ExamRankers ऐप इंस्टॉल करें");
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault(); deferred = e;
        if (!standalone) btn.style.display = "block";
      });
      btn.addEventListener("click", function () {
        if (!deferred) { btn.style.display = "none"; return; }
        deferred.prompt();
        deferred.userChoice.then(function () {
          deferred = null; btn.style.display = "none";
        });
      });
      window.addEventListener("appinstalled", function () {
        deferred = null; btn.style.display = "none";
      });
      /* Naya version suchna (13 Dec 2026): khula tab har 30 minute,
         tab wapas dikhne aur online aane par naya version jaanchta
         hai. Naya worker sambhal le to chhoti suchna aati hai —
         test/instructions chalte ya type karte samay nahi, surakshit
         samay par. Refresh student ke haath mein hai, apne aap nahi. */
      if ("serviceWorker" in navigator &&
          (location.protocol === "https:" ||
           location.hostname === "localhost")) {
        var erSwReg = null, erSwLastCheck = 0;
        var erSwHadController = !!navigator.serviceWorker.controller;
        var erSwNoticeTimer = null;
        function erSwSafeToShow() {
          if (!document.body) return false;
          if (document.body.classList.contains("player") ||
              document.body.classList.contains("instr")) return false;
          var a = document.activeElement;
          if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" ||
              a.tagName === "SELECT" || a.isContentEditable)) return false;
          return true;
        }
        function erSwShowNotice() {
          erSwNoticeTimer = null;
          try {
            if (sessionStorage.getItem("er-sw-notice-dismissed")) return;
          } catch (e) {}
          if (document.getElementById("er-sw-update")) return;
          if (!erSwSafeToShow()) {
            erSwNoticeTimer = setTimeout(erSwShowNotice, 15000);
            return;
          }
          var en = window.erUiLangPref === "en";
          var bar = document.createElement("div");
          bar.id = "er-sw-update";
          bar.setAttribute("role", "status");
          bar.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);" +
            "bottom:16px;z-index:9999;display:flex;gap:10px;align-items:center;" +
            "max-width:min(94vw,560px);padding:10px 14px;border-radius:14px;" +
            "background:#0c1a36;color:#fff;border:1px solid rgba(255,255,255,.25);" +
            "box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px;line-height:1.4";
          var msg = document.createElement("span");
          msg.textContent = en
            ? "A new version is ready — refresh to get the latest site."
            : "\u0928\u092f\u093e version \u0924\u0948\u092f\u093e\u0930 \u0939\u0948 \u2014 Refresh \u0915\u0930\u0928\u0947 \u0938\u0947 \u0924\u093e\u091c\u093c\u093e site \u092e\u093f\u0932\u0947\u0917\u0940\u0964";
          var go = document.createElement("button");
          go.type = "button";
          go.textContent = en ? "Refresh" : "Refresh \u0915\u0930\u094b";
          go.style.cssText = "flex:0 0 auto;border:0;border-radius:10px;" +
            "padding:8px 14px;background:#f97316;color:#fff;font-weight:700;cursor:pointer";
          go.addEventListener("click", function () { location.reload(); });
          var close = document.createElement("button");
          close.type = "button";
          close.textContent = "\u2715";
          close.setAttribute("aria-label", en ? "Dismiss" : "\u092c\u0902\u0926 \u0915\u0930\u0947\u0902");
          close.style.cssText = "flex:0 0 auto;border:0;background:transparent;" +
            "color:#fff;font-size:16px;cursor:pointer;padding:4px 6px";
          close.addEventListener("click", function () {
            try { sessionStorage.setItem("er-sw-notice-dismissed", "1"); } catch (e) {}
            bar.remove();
          });
          bar.appendChild(msg); bar.appendChild(go); bar.appendChild(close);
          document.body.appendChild(bar);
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
    
/* er-offline lazy (13 Dec 2026): offline pack/series/size ka poora
   code ab assets/offline-ui.js mein hai — pehle page ke saath
   ~43 KB (~9 KB gzip) har baar download/parse hota tha, jabki
   panel/button pehle paint ke baad hi kaam ke hain. Ab page
   khulne ke baad idle samay mein load hota hai; offline page
   refresh par app.js erLoadOffline se turant mangta hai.
   Naya offline sudhaar offline-ui.js mein karo, yahan nahi. */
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
  function idleLoad() {
    if (window.requestIdleCallback)
      requestIdleCallback(function () { window.erLoadOffline(); },
                          { timeout: 2500 });
    else setTimeout(function () { window.erLoadOffline(); }, 1200);
  }
  if (document.readyState === "complete") idleLoad();
  else window.addEventListener("load", idleLoad);
})();

/* er-settings lazy (13 Dec 2026): kam-data mode aur padhne ki
   suvidha ka poora code ab assets/settings-ui.js mein hai —
   pehle page ke saath ~19 KB (~6 KB gzip) har baar download/parse
   hota tha, jabki panel profile menu se hi khulte hain. Page
   khulne ke baad idle samay mein load hota hai; kam-data chaalu
   ho ya profile menu khule to turant. Neeche ka stub turant
   erLowDataOn aur chuni hui padhne-suvidha class laga deta hai,
   isliye pehla paint pehle jaisa hi dikhta hai.
   Naya settings sudhaar settings-ui.js mein karo, yahan nahi. */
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
  /* chuni hui padhne-suvidha turant lagu — panel code baad mein */
  try {
    var v = JSON.parse(localStorage.getItem("erA11y") || "{}");
    var h = document.documentElement;
    h.classList.toggle("er-a11y-big", v.size === 1);
    h.classList.toggle("er-a11y-huge", v.size === 2);
    h.classList.toggle("er-a11y-spacing", !!v.spacing);
    h.classList.toggle("er-a11y-contrast", !!v.contrast);
    h.classList.toggle("er-a11y-motion", !!v.motion);
    h.classList.toggle("er-a11y-focus", v.focus !== false);
  } catch (e) {}
  __erExtrasStyle("er-a11y-early-style", "\n      html.er-a11y-big body{zoom:1.12}\n      html.er-a11y-huge body{zoom:1.25}\n      html.er-a11y-spacing body p,html.er-a11y-spacing .q-text,html.er-a11y-spacing .opt-row,html.er-a11y-spacing li,html.er-a11y-spacing .menu-item{line-height:1.75!important;letter-spacing:.02em;word-spacing:.08em}\n      html.er-a11y-contrast body{background:#fff!important;color:#000!important}\n      html.er-a11y-contrast a{color:#0033cc!important;text-decoration:underline!important}\n      html.er-a11y-contrast button,html.er-a11y-contrast input,html.er-a11y-contrast select,html.er-a11y-contrast textarea{border-color:#000!important}\n      html.er-a11y-contrast .q-text,html.er-a11y-contrast .opt-row,html.er-a11y-contrast p,html.er-a11y-contrast li{color:#000!important}\n      html.er-a11y-motion *,html.er-a11y-motion *::before,html.er-a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\n      html.er-a11y-focus :focus-visible{outline:3px solid #b45309!important;outline-offset:2px!important}\n    ");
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
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest("#profile-btn"))
      window.erLoadSettings();
  }, true);
  if (lowOn()) { window.erLoadSettings(); return; }
  function idleLoad() {
    if (window.requestIdleCallback)
      requestIdleCallback(function () { window.erLoadSettings(); },
                          { timeout: 2500 });
    else setTimeout(function () { window.erLoadSettings(); }, 1200);
  }
  if (document.readyState === "complete") idleLoad();
  else window.addEventListener("load", idleLoad);
})();

__erExtrasStyle("er-i18n-css", "\n.er-ui-lang{display:inline-flex;align-items:center;border:1.5px solid var(--line,#d7dee8);border-radius:999px;overflow:hidden;background:var(--surface,#fff);flex:none}\n.er-ui-lang button{border:0;background:transparent;color:var(--muted,#5b6b7f);font:inherit;font-size:12.5px;font-weight:700;padding:5px 9px;cursor:pointer;line-height:1.2}\n.er-ui-lang button.on{background:var(--tb-cyan,#0891b2);color:#fff}\n@media(max-width:640px){.er-ui-lang button{font-size:11px;padding:4px 6px}}\n.series-lang,.test-lang,.card-lang{background:rgba(8,145,178,.10);border:1px solid rgba(8,145,178,.35);border-radius:999px;padding:2px 10px}\n.test-lang,.card-lang{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#0090c1}\n.er-lang-ask{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:1200;background:var(--surface,#fff);color:var(--ink,#141a24);border:1.5px solid var(--line,#d7dee8);border-radius:16px;box-shadow:0 12px 40px rgba(10,25,47,.25);padding:14px 16px;text-align:center;max-width:min(92vw,420px)}\n.er-lang-ask p{margin:0 0 10px;font-weight:700;font-size:15px}\n.er-lang-ask .row{display:flex;gap:10px;justify-content:center}\n.er-lang-ask .row button{font:inherit;font-weight:800;font-size:15px;padding:10px 22px;border-radius:999px;border:1.5px solid var(--tb-cyan,#0891b2);background:transparent;color:var(--tb-cyan,#0891b2);cursor:pointer}\n.er-lang-ask .row button:hover{background:var(--tb-cyan,#0891b2);color:#fff}\n.er-lang-ask .x{position:absolute;top:4px;right:8px;border:0;background:transparent;font-size:16px;cursor:pointer;color:var(--muted,#5b6b7f);padding:6px}\n");
/* Interface bhasha (12 Dec 2026): header mein हिंदी | English switch.
   Default Hindi — purane users ke liye kuch nahi badalta, dictionary
   file sirf English chunne par load hoti hai (page bhari nahi hota).
   Chunav erUiLang mein yaad rehta hai; ye ER_PERSONAL_KEYS mein hai,
   isliye logout par stash, wahi account login par wapas, dusra
   account fresh (Hindi) dekhta hai. Sawal/solution ki samagri nahi
   badalti — woh pehle se dono language mein hai; English interface
   par test ke sawalon ki default bhasha English ho jati hai. */
(function () {
  var KEY = "erUiLang";
  function pref() {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "hi"; }
    catch (e) { return "hi"; }
  }
  window.erUiLangPref = pref();
  var queue = null;
  function loadDict(cb) {
    if (window.ER_I18N_EN) { cb(); return; }
    if (queue) { queue.push(cb); return; }
    queue = [cb];
    var s = document.createElement("script");
    s.src = "assets/i18n-en.js";
    s.async = true;
    s.onload = function () {
      var q = queue; queue = null;
      q.forEach(function (f) { f(); });
    };
    s.onerror = function () { queue = null; };
    document.head.appendChild(s);
  }
  function paint() {
    var p = pref();
    document.querySelectorAll("#er-ui-lang button").forEach(function (b) {
      var on = b.getAttribute("data-ui-lang") === p;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function setInstrLangEn() {
    ["instr-lang", "instr-lang-top", "instr-lang-declare"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.disabled && el.value !== "en") {
        el.value = "en";
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  function applyEn() {
    document.documentElement.lang = "en";
    loadDict(function () {
      if (window.erI18nApply) window.erI18nApply();
      setInstrLangEn();
    });
  }
  function setLang(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    window.erUiLangPref = v;
    last = v;
    paint();
    if (v === "en") applyEn();
    else location.reload();
  }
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
  /* login/logout par pref bahar se badle to interface bhi badle */
  var last = pref();
  setInterval(function () {
    var p = pref();
    if (p !== last) {
      last = p;
      window.erUiLangPref = p;
      paint();
      if (p === "en") applyEn();
      else location.reload();
    }
  }, 1200);
  /* pehli baar aane par chhota language chunav — ek tap mein band,
     dobara pareshan nahi karta; band karne par default Hindi */
  function maybeAsk() {
    try {
      if (localStorage.getItem(KEY) || localStorage.getItem("erUiLangAsked"))
        return;
    } catch (e) { return; }
    if (document.getElementById("er-lang-ask")) return;
    var box = document.createElement("div");
    box.className = "er-lang-ask";
    box.id = "er-lang-ask";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "भाषा चुनें / Choose your language");
    box.innerHTML = '<button type="button" class="x" aria-label="बंद करें / Close">✕</button>' +
      '<p>भाषा चुनें / Choose your language</p>' +
      '<div class="row"><button type="button" data-ask-lang="hi">हिंदी</button>' +
      '<button type="button" data-ask-lang="en">English</button></div>';
    document.body.appendChild(box);
    function done() {
      try { localStorage.setItem("erUiLangAsked", "1"); } catch (e) {}
      box.remove();
    }
    box.querySelector(".x").addEventListener("click", done);
    box.querySelectorAll("[data-ask-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.getAttribute("data-ask-lang");
        done();
        if (v === "en") setLang("en");
        else {
          try { localStorage.setItem(KEY, "hi"); } catch (e) {}
          window.erUiLangPref = "hi"; last = "hi"; paint();
        }
      });
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      build(); setTimeout(maybeAsk, 700);
    });
  else { build(); setTimeout(maybeAsk, 700); }
  if (pref() === "en") applyEn();
})();
/* er-img-zoom: figure par tap/click se badi image */
(function(){if(window.__erImgZoom)return;window.__erImgZoom=1;
document.addEventListener("click",function(e){var t=e.target;
if(!t||!t.classList||!(t.classList.contains("q-fig")||t.classList.contains("opt-img")))return;
e.preventDefault();e.stopPropagation();
var o=document.createElement("div");o.className="er-img-zoom";
o.setAttribute("role","dialog");o.setAttribute("aria-label",t.alt||"आकृति");
var im=document.createElement("img");im.src=t.currentSrc||t.src;im.alt=t.alt||"";
var b=document.createElement("button");b.type="button";
b.className="er-img-zoom-close";b.textContent="✕";
b.setAttribute("aria-label","बंद करो");
o.appendChild(im);o.appendChild(b);
function close(){o.remove();document.removeEventListener("keydown",kd);}
function kd(ev){if(ev.key==="Escape")close();}
o.addEventListener("click",close);
document.addEventListener("keydown",kd);
document.body.appendChild(o);},true);})();

/* Keyboard layer (13 Dec 2026): Ctrl/Cmd+K ya / dabane par khoj
   box par focus, ? dabane par shortcut madad. Test chalte samay
   (player/instructions) aur type karte samay band — test ke apne
   shortcut (1-5, N, P, M, X) bilkul waise hi chalte hain.
   Madad Hindi/English mode ke hisaab se khulti hai. */
(function () {
  if (window.__erKeys) return; window.__erKeys = 1;
  __erExtrasStyle("er-keys-css",
    ".er-keys-ov{position:fixed;inset:0;z-index:1300;background:rgba(8,18,38,.55);" +
    "display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".er-keys-card{background:var(--surface,#fff);color:var(--ink,#141a24);" +
    "border-radius:18px;max-width:min(94vw,460px);width:100%;max-height:88dvh;" +
    "overflow:auto;padding:20px 22px;box-shadow:0 18px 50px rgba(10,25,47,.35)}" +
    ".er-keys-card h2{margin:0 36px 12px 0;font-size:20px}" +
    ".er-keys-card table{width:100%;border-collapse:collapse;font-size:14.5px}" +
    ".er-keys-card td{padding:7px 4px;border-top:1px solid var(--line,#d7dee8);vertical-align:top}" +
    ".er-keys-card td:first-child{white-space:nowrap;width:38%}" +
    ".er-keys-card kbd{display:inline-block;border:1.5px solid var(--line,#d7dee8);" +
    "border-bottom-width:3px;border-radius:7px;padding:1px 7px;margin:1px 2px;" +
    "font:inherit;font-size:13px;font-weight:700;background:var(--surface-2,#f2f5f9)}" +
    ".er-keys-x{float:right;border:0;background:transparent;font-size:18px;" +
    "cursor:pointer;color:var(--muted,#5b6b7f);padding:6px 8px;border-radius:8px}" +
    "@media print{.er-keys-ov{display:none!important}}");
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
  function focusSearch() {
    var hero = document.getElementById("er-hero-search");
    var head = document.getElementById("header-search");
    var box = (hero && hero.offsetParent !== null) ? hero : head;
    if (!box) return false;
    box.focus();
    try { box.select(); } catch (e) {}
    return true;
  }
  var lastFocus = null;
  function closeHelp() {
    var ov = document.getElementById("er-keys-help");
    if (ov) ov.remove();
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus(); } catch (e) {}
    }
    lastFocus = null;
  }
  function openHelp() {
    if (document.getElementById("er-keys-help")) { closeHelp(); return; }
    lastFocus = document.activeElement;
    var rows = en() ? [
      ["<kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>/</kbd>", "Search tests"],
      ["<kbd>?</kbd>", "This help"],
      ["<kbd>Esc</kbd>", "Close dialog / menu"],
      ["<kbd>1</kbd>–<kbd>5</kbd> / <kbd>A</kbd>–<kbd>E</kbd>", "Choose option (in test)"],
      ["<kbd>N</kbd> / <kbd>→</kbd>", "Next question (in test)"],
      ["<kbd>P</kbd> / <kbd>←</kbd>", "Previous question (in test)"],
      ["<kbd>M</kbd>", "Mark for review (in test)"],
      ["<kbd>X</kbd>", "Clear answer (in test)"],
      ["<kbd>Home</kbd> / <kbd>End</kbd>", "First / last question (in test)"],
      ["<kbd>+</kbd> / <kbd>-</kbd>", "Question font size (in test)"]
    ] : [
      ["<kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>/</kbd>", "टेस्ट खोजें"],
      ["<kbd>?</kbd>", "यह मदद"],
      ["<kbd>Esc</kbd>", "संवाद / मेनू बंद करें"],
      ["<kbd>1</kbd>–<kbd>5</kbd> / <kbd>A</kbd>–<kbd>E</kbd>", "विकल्प चुनें (टेस्ट में)"],
      ["<kbd>N</kbd> / <kbd>→</kbd>", "अगला सवाल (टेस्ट में)"],
      ["<kbd>P</kbd> / <kbd>←</kbd>", "पिछला सवाल (टेस्ट में)"],
      ["<kbd>M</kbd>", "समीक्षा के लिए चिह्नित करें (टेस्ट में)"],
      ["<kbd>X</kbd>", "उत्तर साफ़ करें (टेस्ट में)"],
      ["<kbd>Home</kbd> / <kbd>End</kbd>", "पहला / आख़िरी सवाल (टेस्ट में)"],
      ["<kbd>+</kbd> / <kbd>-</kbd>", "सवाल के अक्षर का आकार (टेस्ट में)"]
    ];
    var ov = document.createElement("div");
    ov.className = "er-keys-ov"; ov.id = "er-keys-help";
    var title = en() ? "Keyboard Shortcuts" : "कीबोर्ड शॉर्टकट";
    ov.innerHTML = '<div class="er-keys-card" role="dialog" aria-modal="true" ' +
      'aria-label="' + title + '">' +
      '<button type="button" class="er-keys-x" aria-label="' +
      (en() ? "Close" : "बंद करें") + '">✕</button>' +
      "<h2>" + title + "</h2><table>" +
      rows.map(function (r) {
        return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>";
      }).join("") + "</table></div>";
    ov.addEventListener("click", function (e) {
      if (e.target === ov || e.target.closest(".er-keys-x")) closeHelp();
    });
    document.body.appendChild(ov);
    var x = ov.querySelector(".er-keys-x");
    if (x) x.focus();
  }
  document.addEventListener("keydown", function (e) {
    var help = document.getElementById("er-keys-help");
    if (help) {
      if (e.key === "Escape") { e.preventDefault(); closeHelp(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        var x = help.querySelector(".er-keys-x");
        if (x) x.focus();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey &&
        (e.key === "k" || e.key === "K")) {
      if (busy()) return;
      if (focusSearch()) e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing(e.target) || busy()) return;
    if (e.key === "/") {
      if (focusSearch()) e.preventDefault();
    } else if (e.key === "?") {
      e.preventDefault(); openHelp();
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

/* Modal focus (13 Dec 2026): har modal (submit/pause/analytics/
   report/login/summary/flashcard/figure zoom) khulte hi focus
   surakshit jagah (submit/pause-confirm par Cancel pehle), Tab
   andar hi ghoome, peeche scroll band, band par focus kholne wale
   button par wapas (rerender ke baad usi id par). */
(function(){if(window.__erModalFocus)return;window.__erModalFocus=1;
var SEL=".modal-overlay:not([hidden]),.er-img-zoom,.er-a11y-back,.er-keys-ov";
var SAFE={"submit-modal":"#btn-submit-cancel","pause-confirm-modal":"#btn-pause-cancel",
"pause-modal":"#btn-resume","analytics-modal":"#analytics-close",
"test-report-modal":"#test-report-reason","report-modal":"#report-reason",
"er-login-modal":"#er-google-btn","er-a11y-back":"#er-a11y-close"};
var cur=null,retEl=null,retId="",prevOv=null,queued=false,lastOut=null;
function focusables(m){var els=m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'),out=[],i,el,st;
for(i=0;i<els.length;i++){el=els[i];if(el.hidden||el.closest("[hidden]"))continue;
st=window.getComputedStyle?getComputedStyle(el):null;
if(st&&(st.display==="none"||st.visibility==="hidden"))continue;out.push(el);}return out;}
function target(m){var s=SAFE[m.id]&&m.querySelector(SAFE[m.id]);if(s)return s;
var list=focusables(m),i,el;
for(i=0;i<list.length;i++){el=list[i];
if(el.tagName==="SELECT"||el.tagName==="TEXTAREA"||(el.tagName==="INPUT"&&el.type!=="checkbox"&&el.type!=="radio"))return el;}
for(i=0;i<list.length;i++){el=list[i];
if(/cancel|close|बंद|हो गया|✕/.test((el.id+" "+(el.textContent||"")).toLowerCase()))return el;}
return list[0]||null;}
function focusIt(el){if(!el)return;try{el.focus({preventScroll:true});}catch(e){el.focus();}}
function lock(on){if(!document.body)return;
if(on){if(prevOv===null){prevOv=document.body.style.overflow||"";document.body.style.overflow="hidden";}}
else if(prevOv!==null){document.body.style.overflow=prevOv;prevOv=null;}}
function sync(){queued=false;var m=document.querySelector(SEL);
if(m===cur)return;
if(m){if(!cur){var ae=document.activeElement;
retEl=(ae&&ae!==document.body&&!m.contains(ae))?ae:
((lastOut&&lastOut.isConnected&&!m.contains(lastOut))?lastOut:null);
retId=retEl&&retEl.id?retEl.id:"";}
cur=m;lock(true);
var tg=target(m);
if(tg&&(SAFE[m.id]||!m.contains(document.activeElement)))focusIt(tg);return;}
var prev=cur;cur=null;lock(false);var ae2=document.activeElement;
if(ae2&&ae2!==document.body&&ae2.isConnected&&!(prev&&prev.contains(ae2))){retEl=null;retId="";return;}
var back=(retEl&&retEl.isConnected)?retEl:(retId?document.getElementById(retId):null);
retEl=null;retId="";if(back&&!back.hidden)focusIt(back);}
function queue(){if(queued)return;queued=true;
if(window.requestAnimationFrame)requestAnimationFrame(sync);else setTimeout(sync,0);}
function noteOut(e){var t=e.target;if(!t||!t.closest)return;
if(t.closest(SEL))return;
var el=t.closest("button,a[href],input,select,textarea,[tabindex]");
if(el)lastOut=el;}
document.addEventListener("focusin",noteOut,true);
document.addEventListener("click",noteOut,true);
document.addEventListener("keydown",function(e){
if(e.key!=="Tab"||!cur||!cur.isConnected||cur.hidden)return;
var list=focusables(cur);if(!list.length){e.preventDefault();return;}
var first=list[0],last=list[list.length-1],ae=document.activeElement;
if(e.shiftKey&&(ae===first||!cur.contains(ae))){e.preventDefault();last.focus();}
else if(!e.shiftKey&&(ae===last||!cur.contains(ae))){e.preventDefault();first.focus();}},true);
new MutationObserver(queue).observe(document.documentElement,
{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
queue();})();

/* Status suchna (13 Dec 2026): Mark/Bookmark/Clear/raat-mode par
   chhota sandesh dikhta hai (button kabhi nahi rokta) + aria-live
   ghoshna. Samay padav 30/15/10/5/1 minute, internet wapas aane
   par bhi. Hindi mode Devanagari, English mode poora English. */
(function () {
  if (window.__erStatusToast) return;
  window.__erStatusToast = 1;
  function en() { return window.erUiLangPref === "en"; }
  __erExtrasStyle("er-toast-css",
    ".er-sr-only{position:absolute!important;width:1px;height:1px;" +
    "margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);" +
    "white-space:nowrap;border:0}" +
    "#er-toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));" +
    "transform:translate(-50%,12px);z-index:99990;max-width:min(92vw,440px);" +
    "background:#0c1a36;color:#fff;border:1.5px solid #f5b301;border-radius:999px;" +
    "padding:10px 18px;font:700 14.5px/1.35 system-ui,sans-serif;text-align:center;" +
    "box-shadow:0 10px 28px rgba(10,25,47,.35);opacity:0;pointer-events:none;" +
    "transition:opacity .18s ease,transform .18s ease}" +
    "#er-toast.show{opacity:1;transform:translate(-50%,0)}" +
    "@media(max-width:640px){#er-toast{bottom:calc(104px + env(safe-area-inset-bottom,0px));" +
    "font-size:14px;padding:9px 15px}}" +
    "@media(prefers-reduced-motion:reduce){#er-toast{transition:none;transform:translate(-50%,0)}}");
  var polite = document.createElement("div");
  polite.className = "er-sr-only";
  polite.setAttribute("aria-live", "polite");
  polite.setAttribute("aria-atomic", "true");
  var assertive = document.createElement("div");
  assertive.className = "er-sr-only";
  assertive.setAttribute("aria-live", "assertive");
  assertive.setAttribute("aria-atomic", "true");
  var toast = document.createElement("div");
  toast.id = "er-toast";
  toast.setAttribute("aria-hidden", "true");
  function mount() {
    if (!document.body) return;
    if (!polite.isConnected) document.body.appendChild(polite);
    if (!assertive.isConnected) document.body.appendChild(assertive);
    if (!toast.isConnected) document.body.appendChild(toast);
  }
  mount();
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", mount);
  var hideTimer = null, flip = false;
  function announce(hi, enText, urgent, showToast) {
    mount();
    var msg = en() ? enText : hi;
    flip = !flip;
    var region = urgent ? assertive : polite;
    region.textContent = "";
    setTimeout(function () {
      region.textContent = msg + (flip ? " " : "");
    }, 30);
    if (showToast === false) return;
    toast.textContent = msg;
    toast.classList.add("show");
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, urgent ? 4200 : 2600);
  }
  window.erAnnounce = function (hi, enText, urgent) {
    announce(hi, enText || hi, !!urgent, true);
  };
  /* Sandesh kaam ke baad ki asal sthiti se — kabhi ulta nahi. */
  var before = null;
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("#btn-mark,#btn-mark-next,#btn-bookmark," +
      "#btn-clear,#btn-night,[data-night]");
    if (!b) return;
    before = {
      id: b.id || "data-night",
      on: b.classList.contains("is-on"),
      answered: !!document.querySelector('[data-opt][aria-pressed="true"]')
    };
    setTimeout(function () {
      var s = before; before = null;
      if (!s) return;
      var now = document.getElementById(s.id);
      var on = now ? now.classList.contains("is-on") : !s.on;
      if (s.id === "btn-mark" || s.id === "btn-mark-next") {
        if (on) announce("सवाल Review के लिए Mark हुआ",
          "Question marked for review");
        else announce("Review Mark हट गया", "Review mark removed");
      } else if (s.id === "btn-bookmark") {
        if (on) announce("बुकमार्क हो गया", "Bookmarked");
        else announce("बुकमार्क हट गया", "Bookmark removed");
      } else if (s.id === "btn-clear") {
        if (s.answered) announce("जवाब साफ़ हो गया", "Response cleared");
      } else {
        if (on) announce("रात मोड चालू", "Night mode on");
        else announce("रात मोड बंद", "Night mode off");
      }
    }, 60);
  }, true);
  window.addEventListener("online", function () {
    announce("इंटरनेट वापस आ गया", "You are back online");
  });
  /* Samay padav: 30/15 sirf ghoshna, 10/5/1 sandesh bhi. */
  var MARKS = [1800, 900, 600, 300, 60];
  var prevLeft = null, told = {};
  function parseLeft(txt) {
    var p = String(txt || "").trim().split(":").map(Number);
    if (p.some(isNaN) || p.length < 2 || p.length > 3) return null;
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2]
      : p[0] * 60 + p[1];
  }
  setInterval(function () {
    var el = document.getElementById("timer-val");
    if (!el) { prevLeft = null; told = {}; return; }
    var left = parseLeft(el.textContent);
    if (left === null) return;
    if (prevLeft !== null && left > prevLeft + 5) told = {};
    MARKS.forEach(function (m) {
      if (prevLeft !== null && prevLeft > m && left <= m && !told[m]) {
        told[m] = 1;
        var min = m / 60;
        announce("सिर्फ़ " + min + " मिनट बचे हैं",
          "Only " + min + (min === 1 ? " minute" : " minutes") + " left",
          m <= 300, m <= 600);
      }
    });
    prevLeft = left;
  }, 1000);
})();

/* Result Card (13 Dec 2026): result page par ek sundar PNG card
   banta hai — score, sahi/galat/chhoote, Accuracy, samay, test
   ka naam aur tareekh. Download ya seedha share (WhatsApp aadi).
   Naam/email/phone card par KABHI nahi. Hindi mode Devanagari,
   English mode poora English. */
(function () {
  if (window.__erResultCard) return;
  window.__erResultCard = 1;
  function en() { return window.erUiLangPref === "en"; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(num(sec)));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  /* Data: pehle asli attempt record (tb-last-result se mila hua),
     na mile to result page par dikh rahe ank (retry drill). */
  function data() {
    try {
      var last = JSON.parse(sessionStorage.getItem("tb-last-result") || "null");
      var list = JSON.parse(localStorage.getItem("test-book-attempts-v1") || "[]");
      if (last && Array.isArray(list)) {
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r && r.testId === last.testId &&
              r.attemptedAt === last.attemptedAt && r.max > 0) {
            return { name: r.name || "ExamRankers Test", score: num(r.score),
              max: num(r.max), correct: num(r.correct), wrong: num(r.wrong),
              skipped: num(r.skipped), accuracy: num(r.accuracy),
              timeUsed: num(r.timeUsed), at: num(r.attemptedAt) || Date.now(),
              attemptNo: num(r.attemptNo) || 1 };
          }
        }
      }
    } catch (e) {}
    var tiles = document.querySelectorAll(".report-tile .big");
    var bars = document.querySelectorAll(".bar-row .cnt");
    var sub = document.querySelector(".thanks-card .card-sub");
    if (tiles.length < 4 || bars.length < 3) return null;
    var maxEl = document.querySelector(".report-tile .sub2 .num");
    return { name: sub ? sub.textContent.split("·")[0].trim() : "ExamRankers Test",
      score: num(tiles[0].textContent), max: maxEl ? num(maxEl.textContent) : 0,
      correct: num(bars[0].textContent), wrong: num(bars[1].textContent),
      skipped: num(bars[2].textContent),
      accuracy: num(String(tiles[3].textContent).replace("%", "")),
      timeUsed: 0, at: Date.now(), attemptNo: 1 };
  }
  window.erResultCardData = data;
  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text || "").split(/\s+/), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var trial = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(trial).width > maxW && line) {
        lines.push(line); line = words[i];
        if (lines.length === maxLines - 1) {
          var rest = words.slice(i).join(" ");
          while (ctx.measureText(rest + "…").width > maxW && rest.length > 4)
            rest = rest.slice(0, -1);
          lines.push(rest + (rest.length < words.slice(i).join(" ").length ? "…" : ""));
          return lines;
        }
      } else line = trial;
    }
    if (line) lines.push(line);
    return lines.slice(0, maxLines);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function draw(d) {
    var cv = document.createElement("canvas");
    cv.width = 1080; cv.height = 1350;
    var ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return null;
    var g = ctx.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, "#0c1a36"); g.addColorStop(0.62, "#17275c");
    g.addColorStop(1, "#3b2a7a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#f97316"; ctx.fillRect(0, 0, 1080, 14);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText("ExamRankers", 540, 118);
    ctx.fillStyle = "#f5b301";
    ctx.font = "700 34px system-ui, sans-serif";
    ctx.fillText(en() ? "100% Free Right Now" : "अभी 100% फ्री", 540, 172);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 44px system-ui, sans-serif";
    var lines = wrap(ctx, d.name, 920, 3);
    lines.forEach(function (ln, i) { ctx.fillText(ln, 540, 262 + i * 56); });
    var y = 262 + lines.length * 56 + 26;
    ctx.fillStyle = "rgba(255,255,255,.10)";
    roundRect(ctx, 90, y, 900, 300, 36); ctx.fill();
    ctx.strokeStyle = "rgba(245,179,1,.65)"; ctx.lineWidth = 3;
    roundRect(ctx, 90, y, 900, 300, 36); ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 36px system-ui, sans-serif";
    ctx.fillText("Score", 540, y + 72);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 150px system-ui, sans-serif";
    ctx.fillText(String(d.score), 540, y + 222);
    ctx.fillStyle = "#f5b301";
    ctx.font = "700 42px system-ui, sans-serif";
    ctx.fillText("/ " + d.max, 540, y + 278);
    y += 348;
    var tiles = [
      [en() ? "Correct" : "सही", d.correct, "#22c55e"],
      [en() ? "Incorrect" : "गलत", d.wrong, "#f87171"],
      [en() ? "Skipped" : "छूटे", d.skipped, "#94a3b8"],
      ["Accuracy", d.accuracy + "%", "#38bdf8"]
    ];
    tiles.forEach(function (t, i) {
      var x = 90 + (i % 2) * 465, ty = y + Math.floor(i / 2) * 196;
      ctx.fillStyle = "rgba(255,255,255,.10)";
      roundRect(ctx, x, ty, 435, 168, 28); ctx.fill();
      ctx.fillStyle = t[2];
      ctx.font = "800 76px system-ui, sans-serif";
      ctx.fillText(String(t[1]), x + 217, ty + 92);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 36px system-ui, sans-serif";
      ctx.fillText(t[0], x + 217, ty + 142);
    });
    y += 196 * 2 + 34;
    /* sahi / galat / chhoote ki patti */
    var total = Math.max(1, d.correct + d.wrong + d.skipped);
    var parts = [[d.correct, "#22c55e"], [d.wrong, "#f87171"], [d.skipped, "#64748b"]];
    var bx = 90;
    parts.forEach(function (p) {
      var w = 900 * p[0] / total;
      if (w > 0) { ctx.fillStyle = p[1]; ctx.fillRect(bx, y, w, 26); bx += w; }
    });
    y += 78;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 36px system-ui, sans-serif";
    var dateTxt = "";
    try {
      dateTxt = new Date(d.at).toLocaleDateString(en() ? "en-IN" : "hi-IN",
        { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {}
    var meta = dateTxt;
    if (d.timeUsed > 0)
      meta += (meta ? "  ·  " : "") + (en() ? "Time " : "समय ") + fmtClock(d.timeUsed);
    if (meta) ctx.fillText(meta, 540, y);
    ctx.fillStyle = "#f5b301";
    ctx.font = "800 40px system-ui, sans-serif";
    ctx.fillText("examrankers.github.io", 540, 1292);
    return cv;
  }
  window.erDrawResultCard = draw;
  function blobOf(cv) {
    return new Promise(function (resolve) {
      if (!cv || !cv.toBlob) { resolve(null); return; }
      try { cv.toBlob(function (b) { resolve(b || null); }, "image/png"); }
      catch (e) { resolve(null); }
    });
  }
  function save(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "examrankers-result.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
  }
  function tell(hi, enText) {
    if (window.erAnnounce) window.erAnnounce(hi, enText);
  }
  var busy = false;
  function act(share) {
    if (busy) return;
    var d = data();
    if (!d) { tell("Result Card नहीं बन पाया", "Could not make the Result Card"); return; }
    busy = true;
    blobOf(draw(d)).then(function (blob) {
      busy = false;
      if (!blob) { tell("Result Card नहीं बन पाया", "Could not make the Result Card"); return; }
      if (share && navigator.share) {
        var file = null;
        try { file = new File([blob], "examrankers-result.png", { type: "image/png" }); } catch (e) {}
        var payload = { title: "ExamRankers",
          text: (en() ? "My score: " : "मेरा स्कोर: ") + d.score + " / " + d.max +
            " · https://examrankers.github.io/" };
        if (file && navigator.canShare && navigator.canShare({ files: [file] }))
          payload.files = [file];
        navigator.share(payload).then(function () {
          tell("Result Card साझा हो गया", "Result Card shared");
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          save(blob);
          tell("Result Card डाउनलोड हो गया", "Result Card downloaded");
        });
      } else {
        save(blob);
        tell("Result Card डाउनलोड हो गया", "Result Card downloaded");
      }
    });
  }
  function labels() {
    var dl = document.getElementById("btn-result-card");
    var sh = document.getElementById("btn-result-share");
    if (dl) dl.textContent = en() ? "📥 Download Result Card" : "📥 Result Card डाउनलोड";
    if (sh) sh.textContent = en() ? "📤 Share" : "📤 साझा करें";
  }
  function inject() {
    var printBtn = document.getElementById("btn-print-result");
    if (!printBtn || !printBtn.parentNode) return;
    if (document.getElementById("btn-result-card")) { labels(); return; }
    var dl = document.createElement("button");
    dl.className = "outline-cyan-btn"; dl.id = "btn-result-card"; dl.type = "button";
    dl.addEventListener("click", function () { act(false); });
    var sh = document.createElement("button");
    sh.className = "outline-cyan-btn"; sh.id = "btn-result-share"; sh.type = "button";
    sh.addEventListener("click", function () { act(true); });
    printBtn.parentNode.insertBefore(dl, printBtn.nextSibling);
    printBtn.parentNode.insertBefore(sh, dl.nextSibling);
    labels();
  }
  var queued = false;
  function queue() {
    if (queued) return; queued = true;
    setTimeout(function () { queued = false; inject(); }, 60);
  }
  function start() {
    inject();
    if (window.MutationObserver && document.body)
      new MutationObserver(queue).observe(document.body,
        { childList: true, subtree: true });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* Homepage card lazy (13 Dec 2026): aaj ka sawaal + pariksha
   ulti ginti sirf homepage par hain, isliye unka poora code
   assets/home-cards.js mein hai aur sirf homepage par load
   hota hai — baaki har page ka pehla load halka rehta hai.
   Dono card MutationObserver se judte hain, isliye der se
   load hone par bhi sahi jagah, sahi kram mein aate hain. */
(function () {
  if (window.__erHomeCards) return;
  window.__erHomeCards = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var s = document.createElement("script");
  s.src = "assets/home-cards.js";
  document.head.appendChild(s);
})();
