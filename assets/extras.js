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

/* Aaj ka Sawaal / Question of the Day (13 Dec 2026): homepage par
   hero ke neeche roz ek naya sawaal (IST tareekh se chuna hua,
   sabke liye ek hi). Jawaab tap karte hi sahi/galat rang, chhota
   hal, lagatar dinon ki ginati (streak) aur share. Jawaab usi
   din ke liye save rehta hai — page dobara kholne par wahi
   sthiti dikhti hai. Hindi mode Devanagari, English mode poora
   English. Koi personal jaankari nahi. */
(function () {
  if (window.__erQotd) return;
  window.__erQotd = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  /* [vishayHi, vishayEn, sawaalHi, sawaalEn, vikalpHi, vikalpEn,
      sahiIndex, halHi, halEn] */
  var POOL = [
    ["राजव्यवस्था","Polity","भारत का संविधान कब लागू हुआ?","When did the Constitution of India come into force?",["15 अगस्त 1947","26 जनवरी 1950","26 नवंबर 1949","2 अक्टूबर 1950"],["15 August 1947","26 January 1950","26 November 1949","2 October 1950"],1,"संविधान 26 नवंबर 1949 को अपनाया गया और 26 जनवरी 1950 से लागू हुआ।","Adopted on 26 November 1949, it came into force on 26 January 1950."],
    ["गणित","Maths","200 का 15% कितना होगा?","What is 15% of 200?",["20","25","30","35"],["20","25","30","35"],2,"200 × 15/100 = 30।","200 × 15/100 = 30."],
    ["विज्ञान","Science","पानी का रासायनिक सूत्र क्या है?","What is the chemical formula of water?",["CO₂","H₂O","O₂","NaCl"],["CO₂","H₂O","O₂","NaCl"],1,"पानी में हाइड्रोजन के 2 और ऑक्सीजन का 1 परमाणु होता है।","Water has 2 hydrogen atoms and 1 oxygen atom."],
    ["भूगोल","Geography","भारत के अंदर बहने वाली सबसे लंबी नदी कौन-सी है?","Which is the longest river flowing within India?",["यमुना","गोदावरी","गंगा","ब्रह्मपुत्र"],["Yamuna","Godavari","Ganga","Brahmaputra"],2,"गंगा भारत में लगभग 2,525 किमी बहती है।","The Ganga flows about 2,525 km within India."],
    ["गणित","Maths","12 और 18 का लघुत्तम समापवर्त्य (LCM) क्या है?","What is the LCM of 12 and 18?",["24","36","48","72"],["24","36","48","72"],1,"12 = 2²×3, 18 = 2×3², इसलिए LCM = 2²×3² = 36।","12 = 2²×3 and 18 = 2×3², so LCM = 36."],
    ["इतिहास","History","प्रथम विश्व युद्ध किस वर्ष शुरू हुआ?","In which year did the First World War begin?",["1914","1918","1939","1945"],["1914","1918","1939","1945"],0,"प्रथम विश्व युद्ध 1914 में शुरू होकर 1918 तक चला।","It began in 1914 and lasted until 1918."],
    ["कंप्यूटर","Computer","CPU का पूरा नाम क्या है?","What does CPU stand for?",["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing Unit"],["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing Unit"],0,"CPU कंप्यूटर का मुख्य प्रसंस्करण भाग है।","The CPU is the main processing part of a computer."],
    ["गणित","Maths","किसी त्रिभुज के तीनों कोणों का योग कितना होता है?","What is the sum of the three angles of a triangle?",["90°","180°","270°","360°"],["90°","180°","270°","360°"],1,"हर त्रिभुज के कोणों का योग 180° होता है।","The angles of every triangle add up to 180°."],
    ["राजव्यवस्था","Polity","भारत के प्रथम राष्ट्रपति कौन थे?","Who was the first President of India?",["डॉ. सर्वपल्ली राधाकृष्णन","पं. जवाहरलाल नेहरू","डॉ. राजेंद्र प्रसाद","सरदार वल्लभभाई पटेल"],["Dr. Sarvepalli Radhakrishnan","Pt. Jawaharlal Nehru","Dr. Rajendra Prasad","Sardar Vallabhbhai Patel"],2,"डॉ. राजेंद्र प्रसाद 1950 से 1962 तक राष्ट्रपति रहे।","Dr. Rajendra Prasad served from 1950 to 1962."],
    ["गणित","Maths","एक गाड़ी 2 घंटे में 60 किमी चलती है। उसकी गति क्या है?","A vehicle covers 60 km in 2 hours. What is its speed?",["20 किमी/घंटा","30 किमी/घंटा","40 किमी/घंटा","120 किमी/घंटा"],["20 km/h","30 km/h","40 km/h","120 km/h"],1,"गति = दूरी ÷ समय = 60 ÷ 2 = 30 किमी/घंटा।","Speed = distance ÷ time = 60 ÷ 2 = 30 km/h."],
    ["विज्ञान","Science","सूर्य के सबसे निकट का ग्रह कौन-सा है?","Which planet is closest to the Sun?",["शुक्र","पृथ्वी","मंगल","बुध"],["Venus","Earth","Mars","Mercury"],3,"बुध सूर्य के सबसे निकट और सबसे छोटा ग्रह है।","Mercury is the closest and smallest planet."],
    ["रीज़निंग","Reasoning","श्रृंखला पूरी करें: 7, 14, 21, 28, ?","Complete the series: 7, 14, 21, 28, ?",["32","35","42","49"],["32","35","42","49"],1,"हर बार 7 जुड़ रहा है, इसलिए अगला 35 है।","Each term adds 7, so the next is 35."],
    ["राजव्यवस्था","Polity","लोकसभा का सामान्य कार्यकाल कितना होता है?","What is the normal term of the Lok Sabha?",["4 वर्ष","5 वर्ष","6 वर्ष","7 वर्ष"],["4 years","5 years","6 years","7 years"],1,"लोकसभा का कार्यकाल 5 वर्ष का होता है।","The Lok Sabha has a term of 5 years."],
    ["विज्ञान","Science","विटामिन D का मुख्य प्राकृतिक स्रोत क्या है?","What is the main natural source of Vitamin D?",["बारिश का पानी","सूर्य का प्रकाश","मिट्टी","हवा"],["Rain water","Sunlight","Soil","Air"],1,"त्वचा सूर्य के प्रकाश से विटामिन D बनाती है।","Skin makes Vitamin D from sunlight."],
    ["गणित","Maths","2⁵ का मान क्या है?","What is the value of 2⁵?",["10","16","32","64"],["10","16","32","64"],2,"2×2×2×2×2 = 32।","2×2×2×2×2 = 32."],
    ["सामान्य ज्ञान","General Knowledge","पृथ्वी दिवस कब मनाया जाता है?","When is Earth Day observed?",["22 अप्रैल","5 जून","16 सितंबर","1 दिसंबर"],["22 April","5 June","16 September","1 December"],0,"पृथ्वी दिवस हर वर्ष 22 अप्रैल को मनाया जाता है।","Earth Day is observed every year on 22 April."],
    ["सामान्य ज्ञान","General Knowledge","भारतीय रेलवे बोर्ड का मुख्यालय कहाँ है?","Where is the headquarters of the Railway Board?",["मुंबई","कोलकाता","नई दिल्ली","चेन्नई"],["Mumbai","Kolkata","New Delhi","Chennai"],2,"रेलवे बोर्ड का मुख्यालय नई दिल्ली में है।","The Railway Board is headquartered in New Delhi."],
    ["गणित","Maths","भुजा 9 सेमी वाले वर्ग का क्षेत्रफल कितना होगा?","What is the area of a square with side 9 cm?",["36 वर्ग सेमी","72 वर्ग सेमी","81 वर्ग सेमी","99 वर्ग सेमी"],["36 cm²","72 cm²","81 cm²","99 cm²"],2,"क्षेत्रफल = भुजा × भुजा = 9 × 9 = 81 वर्ग सेमी।","Area = side × side = 9 × 9 = 81 cm²."],
    ["इतिहास","History","महात्मा गांधी का जन्म किस वर्ष हुआ था?","In which year was Mahatma Gandhi born?",["1869","1885","1905","1920"],["1869","1885","1905","1920"],0,"गांधी जी का जन्म 2 अक्टूबर 1869 को पोरबंदर में हुआ था।","He was born on 2 October 1869 in Porbandar."],
    ["विज्ञान","Science","ऑक्सीजन का परमाणु क्रमांक क्या है?","What is the atomic number of oxygen?",["6","7","8","16"],["6","7","8","16"],2,"ऑक्सीजन के नाभिक में 8 प्रोटॉन होते हैं।","Oxygen has 8 protons in its nucleus."],
    ["गणित","Maths","3/4 को प्रतिशत में बदलने पर क्या मिलेगा?","What is 3/4 expressed as a percentage?",["25%","50%","75%","34%"],["25%","50%","75%","34%"],2,"3/4 × 100 = 75%।","3/4 × 100 = 75%."],
    ["भूगोल","Geography","अरुणाचल प्रदेश की राजधानी कौन-सी है?","What is the capital of Arunachal Pradesh?",["दिसपुर","ईटानगर","कोहिमा","शिलांग"],["Dispur","Itanagar","Kohima","Shillong"],1,"ईटानगर अरुणाचल प्रदेश की राजधानी है।","Itanagar is the capital of Arunachal Pradesh."],
    ["गणित","Maths","29 के बाद अगली अभाज्य संख्या कौन-सी है?","What is the next prime number after 29?",["30","31","33","37"],["30","31","33","37"],1,"31 केवल 1 और स्वयं से विभाजित होती है।","31 is divisible only by 1 and itself."],
    ["विज्ञान","Science","DNA का पूरा नाम क्या है?","What does DNA stand for?",["Deoxyribonucleic Acid","Diribonucleic Acid","Deoxyribose Nitrogen Acid","Dual Nucleic Acid"],["Deoxyribonucleic Acid","Diribonucleic Acid","Deoxyribose Nitrogen Acid","Dual Nucleic Acid"],0,"DNA आनुवंशिक जानकारी रखता है।","DNA carries genetic information."],
    ["विज्ञान","Science","समुद्र तल पर पानी किस तापमान पर उबलता है?","At what temperature does water boil at sea level?",["90°C","100°C","110°C","120°C"],["90°C","100°C","110°C","120°C"],1,"समुद्र तल पर पानी 100°C पर उबलता है।","Water boils at 100°C at sea level."],
    ["गणित","Maths","45 का 20% कितना होगा?","What is 20% of 45?",["5","9","15","20"],["5","9","15","20"],1,"45 × 20/100 = 9।","45 × 20/100 = 9."],
    ["इतिहास","History","प्लासी का युद्ध किस वर्ष हुआ था?","In which year was the Battle of Plassey fought?",["1757","1764","1772","1857"],["1757","1764","1772","1857"],0,"प्लासी का युद्ध 1757 में हुआ था।","The Battle of Plassey was fought in 1757."],
    ["भूगोल","Geography","विश्व का सबसे बड़ा महासागर कौन-सा है?","Which is the largest ocean in the world?",["अटलांटिक","हिंद","प्रशांत","आर्कटिक"],["Atlantic","Indian","Pacific","Arctic"],2,"प्रशांत महासागर सबसे बड़ा और सबसे गहरा है।","The Pacific is the largest and deepest ocean."],
    ["गणित","Maths","समकोण कितने डिग्री का होता है?","How many degrees is a right angle?",["45°","90°","180°","360°"],["45°","90°","180°","360°"],1,"समकोण ठीक 90° का होता है।","A right angle is exactly 90°."],
    ["सामान्य ज्ञान","General Knowledge","भारत का राष्ट्रीय पशु कौन-सा है?","Which is the national animal of India?",["एशियाई हाथी","बंगाल टाइगर","भारतीय गैंडा","मोर"],["Asian elephant","Bengal tiger","Indian rhinoceros","Peacock"],1,"बंगाल टाइगर भारत का राष्ट्रीय पशु है।","The Bengal tiger is India's national animal."],
    ["गणित","Maths","5 किलोमीटर में कितने मीटर होते हैं?","How many metres are there in 5 kilometres?",["500","5,000","50,000","50"],["500","5,000","50,000","50"],1,"1 किमी = 1,000 मीटर, इसलिए 5 किमी = 5,000 मीटर।","1 km = 1,000 m, so 5 km = 5,000 m."],
    ["राजव्यवस्था","Polity","संविधान की प्रारूप समिति के अध्यक्ष कौन थे?","Who chaired the Drafting Committee of the Constitution?",["डॉ. राजेंद्र प्रसाद","सरदार पटेल","डॉ. बी. आर. अंबेडकर","पं. नेहरू"],["Dr. Rajendra Prasad","Sardar Patel","Dr. B. R. Ambedkar","Pt. Nehru"],2,"प्रारूप समिति के अध्यक्ष डॉ. बी. आर. अंबेडकर थे।","Dr. B. R. Ambedkar chaired the Drafting Committee."],
    ["विज्ञान","Science","पौधों में प्रकाश संश्लेषण का हरा वर्णक कौन-सा है?","Which green pigment helps plants in photosynthesis?",["कैरोटीन","क्लोरोफिल","मेलानिन","हीमोग्लोबिन"],["Carotene","Chlorophyll","Melanin","Haemoglobin"],1,"क्लोरोफिल सूर्य का प्रकाश सोखता है।","Chlorophyll absorbs sunlight."],
    ["रीज़निंग","Reasoning","श्रृंखला पूरी करें: 2, 6, 12, 20, 30, ?","Complete the series: 2, 6, 12, 20, 30, ?",["36","40","42","44"],["36","40","42","44"],2,"अंतर 4, 6, 8, 10 बढ़ रहा है; अगला अंतर 12, इसलिए 42।","Differences grow 4, 6, 8, 10; next is 12, giving 42."],
    ["अर्थव्यवस्था","Economy","भारतीय रिज़र्व बैंक (RBI) की स्थापना किस वर्ष हुई?","In which year was the Reserve Bank of India established?",["1935","1947","1950","1969"],["1935","1947","1950","1969"],0,"RBI की स्थापना 1 अप्रैल 1935 को हुई थी।","The RBI was established on 1 April 1935."],
    ["गणित","Maths","10, 20 और 30 का औसत क्या है?","What is the average of 10, 20 and 30?",["15","20","25","60"],["15","20","25","60"],1,"(10+20+30) ÷ 3 = 20।","(10+20+30) ÷ 3 = 20."],
    ["गणित","Maths","7² का मान क्या है?","What is the value of 7²?",["14","42","49","56"],["14","42","49","56"],2,"7 × 7 = 49।","7 × 7 = 49."],
    ["विज्ञान","Science","बल की SI इकाई कौन-सी है?","What is the SI unit of force?",["जूल","न्यूटन","वाट","पास्कल"],["Joule","Newton","Watt","Pascal"],1,"बल की SI इकाई न्यूटन है।","The SI unit of force is the newton."],
    ["भूगोल","Geography","क्षेत्रफल की दृष्टि से भारत का सबसे बड़ा राज्य कौन-सा है?","Which is the largest state of India by area?",["मध्य प्रदेश","महाराष्ट्र","राजस्थान","उत्तर प्रदेश"],["Madhya Pradesh","Maharashtra","Rajasthan","Uttar Pradesh"],2,"राजस्थान भारत का सबसे बड़ा राज्य है।","Rajasthan is India's largest state by area."],
    ["इतिहास","History","'भारत छोड़ो' आंदोलन किस वर्ष शुरू हुआ?","In which year did the Quit India Movement begin?",["1920","1930","1942","1947"],["1920","1930","1942","1947"],2,"भारत छोड़ो आंदोलन अगस्त 1942 में शुरू हुआ।","It began in August 1942."],
    ["राजव्यवस्था","Polity","राज्यसभा की अधिकतम सदस्य संख्या कितनी है?","What is the maximum strength of the Rajya Sabha?",["245","250","260","300"],["245","250","260","300"],1,"राज्यसभा में अधिकतम 250 सदस्य हो सकते हैं।","The Rajya Sabha can have at most 250 members."],
    ["कंप्यूटर","Computer","1 KB में कितने बाइट होते हैं?","How many bytes are there in 1 KB?",["100","512","1,000","1,024"],["100","512","1,000","1,024"],3,"1 KB = 1,024 बाइट।","1 KB = 1,024 bytes."],
    ["रीज़निंग","Reasoning","कौन-सी संख्या बाकियों से अलग है: 2, 3, 5, 9?","Which number is the odd one out: 2, 3, 5, 9?",["2","3","5","9"],["2","3","5","9"],3,"2, 3 और 5 अभाज्य हैं, 9 अभाज्य नहीं है।","2, 3 and 5 are prime; 9 is not."],
    ["अर्थव्यवस्था","Economy","भारत में GST कब लागू हुआ?","When was GST launched in India?",["1 अप्रैल 2016","1 जुलाई 2017","15 अगस्त 2017","1 जनवरी 2018"],["1 April 2016","1 July 2017","15 August 2017","1 January 2018"],1,"GST 1 जुलाई 2017 से लागू हुआ।","GST came into force on 1 July 2017."],
    ["गणित","Maths","√144 का मान क्या है?","What is the value of √144?",["11","12","14","16"],["11","12","14","16"],1,"12 × 12 = 144, इसलिए √144 = 12।","12 × 12 = 144, so √144 = 12."],
    ["विज्ञान","Science","मानव शरीर की सबसे बड़ी ग्रंथि कौन-सी है?","Which is the largest gland in the human body?",["अग्न्याशय","थायरॉइड","यकृत","पिट्यूटरी"],["Pancreas","Thyroid","Liver","Pituitary"],2,"यकृत (लिवर) शरीर की सबसे बड़ी ग्रंथि है।","The liver is the largest gland."],
    ["भूगोल","Geography","भारत की सबसे लंबी तटरेखा किस राज्य की है?","Which state has the longest coastline in India?",["तमिलनाडु","गुजरात","आंध्र प्रदेश","केरल"],["Tamil Nadu","Gujarat","Andhra Pradesh","Kerala"],1,"गुजरात की तटरेखा भारत में सबसे लंबी है।","Gujarat has India's longest coastline."],
    ["इतिहास","History","मोहनजोदड़ो किस नदी के किनारे स्थित था?","On the bank of which river was Mohenjo-daro situated?",["गंगा","यमुना","सिंधु","नर्मदा"],["Ganga","Yamuna","Indus","Narmada"],2,"मोहनजोदड़ो सिंधु नदी के किनारे था।","Mohenjo-daro stood on the Indus."],
    ["राजव्यवस्था","Polity","लोकसभा के प्रथम अध्यक्ष कौन थे?","Who was the first Speaker of the Lok Sabha?",["जी. वी. मावलंकर","एम. ए. अय्यंगार","हुकम सिंह","न. संजीव रेड्डी"],["G. V. Mavalankar","M. A. Ayyangar","Hukam Singh","N. Sanjiva Reddy"],0,"जी. वी. मावलंकर प्रथम लोकसभा अध्यक्ष थे।","G. V. Mavalankar was the first Speaker."],
    ["कंप्यूटर","Computer","World Wide Web (WWW) का आविष्कार किसने किया?","Who invented the World Wide Web (WWW)?",["बिल गेट्स","टिम बर्नर्स-ली","स्टीव जॉब्स","एलन ट्यूरिंग"],["Bill Gates","Tim Berners-Lee","Steve Jobs","Alan Turing"],1,"टिम बर्नर्स-ली ने 1989 में WWW बनाया।","Tim Berners-Lee created the WWW in 1989."],
    ["गणित","Maths","4 : 6 का सरलतम रूप क्या है?","What is the simplest form of 4 : 6?",["1 : 2","2 : 3","3 : 2","4 : 3"],["1 : 2","2 : 3","3 : 2","4 : 3"],1,"दोनों को 2 से भाग देने पर 2 : 3 मिलता है।","Dividing both by 2 gives 2 : 3."],
    ["विज्ञान","Science","तटस्थ विलयन का pH मान कितना होता है?","What is the pH value of a neutral solution?",["0","1","7","14"],["0","1","7","14"],2,"तटस्थ विलयन का pH 7 होता है।","A neutral solution has pH 7."],
    ["सामान्य ज्ञान","General Knowledge","ओलंपिक ध्वज में कितने छल्ले होते हैं?","How many rings are there in the Olympic flag?",["4","5","6","7"],["4","5","6","7"],1,"ओलंपिक ध्वज में पाँच छल्ले होते हैं।","The Olympic flag has five rings."],
    ["भूगोल","Geography","सहारा मरुस्थल किस महाद्वीप में है?","On which continent is the Sahara Desert?",["एशिया","ऑस्ट्रेलिया","अफ्रीका","दक्षिण अमेरिका"],["Asia","Australia","Africa","South America"],2,"सहारा उत्तरी अफ्रीका में स्थित है।","The Sahara lies in northern Africa."],
    ["इतिहास","History","पानीपत का प्रथम युद्ध किस वर्ष हुआ?","In which year was the First Battle of Panipat fought?",["1526","1556","1761","1857"],["1526","1556","1761","1857"],0,"प्रथम पानीपत युद्ध 1526 में हुआ था।","It was fought in 1526."],
    ["अर्थव्यवस्था","Economy","भारत में खुदरा मुद्रास्फीति किस सूचकांक से मापी जाती है?","Retail inflation in India is measured by which index?",["WPI","CPI","IIP","GDP"],["WPI","CPI","IIP","GDP"],1,"खुदरा मुद्रास्फीति उपभोक्ता मूल्य सूचकांक (CPI) से मापी जाती है।","Retail inflation is measured by the Consumer Price Index (CPI)."],
    ["रीज़निंग","Reasoning","यदि CAT = 24 हो, तो DOG = ? (अक्षरों की स्थिति का योग)","If CAT = 24, then DOG = ? (sum of letter positions)",["24","25","26","27"],["24","25","26","27"],2,"D(4) + O(15) + G(7) = 26।","D(4) + O(15) + G(7) = 26."],
    ["गणित","Maths","₹1,000 पर 10% वार्षिक दर से 2 वर्ष का साधारण ब्याज कितना होगा?","What is the simple interest on ₹1,000 at 10% per year for 2 years?",["₹100","₹150","₹200","₹210"],["₹100","₹150","₹200","₹210"],2,"ब्याज = 1000 × 10 × 2 ÷ 100 = ₹200।","Interest = 1000 × 10 × 2 ÷ 100 = ₹200."],
    ["विज्ञान","Science","निर्वात में प्रकाश की गति लगभग कितनी है?","What is the approximate speed of light in vacuum?",["3 × 10⁶ मी/से","3 × 10⁸ मी/से","3 × 10¹⁰ मी/से","3 × 10⁵ मी/से"],["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3 × 10⁵ m/s"],1,"प्रकाश की गति लगभग 3 × 10⁸ मीटर/सेकंड है।","Light travels at about 3 × 10⁸ m/s."],
    ["राजव्यवस्था","Polity","पंचायती राज को संवैधानिक दर्जा किस संशोधन से मिला?","Which amendment gave constitutional status to Panchayati Raj?",["52वाँ","61वाँ","73वाँ","86वाँ"],["52nd","61st","73rd","86th"],2,"73वें संशोधन (1992) से पंचायती राज को संवैधानिक दर्जा मिला।","The 73rd Amendment (1992) gave it constitutional status."]
  ];
  function en() { return window.erUiLangPref === "en"; }
  function todayStr() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata",
        year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) +
        "-" + ("0" + d.getDate()).slice(-2);
    }
  }
  function shiftDay(s, delta) {
    var p = s.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + delta));
    return d.toISOString().slice(0, 10);
  }
  function pick(s) {
    var p = s.split("-");
    var days = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
    /* 14 Dec 2026 se pehle ke din purane 36-sawaal chakr se hi
       banein, taaki aaj aur pichhle sawaal na badlein; uske baad
       poore 60 sawaal chalein. */
    var n = s < "2026-12-14" ? 36 : POOL.length;
    return POOL[((days * 7 + 3) % n + n) % n];
  }
  function load() {
    try { return JSON.parse(localStorage.getItem("erQotd") || "null") || {}; }
    catch (e) { return {}; }
  }
  function save(st) {
    try { localStorage.setItem("erQotd", JSON.stringify(st)); } catch (e) {}
  }
  __erExtrasStyle("er-qotd-css",
    ".er-qotd{margin:16px 0;padding:18px;border-radius:18px;color:#fff;" +
    "background:linear-gradient(135deg,#0c1a36,#2b2a72 60%,#4c1d95);" +
    "box-shadow:0 10px 28px rgba(12,26,54,.28)}" +
    ".er-qotd-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;" +
    "justify-content:space-between}" +
    ".er-qotd-title{font:800 18px/1.3 system-ui,sans-serif}" +
    ".er-qotd-chip{background:#f59e0b;color:#1c1207;border-radius:999px;" +
    "padding:3px 12px;font:700 13px/1.6 system-ui,sans-serif}" +
    ".er-qotd-streak{background:rgba(255,255,255,.16);border-radius:999px;" +
    "padding:3px 12px;font:700 13px/1.6 system-ui,sans-serif}" +
    ".er-qotd-q{margin:12px 0 14px;font:700 19px/1.55 system-ui,sans-serif}" +
    ".er-qotd-opts{display:grid;grid-template-columns:1fr;gap:10px}" +
    "@media(min-width:560px){.er-qotd-opts{grid-template-columns:1fr 1fr}}" +
    ".er-qotd-opt{min-height:52px;text-align:left;border:2px solid " +
    "rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;" +
    "border-radius:14px;padding:12px 14px;cursor:pointer;" +
    "font:600 16px/1.45 system-ui,sans-serif}" +
    ".er-qotd-opt:hover:not(:disabled){border-color:#f59e0b}" +
    ".er-qotd-opt:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-opt:disabled{cursor:default;opacity:.92}" +
    ".er-qotd-opt.is-right{background:#15803d;border-color:#4ade80}" +
    ".er-qotd-opt.is-wrong{background:#b91c1c;border-color:#f87171}" +
    ".er-qotd-note{margin-top:14px;background:rgba(255,255,255,.12);" +
    "border-left:4px solid #f59e0b;border-radius:10px;padding:12px 14px;" +
    "font:600 15px/1.6 system-ui,sans-serif}" +
    ".er-qotd-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;" +
    "justify-content:space-between;margin-top:14px;" +
    "font:600 14px/1.5 system-ui,sans-serif}" +
    ".er-qotd-share{background:#f59e0b;color:#1c1207;border:0;" +
    "border-radius:999px;padding:10px 18px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-share:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-arch-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-arch-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-arch{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-arch-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;" +
    "justify-content:space-between;font:800 16px/1.4 system-ui,sans-serif;margin-bottom:12px}" +
    ".er-qotd-arch-reset{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:9px 16px;cursor:pointer;font:800 14px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-arch-item{background:rgba(255,255,255,.08);border:1px solid " +
    "rgba(255,255,255,.18);border-radius:14px;padding:14px;margin-bottom:12px}" +
    ".er-qotd-arch-meta{font:700 13px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-arch-q{margin:6px 0 10px;font:700 16px/1.55 system-ui,sans-serif}" +
    ".er-qotd-arch-opts{display:grid;grid-template-columns:1fr;gap:8px}" +
    "@media(min-width:560px){.er-qotd-arch-opts{grid-template-columns:1fr 1fr}}" +
    ".er-qotd-aopt{min-height:48px;text-align:left;border:2px solid " +
    "rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff;" +
    "border-radius:12px;padding:10px 12px;cursor:pointer;" +
    "font:600 15px/1.45 system-ui,sans-serif}" +
    ".er-qotd-aopt:hover:not(:disabled){border-color:#f59e0b}" +
    ".er-qotd-aopt:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-aopt:disabled{cursor:default;opacity:.92}" +
    ".er-qotd-aopt.is-right{background:#15803d;border-color:#4ade80}" +
    ".er-qotd-aopt.is-wrong{background:#b91c1c;border-color:#f87171}" +
    ".er-qotd-arch-note{margin-top:10px;background:rgba(255,255,255,.12);" +
    "border-left:4px solid #f59e0b;border-radius:10px;padding:10px 12px;" +
    "font:600 14px/1.6 system-ui,sans-serif}" +
    ".er-qotd-drill-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-drill-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-drill{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-drill-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:12px}" +
    ".er-qotd-subs{display:flex;flex-wrap:wrap;gap:8px}" +
    ".er-qotd-sub{background:rgba(255,255,255,.1);color:#fff;border:2px solid " +
    "rgba(255,255,255,.35);border-radius:999px;padding:9px 14px;cursor:pointer;" +
    "font:700 14px/1.2 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-sub:hover{border-color:#f59e0b}" +
    ".er-qotd-sub:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-sub small{color:#fbbf24;font-weight:800}" +
    ".er-qotd-prog{height:10px;border-radius:999px;background:rgba(255,255,255,.18);" +
    "overflow:hidden;margin:4px 0 12px}" +
    ".er-qotd-prog i{display:block;height:100%;background:#f59e0b;border-radius:999px}" +
    ".er-qotd-drill-meta{font:700 13px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-drill-q{margin:6px 0 12px;font:700 17px/1.55 system-ui,sans-serif}" +
    ".er-qotd-drill-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}" +
    ".er-qotd-next{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:10px 20px;cursor:pointer;font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-next:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-score{font:800 20px/1.5 system-ui,sans-serif;margin:6px 0}" +
    ".er-qotd-week-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-week-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-week{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-week-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:8px}" +
    ".er-qotd-week-info{font:600 14px/1.6 system-ui,sans-serif;opacity:.92;margin:0 0 12px}" +
    ".er-qotd-pal{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}" +
    ".er-qotd-pal button{width:44px;height:44px;border-radius:12px;cursor:pointer;" +
    "background:rgba(255,255,255,.1);color:#fff;border:2px solid rgba(255,255,255,.35);" +
    "font:800 15px/1 system-ui,sans-serif}" +
    ".er-qotd-pal button.is-done{background:#f59e0b;color:#1c1207;border-color:#f59e0b}" +
    ".er-qotd-pal button.is-cur{outline:3px solid #fff;outline-offset:2px}" +
    ".er-qotd-pal button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-aopt.is-picked{background:#f59e0b;color:#1c1207;border-color:#fbbf24}" +
    ".er-qotd-week-warn{margin-top:10px;font:700 14px/1.5 system-ui,sans-serif;color:#fbbf24}" +
    ".er-qotd-mist-btn{background:transparent;color:#fff;border:2px solid " +
    "rgba(255,255,255,.45);border-radius:999px;padding:9px 16px;cursor:pointer;" +
    "font:800 15px/1 system-ui,sans-serif;min-height:44px}" +
    ".er-qotd-mist-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-qotd-mist{margin-top:16px;border-top:1px solid rgba(255,255,255,.25);padding-top:14px}" +
    ".er-qotd-mist-head{font:800 16px/1.4 system-ui,sans-serif;margin-bottom:8px}" +
    ".er-qotd-mist-info{font:600 14px/1.6 system-ui,sans-serif;opacity:.92;margin:0 0 12px}" +
    ".er-qotd-mist-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}" +
    ".er-qotd-mist-chip{background:rgba(255,255,255,.1);color:#fff;border:2px solid " +
    "rgba(255,255,255,.35);border-radius:999px;padding:7px 12px;" +
    "font:700 14px/1.2 system-ui,sans-serif}" +
    ".er-qotd-mist-chip small{color:#fbbf24;font-weight:800}");

  /* Pichhle 14 din ka sangrah (13 Dec 2026): roz ke sawaal
     tareekh se bante hain, isliye pichhle dinon ke sawaal bina
     server ke wahi ke wahi dikhte hain. Abhyaas ka jawaab alag
     save hota hai — aaj ki streak par koi asar nahi. */
  var archiveOpen = false;

  /* Vishay Abhyaas / Subject Practice (13 Dec 2026): aaj-ke-sawaal
     ke 60-sawaal sangrah se vishay chun kar 5-sawaal ka chhota
     abhyaas — ek-ek sawaal, turant hal, aakhir mein score. Har
     chakr mein agle sawaal aate hain, isliye dohraav kam hota hai.
     Jawaab alag save hota hai — streak/archive par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var drillOpen = false;

  /* Saptahik Quiz / Weekly Quiz (13 Dec 2026): pichhle 7 din ke
     aaj-ke-sawaal ek saath, pariksha wale dhang se — jawab badla
     ja sakta hai, sahi-galat sirf jama (submit) karne ke baad
     dikhta hai, phir poori samiksha hal ke saath. Jawaab alag
     save hota hai — streak/archive/drill par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var weekOpen = false;
  var weekConfirm = false;
  function weekLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdWeek") || "null") || {}; }
    catch (e) { return {}; }
  }
  function weekSave(s) {
    try { localStorage.setItem("erQotdWeek", JSON.stringify(s)); } catch (e) {}
  }
  function weekItems(day) {
    var out = [];
    for (var k = 7; k >= 1; k--) {
      var d = shiftDay(day, -k);
      out.push([d, pick(d)]);
    }
    return out;
  }
  function renderWeek(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-week";
    var items = weekItems(day), total = items.length;
    var st = weekLoad();
    if (st.end !== day) st = { end: day, best: (st.best && st.best.end === day) ? st.best : null };
    var head = document.createElement("div");
    head.className = "er-qotd-week-head";
    head.textContent = lang === "en" ?
      "🏆 Weekly quiz — past 7 days" : "🏆 साप्ताहिक क्विज़ — पिछले 7 दिन";
    panel.appendChild(head);
    function footBtn(text, cls, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = text;
      b.addEventListener("click", fn);
      return b;
    }
    if (!Array.isArray(st.answers)) {
      var info = document.createElement("p");
      info.className = "er-qotd-week-info";
      info.textContent = (lang === "en" ?
        total + " questions (" + fmtDay(items[0][0], lang) + " – " +
          fmtDay(items[total - 1][0], lang) + "). Exam style: you can " +
          "change answers, and the result with explanations comes " +
          "after you submit." :
        total + " सवाल (" + fmtDay(items[0][0], lang) + " – " +
          fmtDay(items[total - 1][0], lang) + ")। परीक्षा वाला ढंग: " +
          "जवाब बदला जा सकता है, परिणाम और हल जमा करने के बाद दिखेंगे।") +
        (st.best ? (lang === "en" ?
          " Best so far: " + st.best.score + "/" + total + "." :
          " अब तक का सबसे अच्छा: " + total + " में से " + st.best.score + "।") : "");
      panel.appendChild(info);
      var foot0 = document.createElement("div");
      foot0.className = "er-qotd-drill-foot";
      foot0.appendChild(footBtn(lang === "en" ? "▶ Start weekly quiz" :
        "▶ साप्ताहिक क्विज़ शुरू करें", "er-qotd-next", function () {
        weekConfirm = false;
        weekSave({ end: day, answers: [null, null, null, null, null, null, null],
          idx: 0, submitted: false, best: st.best || null });
        render(card);
      }));
      panel.appendChild(foot0);
      card.appendChild(panel);
      return;
    }
    var right = 0, wrong = 0, blank = 0;
    items.forEach(function (pair, k) {
      var a = st.answers[k];
      if (typeof a !== "number") blank++;
      else if (a === pair[1][6]) right++;
      else wrong++;
    });
    if (st.submitted) {
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)";
      panel.appendChild(score);
      var sum = document.createElement("p");
      sum.className = "er-qotd-week-info";
      sum.textContent = lang === "en" ?
        "Correct " + right + " · Wrong " + wrong + " · Left " + blank +
          (st.best ? " · Best " + st.best.score + "/" + total : "") :
        "सही " + right + " · गलत " + wrong + " · छोड़े " + blank +
          (st.best ? " · सबसे अच्छा " + total + " में से " + st.best.score : "");
      panel.appendChild(sum);
      items.forEach(function (pair, k) {
        var d = pair[0], q = pair[1], choice = st.answers[k];
        var box = document.createElement("div");
        box.className = "er-qotd-arch-item";
        box.setAttribute("data-day", d);
        var meta = document.createElement("div");
        meta.className = "er-qotd-arch-meta";
        meta.textContent = (k + 1) + ". " + fmtDay(d, lang) + " · " +
          (lang === "en" ? q[1] : q[0]);
        box.appendChild(meta);
        var qp = document.createElement("p");
        qp.className = "er-qotd-arch-q";
        qp.textContent = lang === "en" ? q[3] : q[2];
        box.appendChild(qp);
        var opts = document.createElement("div");
        opts.className = "er-qotd-arch-opts";
        (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-qotd-aopt"; b.disabled = true;
          b.textContent = "ABCD".charAt(i) + ". " + text;
          if (i === q[6]) b.classList.add("is-right");
          else if (i === choice) b.classList.add("is-wrong");
          opts.appendChild(b);
        });
        box.appendChild(opts);
        var note = document.createElement("div");
        note.className = "er-qotd-arch-note";
        note.textContent = (typeof choice !== "number" ?
          (lang === "en" ? "⏭ Left unanswered. " : "⏭ छोड़ा गया। ") :
          choice === q[6] ?
            (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
            (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
          (lang === "en" ? q[8] : q[7]);
        box.appendChild(note);
        panel.appendChild(box);
      });
      var footR = document.createElement("div");
      footR.className = "er-qotd-drill-foot";
      footR.appendChild(footBtn(lang === "en" ? "↺ Retake weekly quiz" :
        "↺ फिर से साप्ताहिक क्विज़", "er-qotd-next", function () {
        weekConfirm = false;
        weekSave({ end: day, answers: [null, null, null, null, null, null, null],
          idx: 0, submitted: false, best: st.best || null });
        render(card);
      }));
      panel.appendChild(footR);
      card.appendChild(panel);
      return;
    }
    var idx = Math.min(Math.max(st.idx || 0, 0), total - 1);
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round(((total - blank) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    var pal = document.createElement("div");
    pal.className = "er-qotd-pal";
    items.forEach(function (pair, k) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = String(k + 1);
      b.setAttribute("aria-label", (lang === "en" ? "Question " : "सवाल ") + (k + 1));
      if (typeof st.answers[k] === "number") b.classList.add("is-done");
      if (k === idx) b.classList.add("is-cur");
      b.addEventListener("click", function () {
        var cur = weekLoad(); cur.idx = k; weekConfirm = false;
        weekSave(cur); render(card);
      });
      pal.appendChild(b);
    });
    panel.appendChild(pal);
    var pair = items[idx], q = pair[1], choice = st.answers[idx];
    var meta2 = document.createElement("div");
    meta2.className = "er-qotd-drill-meta";
    meta2.textContent = (lang === "en" ?
      "Question " + (idx + 1) + " of " + total : "सवाल " + (idx + 1) + " / " + total) +
      " · " + fmtDay(pair[0], lang) + " · " + (lang === "en" ? q[1] : q[0]) +
      (lang === "en" ? " · Answered " + (total - blank) + "/" + total :
        " · जवाब दिए " + (total - blank) + "/" + total);
    panel.appendChild(meta2);
    var qp2 = document.createElement("p");
    qp2.className = "er-qotd-drill-q";
    qp2.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp2);
    var opts2 = document.createElement("div");
    opts2.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      if (choice === i) b.classList.add("is-picked");
      b.setAttribute("aria-pressed", choice === i ? "true" : "false");
      b.textContent = "ABCD".charAt(i) + ". " + text;
      b.addEventListener("click", function () {
        var cur = weekLoad();
        if (!Array.isArray(cur.answers) || cur.submitted) return;
        cur.answers[idx] = i; weekConfirm = false;
        weekSave(cur); render(card);
      });
      opts2.appendChild(b);
    });
    panel.appendChild(opts2);
    if (weekConfirm && blank > 0) {
      var warn = document.createElement("div");
      warn.className = "er-qotd-week-warn";
      warn.setAttribute("aria-live", "polite");
      warn.textContent = lang === "en" ?
        blank + (blank === 1 ? " question is" : " questions are") +
          " still left — press Submit again to finish anyway." :
        blank + " सवाल बचे हैं — फिर भी पूरा करना हो तो जमा करें फिर दबाएँ।";
      panel.appendChild(warn);
    }
    var foot = document.createElement("div");
    foot.className = "er-qotd-drill-foot";
    if (idx > 0) foot.appendChild(footBtn(lang === "en" ? "← Previous" :
      "← पिछला सवाल", "er-qotd-arch-btn", function () {
      var cur = weekLoad(); cur.idx = idx - 1; weekConfirm = false;
      weekSave(cur); render(card);
    }));
    if (idx < total - 1) foot.appendChild(footBtn(lang === "en" ?
      "Next question →" : "अगला सवाल →", "er-qotd-next", function () {
      var cur = weekLoad(); cur.idx = idx + 1; weekConfirm = false;
      weekSave(cur); render(card);
    }));
    foot.appendChild(footBtn(lang === "en" ? "✓ Submit" : "✓ जमा करें",
      "er-qotd-next", function () {
      var cur = weekLoad();
      var left = cur.answers.filter(function (a) {
        return typeof a !== "number";
      }).length;
      if (left > 0 && !weekConfirm) {
        weekConfirm = true; render(card); return;
      }
      weekConfirm = false;
      cur.submitted = true;
      var sc = 0;
      items.forEach(function (p2, k) {
        if (cur.answers[k] === p2[1][6]) sc++;
      });
      if (!cur.best || sc > cur.best.score)
        cur.best = { end: day, score: sc };
      weekSave(cur); render(card);
      if (window.erAnnounce) window.erAnnounce(lang === "en" ?
        "Weekly quiz submitted. Score " + sc + " of " + total :
        "साप्ताहिक क्विज़ जमा हो गया। स्कोर " + total + " में से " + sc);
    }));
    panel.appendChild(foot);
    card.appendChild(panel);
  }

  /* Galat Sawaal Phir Se / Mistake Practice (13 Dec 2026): aaj ke
     sawaal, pichhle 14 din, vishay abhyaas aur saptahik quiz —
     jahan-jahan jawab galat hua, woh sawaal ek jagah ikattha
     hokar phir se abhyaas hote hain (dohraav hata kar). Sahi
     karne par "seekh liye" ginati badhti hai. Jawaab alag save
     hota hai — streak/archive/drill/week par koi asar nahi.
     Hindi mode Devanagari, English mode poora English. */
  var mistakeOpen = false;
  function mistLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdMistakes") || "null") || {}; }
    catch (e) { return {}; }
  }
  function mistSave(s) {
    try { localStorage.setItem("erQotdMistakes", JSON.stringify(s)); } catch (e) {}
  }
  function mistSrcLabel(code, lang) {
    var m = {
      today: ["आज का सवाल", "Question of the Day"],
      past: ["पिछले सवाल", "Past questions"],
      drill: ["विषय अभ्यास", "Subject practice"],
      week: ["साप्ताहिक क्विज़", "Weekly quiz"]
    };
    var v = m[code] || m.today;
    return lang === "en" ? v[1] : v[0];
  }
  function mistakePool(day) {
    var seen = {}, out = [];
    function add(qi, src) {
      if (typeof qi !== "number" || qi < 0 || qi >= POOL.length) return;
      if (seen[qi]) return;
      seen[qi] = 1; out.push([qi, src]);
    }
    var st = load();
    if (st.d === day && typeof st.choice === "number") {
      var tq = pick(day);
      if (st.choice !== tq[6]) add(POOL.indexOf(tq), "today");
    }
    var hist = histLoad();
    for (var k = 1; k <= 14; k++) {
      var d = shiftDay(day, -k), q = pick(d);
      if (typeof hist[d] === "number" && hist[d] !== q[6])
        add(POOL.indexOf(q), "past");
    }
    var dr = drillLoad();
    if (Array.isArray(dr.set) && Array.isArray(dr.answers)) {
      dr.set.forEach(function (qi, i) {
        if (typeof dr.answers[i] === "number" &&
            POOL[qi] && dr.answers[i] !== POOL[qi][6]) add(qi, "drill");
      });
    }
    var wk = weekLoad();
    if (wk.end === day && wk.submitted && Array.isArray(wk.answers)) {
      weekItems(day).forEach(function (pair, i) {
        if (typeof wk.answers[i] === "number" &&
            wk.answers[i] !== pair[1][6])
          add(POOL.indexOf(pair[1]), "week");
      });
    }
    return out;
  }
  function renderMistakes(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-mist";
    var st = mistLoad();
    var head = document.createElement("div");
    head.className = "er-qotd-mist-head";
    head.textContent = lang === "en" ?
      "🔁 Practise your mistakes" : "🔁 गलत सवाल फिर से";
    panel.appendChild(head);
    function footBtn(text, cls, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = text;
      b.addEventListener("click", fn);
      return b;
    }
    if (!Array.isArray(st.set) || !st.set.length) {
      var pool = mistakePool(day);
      var info = document.createElement("p");
      info.className = "er-qotd-mist-info";
      if (!pool.length) {
        info.textContent = (lang === "en" ?
          "No wrong questions yet. Questions you get wrong in the " +
          "daily question, past questions, subject practice or the " +
          "weekly quiz will collect here for another try." :
          "अभी कोई गलत सवाल नहीं है। आज के सवाल, पिछले सवाल, विषय " +
          "अभ्यास या साप्ताहिक क्विज़ में जो सवाल गलत होगा, वह यहाँ " +
          "इकट्ठा होकर फिर से अभ्यास के लिए आएगा।") +
          (st.mastered ? (lang === "en" ?
            " Mastered so far: " + st.mastered + "." :
            " अब तक सीख लिए: " + st.mastered + " सवाल।") : "");
        panel.appendChild(info);
        card.appendChild(panel);
        return;
      }
      info.textContent = (lang === "en" ?
        pool.length + (pool.length === 1 ? " wrong question" :
          " wrong questions") + " collected. Practise them again " +
          "one by one — the explanation comes right after each answer." :
        pool.length + " गलत सवाल इकट्ठा हुए हैं। एक-एक करके फिर से " +
        "अभ्यास करें — हर जवाब के तुरंत बाद हल दिखेगा।") +
        (st.mastered ? (lang === "en" ?
          " Mastered so far: " + st.mastered + "." :
          " अब तक सीख लिए: " + st.mastered + " सवाल।") : "");
      panel.appendChild(info);
      var bySub = {}, order = [];
      pool.forEach(function (pair) {
        var q = POOL[pair[0]], key = q[1];
        if (!bySub[key]) { bySub[key] = { hi: q[0], en: q[1], n: 0 }; order.push(bySub[key]); }
        bySub[key].n++;
      });
      var chips = document.createElement("div");
      chips.className = "er-qotd-mist-chips";
      order.forEach(function (s) {
        var c = document.createElement("span");
        c.className = "er-qotd-mist-chip";
        c.textContent = (lang === "en" ? s.en : s.hi) + " ";
        var sm = document.createElement("small");
        sm.textContent = "(" + s.n + ")";
        c.appendChild(sm);
        chips.appendChild(c);
      });
      panel.appendChild(chips);
      var foot0 = document.createElement("div");
      foot0.className = "er-qotd-drill-foot";
      foot0.appendChild(footBtn(lang === "en" ?
        "▶ Start mistake practice" : "▶ गलत सवाल अभ्यास शुरू करें",
        "er-qotd-next", function () {
          var cur = mistLoad();
          mistSave({ set: mistakePool(day), idx: 0, answers: [],
            mastered: cur.mastered || 0 });
          render(card);
        }));
      panel.appendChild(foot0);
      card.appendChild(panel);
      return;
    }
    var total = st.set.length;
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round((Math.min(st.idx || 0, total) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    if ((st.idx || 0) >= total) {
      var right = 0, stillWrong = [];
      st.set.forEach(function (pair, k) {
        if (st.answers[k] === POOL[pair[0]][6]) right++;
        else stillWrong.push(pair);
      });
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)";
      panel.appendChild(score);
      var sum = document.createElement("p");
      sum.className = "er-qotd-mist-info";
      sum.textContent = stillWrong.length ? (lang === "en" ?
        stillWrong.length + " still to learn. Mastered so far: " +
          (st.mastered || 0) + "." :
        stillWrong.length + " सवाल अभी सीखने बाकी हैं। अब तक सीख लिए: " +
          (st.mastered || 0) + " सवाल।") : (lang === "en" ?
        "All correct this time. Mastered so far: " +
          (st.mastered || 0) + "." :
        "इस बार सब सही हुए। अब तक सीख लिए: " +
          (st.mastered || 0) + " सवाल।");
      panel.appendChild(sum);
      var footD = document.createElement("div");
      footD.className = "er-qotd-drill-foot";
      if (stillWrong.length) {
        footD.appendChild(footBtn(lang === "en" ?
          "↺ Retry the still-wrong ones" : "↺ फिर गलत हुए सवाल दोहराएँ",
          "er-qotd-next", function () {
            var cur = mistLoad(), wrong = [];
            cur.set.forEach(function (pair, k) {
              if (cur.answers[k] !== POOL[pair[0]][6]) wrong.push(pair);
            });
            mistSave({ set: wrong, idx: 0, answers: [],
              mastered: cur.mastered || 0 });
            render(card);
          }));
      }
      footD.appendChild(footBtn(lang === "en" ?
        "Check for new mistakes" : "नए गलत सवाल देखें",
        "er-qotd-arch-btn", function () {
          var cur = mistLoad();
          mistSave({ mastered: cur.mastered || 0 });
          render(card);
        }));
      panel.appendChild(footD);
      card.appendChild(panel);
      return;
    }
    var pair = st.set[st.idx], q = POOL[pair[0]];
    var choice = st.answers[st.idx];
    var meta = document.createElement("div");
    meta.className = "er-qotd-drill-meta";
    meta.textContent = (lang === "en" ?
      "Question " + (st.idx + 1) + " of " + total :
      "सवाल " + (st.idx + 1) + " / " + total) +
      " · " + (lang === "en" ? q[1] : q[0]) +
      " · " + mistSrcLabel(pair[1], lang);
    panel.appendChild(meta);
    var qp = document.createElement("p");
    qp.className = "er-qotd-drill-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp);
    var opts = document.createElement("div");
    opts.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (typeof choice === "number") {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = mistLoad();
        if (!Array.isArray(cur.set) ||
            typeof cur.answers[cur.idx] === "number") return;
        cur.answers[cur.idx] = i;
        mistSave(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (lang === "en" ? "Correct answer" : "सही जवाब") :
          (lang === "en" ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
    var foot2 = document.createElement("div");
    foot2.className = "er-qotd-drill-foot";
    if (typeof choice === "number") {
      var note = document.createElement("div");
      note.className = "er-qotd-arch-note";
      note.textContent = (choice === q[6] ?
        (lang === "en" ? "✅ Correct now! " : "✅ अब सही हुआ! ") :
        (lang === "en" ? "❌ Not yet. " : "❌ अभी भी गलत। ")) +
        (lang === "en" ? q[8] : q[7]);
      panel.appendChild(note);
      foot2.appendChild(footBtn(st.idx + 1 >= total ?
        (lang === "en" ? "See score →" : "स्कोर देखें →") :
        (lang === "en" ? "Next question →" : "अगला सवाल →"),
        "er-qotd-next", function () {
          var cur = mistLoad();
          cur.idx = (cur.idx || 0) + 1;
          if (cur.idx >= cur.set.length && !cur.counted) {
            var r = 0;
            cur.set.forEach(function (p2, k) {
              if (cur.answers[k] === POOL[p2[0]][6]) r++;
            });
            cur.mastered = (cur.mastered || 0) + r;
            cur.counted = true;
          }
          mistSave(cur); render(card);
        }));
    }
    foot2.appendChild(footBtn(lang === "en" ?
      "Leave this list" : "यह सूची छोड़ें", "er-qotd-arch-btn",
      function () {
        var cur = mistLoad();
        mistSave({ mastered: cur.mastered || 0 });
        render(card);
      }));
    panel.appendChild(foot2);
    card.appendChild(panel);
  }
  function drillLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdDrill") || "null") || {}; }
    catch (e) { return {}; }
  }
  function drillSave(s) {
    try { localStorage.setItem("erQotdDrill", JSON.stringify(s)); } catch (e) {}
  }
  function subjectList() {
    var seen = {}, out = [];
    POOL.forEach(function (q, i) {
      if (!seen[q[1]]) { seen[q[1]] = { hi: q[0], en: q[1], idx: [] }; out.push(seen[q[1]]); }
      seen[q[1]].idx.push(i);
    });
    return out;
  }
  function drillSet(sub, round) {
    var n = Math.min(5, sub.idx.length), out = [];
    for (var k = 0; k < n; k++) out.push(sub.idx[(round * n + k) % sub.idx.length]);
    return out;
  }
  function renderDrill(card, lang) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-drill";
    var st = drillLoad();
    var subs = subjectList();
    var sub = null;
    subs.forEach(function (s) { if (s.en === st.subject) sub = s; });
    var head = document.createElement("div");
    head.className = "er-qotd-drill-head";
    if (!sub || !Array.isArray(st.set) || !st.set.length) {
      head.textContent = lang === "en" ?
        "🎯 Subject practice — pick a subject" :
        "🎯 विषय अभ्यास — विषय चुनें";
      panel.appendChild(head);
      var wrap = document.createElement("div");
      wrap.className = "er-qotd-subs";
      subs.forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "er-qotd-sub";
        b.setAttribute("data-subject", s.en);
        b.textContent = (lang === "en" ? s.en : s.hi) + " ";
        var sm = document.createElement("small");
        sm.textContent = "(" + s.idx.length + ")";
        b.appendChild(sm);
        b.addEventListener("click", function () {
          var cur = drillLoad();
          var rounds = cur.rounds || {};
          var round = rounds[s.en] || 0;
          drillSave({ subject: s.en, set: drillSet(s, round),
            idx: 0, answers: [], rounds: rounds });
          render(card);
        });
        wrap.appendChild(b);
      });
      panel.appendChild(wrap);
      card.appendChild(panel);
      return;
    }
    var total = st.set.length;
    var done = st.idx >= total;
    head.textContent = "🎯 " + (lang === "en" ? sub.en : sub.hi) +
      (lang === "en" ? " practice" : " अभ्यास");
    panel.appendChild(head);
    var prog = document.createElement("div");
    prog.className = "er-qotd-prog";
    var bar = document.createElement("i");
    bar.style.width = Math.round((Math.min(st.idx, total) / total) * 100) + "%";
    prog.appendChild(bar);
    panel.appendChild(prog);
    if (done) {
      var right = 0;
      st.set.forEach(function (qi, k) { if (st.answers[k] === POOL[qi][6]) right++; });
      var score = document.createElement("div");
      score.className = "er-qotd-score";
      score.textContent = (lang === "en" ?
        "Score: " + right + "/" + total + " (" +
          Math.round(right / total * 100) + "%)" :
        "स्कोर: " + total + " में से " + right + " सही (" +
          Math.round(right / total * 100) + "%)");
      panel.appendChild(score);
      var foot = document.createElement("div");
      foot.className = "er-qotd-drill-foot";
      var again = document.createElement("button");
      again.type = "button"; again.className = "er-qotd-next";
      again.textContent = lang === "en" ? "↺ Next 5 questions" : "↺ अगले 5 सवाल";
      again.addEventListener("click", function () {
        var cur = drillLoad(), rounds = cur.rounds || {};
        rounds[sub.en] = (rounds[sub.en] || 0) + 1;
        drillSave({ subject: sub.en,
          set: drillSet(sub, rounds[sub.en]), idx: 0, answers: [],
          rounds: rounds });
        render(card);
      });
      var change = document.createElement("button");
      change.type = "button"; change.className = "er-qotd-arch-btn";
      change.textContent = lang === "en" ? "Change subject" : "विषय बदलें";
      change.addEventListener("click", function () {
        var cur = drillLoad();
        drillSave({ rounds: cur.rounds || {} });
        render(card);
      });
      foot.appendChild(again); foot.appendChild(change);
      panel.appendChild(foot);
      card.appendChild(panel);
      return;
    }
    var q = POOL[st.set[st.idx]];
    var choice = st.answers[st.idx];
    var meta = document.createElement("div");
    meta.className = "er-qotd-drill-meta";
    meta.textContent = (lang === "en" ?
      "Question " + (st.idx + 1) + " of " + total :
      "सवाल " + (st.idx + 1) + " / " + total);
    panel.appendChild(meta);
    var qp = document.createElement("p");
    qp.className = "er-qotd-drill-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    panel.appendChild(qp);
    var opts = document.createElement("div");
    opts.className = "er-qotd-arch-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-aopt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (typeof choice === "number") {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = drillLoad();
        if (!Array.isArray(cur.set) || typeof cur.answers[cur.idx] === "number") return;
        cur.answers[cur.idx] = i;
        drillSave(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (lang === "en" ? "Correct answer" : "सही जवाब") :
          (lang === "en" ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    panel.appendChild(opts);
    if (typeof choice === "number") {
      var note = document.createElement("div");
      note.className = "er-qotd-arch-note";
      note.textContent = (choice === q[6] ?
        (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
        (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
        (lang === "en" ? q[8] : q[7]);
      panel.appendChild(note);
      var foot2 = document.createElement("div");
      foot2.className = "er-qotd-drill-foot";
      var next = document.createElement("button");
      next.type = "button"; next.className = "er-qotd-next";
      next.textContent = st.idx + 1 >= total ?
        (lang === "en" ? "See score →" : "स्कोर देखें →") :
        (lang === "en" ? "Next question →" : "अगला सवाल →");
      next.addEventListener("click", function () {
        var cur = drillLoad();
        cur.idx = (cur.idx || 0) + 1;
        drillSave(cur); render(card);
      });
      foot2.appendChild(next);
      panel.appendChild(foot2);
    }
    card.appendChild(panel);
  }
  function histLoad() {
    try { return JSON.parse(localStorage.getItem("erQotdHist") || "null") || {}; }
    catch (e) { return {}; }
  }
  function histSave(h) {
    try { localStorage.setItem("erQotdHist", JSON.stringify(h)); } catch (e) {}
  }
  function fmtDay(s, lang) {
    var p = s.split("-");
    var hi = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई",
      "अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
    var enm = ["January","February","March","April","May","June","July",
      "August","September","October","November","December"];
    return (+p[2]) + " " + (lang === "en" ? enm[+p[1] - 1] : hi[+p[1] - 1]);
  }
  function renderArchive(card, lang, day) {
    var panel = document.createElement("div");
    panel.className = "er-qotd-arch";
    var hist = histLoad(), done = 0, right = 0, items = [];
    for (var k = 1; k <= 14; k++) {
      var d = shiftDay(day, -k), q = pick(d);
      items.push([d, q]);
      if (typeof hist[d] === "number") {
        done++; if (hist[d] === q[6]) right++;
      }
    }
    var head = document.createElement("div");
    head.className = "er-qotd-arch-head";
    var ht = document.createElement("span");
    ht.textContent = (lang === "en" ?
      "Past 14 days — practise again" :
      "पिछले 14 दिन — फिर से अभ्यास करें") +
      (done ? (lang === "en" ? " · " + right + "/" + done + " correct" :
        " · " + done + " में से " + right + " सही") : "");
    head.appendChild(ht);
    if (done) {
      var reset = document.createElement("button");
      reset.type = "button"; reset.className = "er-qotd-arch-reset";
      reset.textContent = lang === "en" ? "↺ Practise again" : "↺ फिर से अभ्यास";
      reset.addEventListener("click", function () {
        histSave({}); render(card);
        if (window.erAnnounce) window.erAnnounce(lang === "en" ?
          "Past questions reset" : "पिछले सवाल फिर से शुरू");
      });
      head.appendChild(reset);
    }
    panel.appendChild(head);
    items.forEach(function (pair) {
      var d = pair[0], q = pair[1], choice = hist[d];
      var box = document.createElement("div");
      box.className = "er-qotd-arch-item";
      box.setAttribute("data-day", d);
      var meta = document.createElement("div");
      meta.className = "er-qotd-arch-meta";
      meta.textContent = fmtDay(d, lang) + " · " +
        (lang === "en" ? q[1] : q[0]);
      box.appendChild(meta);
      var qp = document.createElement("p");
      qp.className = "er-qotd-arch-q";
      qp.textContent = lang === "en" ? q[3] : q[2];
      box.appendChild(qp);
      var opts = document.createElement("div");
      opts.className = "er-qotd-arch-opts";
      (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "er-qotd-aopt";
        b.textContent = "ABCD".charAt(i) + ". " + text;
        if (typeof choice === "number") {
          b.disabled = true;
          if (i === q[6]) b.classList.add("is-right");
          else if (i === choice) b.classList.add("is-wrong");
        }
        b.addEventListener("click", function () {
          var h = histLoad();
          if (typeof h[d] === "number") return;
          h[d] = i; histSave(h); render(card);
          if (window.erAnnounce) window.erAnnounce(i === q[6] ?
            (lang === "en" ? "Correct answer" : "सही जवाब") :
            (lang === "en" ? "Wrong answer" : "गलत जवाब"));
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
      if (typeof choice === "number") {
        var note = document.createElement("div");
        note.className = "er-qotd-arch-note";
        note.textContent = (choice === q[6] ?
          (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
          (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
          (lang === "en" ? q[8] : q[7]);
        box.appendChild(note);
      }
      panel.appendChild(box);
    });
    card.appendChild(panel);
  }
  function render(card) {
    var lang = en() ? "en" : "hi", day = todayStr(), q = pick(day), st = load();
    var answered = st.d === day && typeof st.choice === "number";
    card.setAttribute("data-lang", lang);
    card.setAttribute("data-day", day);
    card.innerHTML = "";
    var top = document.createElement("div"); top.className = "er-qotd-top";
    var title = document.createElement("span"); title.className = "er-qotd-title";
    title.textContent = lang === "en" ? "🌟 Question of the Day" : "🌟 आज का सवाल";
    var chip = document.createElement("span"); chip.className = "er-qotd-chip";
    chip.textContent = lang === "en" ? q[1] : q[0];
    top.appendChild(title); top.appendChild(chip);
    if (st.streak > 0) {
      var sk = document.createElement("span"); sk.className = "er-qotd-streak";
      sk.textContent = "🔥 " + st.streak + (lang === "en" ?
        (st.streak === 1 ? " day streak" : " days streak") :
        " दिन लगातार");
      top.appendChild(sk);
    }
    card.appendChild(top);
    var qp = document.createElement("p"); qp.className = "er-qotd-q";
    qp.textContent = lang === "en" ? q[3] : q[2];
    card.appendChild(qp);
    var opts = document.createElement("div"); opts.className = "er-qotd-opts";
    (lang === "en" ? q[5] : q[4]).forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "er-qotd-opt";
      b.textContent = "ABCD".charAt(i) + ". " + text;
      if (answered) {
        b.disabled = true;
        if (i === q[6]) b.classList.add("is-right");
        else if (i === st.choice) b.classList.add("is-wrong");
      }
      b.addEventListener("click", function () {
        var cur = load();
        if (cur.d === day && typeof cur.choice === "number") return;
        cur.streak = (cur.lastDay === shiftDay(day, -1)) ?
          (cur.streak || 0) + 1 : 1;
        cur.lastDay = day; cur.d = day; cur.choice = i;
        cur.total = (cur.total || 0) + 1;
        if (i === q[6]) cur.correct = (cur.correct || 0) + 1;
        save(cur); render(card);
        if (window.erAnnounce) window.erAnnounce(i === q[6] ?
          (en() ? "Correct answer" : "सही जवाब") :
          (en() ? "Wrong answer" : "गलत जवाब"));
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    var foot = document.createElement("div"); foot.className = "er-qotd-foot";
    if (answered) {
      var note = document.createElement("div"); note.className = "er-qotd-note";
      note.setAttribute("aria-live", "polite");
      note.textContent = (st.choice === q[6] ?
        (lang === "en" ? "✅ Correct! " : "✅ सही जवाब! ") :
        (lang === "en" ? "❌ Not quite. " : "❌ गलत जवाब। ")) +
        (lang === "en" ? q[8] : q[7]);
      card.appendChild(note);
      var stat = document.createElement("span");
      stat.textContent = (lang === "en" ? "So far: " : "अब तक: ") +
        (st.correct || 0) + "/" + (st.total || 0) +
        (lang === "en" ? " correct · New question tomorrow" :
          " सही · कल नया सवाल आएगा");
      foot.appendChild(stat);
    } else {
      var hint = document.createElement("span");
      hint.textContent = lang === "en" ?
        "Tap an option — a new question every day" :
        "एक विकल्प चुनें — रोज़ नया सवाल";
      foot.appendChild(hint);
    }
    var share = document.createElement("button");
    share.type = "button"; share.className = "er-qotd-share";
    share.textContent = lang === "en" ? "📤 Share" : "📤 साझा करें";
    share.addEventListener("click", function () {
      var text = (en() ? "🌟 Question of the Day: " : "🌟 आज का सवाल: ") +
        (en() ? q[3] : q[2]) + " https://examrankers.github.io/";
      if (navigator.share) {
        navigator.share({ title: "ExamRankers", text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (window.erAnnounce) window.erAnnounce(en() ?
            "Question copied" : "सवाल कॉपी हो गया");
        }).catch(function () {});
      }
    });
    var archBtn = document.createElement("button");
    archBtn.type = "button"; archBtn.className = "er-qotd-arch-btn";
    archBtn.setAttribute("aria-expanded", archiveOpen ? "true" : "false");
    archBtn.textContent = archiveOpen ?
      (lang === "en" ? "🗂 Hide past questions" : "🗂 पिछले सवाल छिपाएँ") :
      (lang === "en" ? "🗂 Past questions" : "🗂 पिछले सवाल");
    archBtn.addEventListener("click", function () {
      archiveOpen = !archiveOpen;
      if (archiveOpen) { drillOpen = false; weekOpen = false; mistakeOpen = false; }
      render(card);
    });
    var drillBtn = document.createElement("button");
    drillBtn.type = "button"; drillBtn.className = "er-qotd-drill-btn";
    drillBtn.setAttribute("aria-expanded", drillOpen ? "true" : "false");
    drillBtn.textContent = drillOpen ?
      (lang === "en" ? "🎯 Hide subject practice" : "🎯 विषय अभ्यास छिपाएँ") :
      (lang === "en" ? "🎯 Subject practice" : "🎯 विषय अभ्यास");
    drillBtn.addEventListener("click", function () {
      drillOpen = !drillOpen;
      if (drillOpen) { archiveOpen = false; weekOpen = false; mistakeOpen = false; }
      render(card);
    });
    var weekBtn = document.createElement("button");
    weekBtn.type = "button"; weekBtn.className = "er-qotd-week-btn";
    weekBtn.setAttribute("aria-expanded", weekOpen ? "true" : "false");
    weekBtn.textContent = weekOpen ?
      (lang === "en" ? "🏆 Hide weekly quiz" : "🏆 साप्ताहिक क्विज़ छिपाएँ") :
      (lang === "en" ? "🏆 Weekly quiz" : "🏆 साप्ताहिक क्विज़");
    weekBtn.addEventListener("click", function () {
      weekOpen = !weekOpen;
      if (weekOpen) { archiveOpen = false; drillOpen = false; mistakeOpen = false; }
      render(card);
    });
    var mistBtn = document.createElement("button");
    mistBtn.type = "button"; mistBtn.className = "er-qotd-mist-btn";
    mistBtn.setAttribute("aria-expanded", mistakeOpen ? "true" : "false");
    mistBtn.textContent = mistakeOpen ?
      (lang === "en" ? "🔁 Hide mistake practice" : "🔁 गलत सवाल अभ्यास छिपाएँ") :
      (lang === "en" ? "🔁 Mistake practice" : "🔁 गलत सवाल फिर से");
    mistBtn.addEventListener("click", function () {
      mistakeOpen = !mistakeOpen;
      if (mistakeOpen) { archiveOpen = false; drillOpen = false; weekOpen = false; }
      render(card);
    });
    foot.appendChild(mistBtn);
    foot.appendChild(weekBtn);
    foot.appendChild(drillBtn);
    foot.appendChild(archBtn);
    foot.appendChild(share);
    card.appendChild(foot);
    if (mistakeOpen) renderMistakes(card, lang, day);
    if (weekOpen) renderWeek(card, lang, day);
    if (drillOpen) renderDrill(card, lang);
    if (archiveOpen) renderArchive(card, lang, day);
  }
  function ensure() {
    var home = document.querySelector(".tb-home");
    if (!home) return;
    var card = home.querySelector(".er-qotd");
    if (card) {
      if (card.getAttribute("data-lang") !== (en() ? "en" : "hi") ||
          card.getAttribute("data-day") !== todayStr()) render(card);
      return;
    }
    var hero = home.querySelector(".er-hero");
    if (!hero) return;
    card = document.createElement("section");
    card.className = "er-qotd";
    card.setAttribute("aria-label", en() ?
      "Question of the Day" : "आज का सवाल");
    hero.parentNode.insertBefore(card, hero.nextSibling);
    render(card);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { ensure(); })
      .observe(app, { childList: true, subtree: true });
  }
  ensure();
})();

/* Pariksha Ulti Ginti / Exam Countdown (13 Dec 2026): homepage par
   aaj-ke-sawaal card ke neeche. Chhatra apni pariksha ka naam aur
   tareekh khud daalta hai (koi nakli tareekh nahi), card roz bache
   din, hafte aur roz-ke-lakshya se kul abhyaas ka hisaab dikhata
   hai. Sab kuch usi ke browser mein save rehta hai. Hindi mode
   Devanagari, English mode poora English. Personal jaankari nahi. */
(function () {
  if (window.__erCountdown) return;
  window.__erCountdown = 1;
  if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var PRESETS = ["SSC CGL", "SSC CHSL", "SSC GD", "SSC MTS", "RRB NTPC",
    "RRB ALP", "RRB Group D", "IBPS PO", "IBPS Clerk", "NDA", "CDS",
    "AFCAT", "UP Police", "BPSC"];
  function en() { return window.erUiLangPref === "en"; }
  function todayStr() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata",
        year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) +
        "-" + ("0" + d.getDate()).slice(-2);
    }
  }
  function dayNum(s) {
    var p = s.split("-");
    return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }
  function load() {
    try { return JSON.parse(localStorage.getItem("erExamCountdown") || "null"); }
    catch (e) { return null; }
  }
  function save(st) {
    try {
      if (st) localStorage.setItem("erExamCountdown", JSON.stringify(st));
      else localStorage.removeItem("erExamCountdown");
    } catch (e) {}
  }
  function fmtDate(s, lang) {
    var p = s.split("-");
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    try {
      return new Intl.DateTimeFormat(lang === "en" ? "en-IN" : "hi-IN",
        { timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
          weekday: "long" }).format(d);
    } catch (e) { return s; }
  }
  function num(n, lang) {
    try { return n.toLocaleString(lang === "en" ? "en-IN" : "hi-IN"); }
    catch (e) { return String(n); }
  }
  __erExtrasStyle("er-countdown-css",
    ".er-cd{margin:16px 0;padding:18px;border-radius:18px;color:#fff;" +
    "background:linear-gradient(135deg,#431407,#7c2d12 45%,#0c1a36);" +
    "box-shadow:0 10px 28px rgba(12,26,54,.28)}" +
    ".er-cd-title{font:800 18px/1.3 system-ui,sans-serif}" +
    ".er-cd-sub{margin:6px 0 0;font:600 14px/1.55 system-ui,sans-serif;" +
    "color:rgba(255,255,255,.88)}" +
    ".er-cd-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 12px}" +
    ".er-cd-chip{background:rgba(255,255,255,.12);color:#fff;" +
    "border:1.5px solid rgba(255,255,255,.4);border-radius:999px;" +
    "padding:8px 14px;cursor:pointer;font:700 14px/1 system-ui,sans-serif;" +
    "min-height:40px}" +
    ".er-cd-chip.on{background:#f59e0b;color:#1c1207;border-color:#f59e0b}" +
    ".er-cd-chip:focus-visible,.er-cd-btn:focus-visible," +
    ".er-cd input:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}" +
    ".er-cd-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}" +
    ".er-cd input{flex:1 1 160px;min-height:48px;border-radius:12px;" +
    "border:1.5px solid rgba(255,255,255,.4);padding:10px 14px;" +
    "background:rgba(255,255,255,.95);color:#141a24;" +
    "font:600 16px/1.4 system-ui,sans-serif}" +
    ".er-cd label{display:block;font:700 13px/1.4 system-ui,sans-serif;" +
    "margin-bottom:6px;color:rgba(255,255,255,.9)}" +
    ".er-cd-field{flex:1 1 160px}.er-cd-field input{width:100%;box-sizing:border-box}" +
    ".er-cd-btn{background:#f59e0b;color:#1c1207;border:0;border-radius:999px;" +
    "padding:12px 22px;cursor:pointer;font:800 15px/1 system-ui,sans-serif;" +
    "min-height:48px}" +
    ".er-cd-btn.ghost{background:rgba(255,255,255,.14);color:#fff;" +
    "border:1.5px solid rgba(255,255,255,.45)}" +
    ".er-cd-err{margin-top:10px;font:700 14px/1.5 system-ui,sans-serif;" +
    "color:#fecaca}" +
    ".er-cd-big{display:flex;flex-wrap:wrap;gap:16px;align-items:center;" +
    "margin-top:10px}" +
    ".er-cd-days{font:900 64px/1 system-ui,sans-serif;color:#fbbf24}" +
    ".er-cd-days small{display:block;font:800 15px/1.3 system-ui,sans-serif;" +
    "color:#fff;margin-top:4px}" +
    ".er-cd-tiles{display:grid;grid-template-columns:repeat(auto-fit," +
    "minmax(130px,1fr));gap:10px;margin-top:14px}" +
    ".er-cd-tile{background:rgba(255,255,255,.12);border-radius:14px;" +
    "padding:12px 14px;font:600 14px/1.5 system-ui,sans-serif}" +
    ".er-cd-tile b{display:block;font:800 20px/1.3 system-ui,sans-serif;" +
    "color:#fbbf24}" +
    ".er-cd-bar{height:12px;border-radius:999px;margin-top:14px;" +
    "background:rgba(255,255,255,.18);overflow:hidden}" +
    ".er-cd-bar i{display:block;height:100%;border-radius:999px;" +
    "background:linear-gradient(90deg,#f59e0b,#f97316)}" +
    ".er-cd-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}");
  var editing = false;
  function sig() {
    var st = load();
    return (en() ? "en" : "hi") + "|" + todayStr() + "|" +
      (editing ? "edit" : "view") + "|" + JSON.stringify(st || null);
  }
  function render(card) {
    var lang = en() ? "en" : "hi", st = load(), today = todayStr();
    card.setAttribute("data-sig", sig());
    card.innerHTML = "";
    var title = document.createElement("div");
    title.className = "er-cd-title";
    title.textContent = lang === "en" ? "⏳ Exam Countdown" :
      "⏳ परीक्षा उलटी गिनती";
    card.appendChild(title);
    if (!st || editing) { renderForm(card, lang, st, today); return; }
    var left = dayNum(st.date) - dayNum(today);
    var sub = document.createElement("p"); sub.className = "er-cd-sub";
    sub.textContent = st.name + " · " + fmtDate(st.date, lang);
    card.appendChild(sub);
    var big = document.createElement("div"); big.className = "er-cd-big";
    var days = document.createElement("div"); days.className = "er-cd-days";
    if (left > 0) {
      days.textContent = num(left, lang);
      var sm = document.createElement("small");
      sm.textContent = lang === "en" ?
        (left === 1 ? "day to go" : "days to go") :
        (left === 1 ? "दिन बाकी" : "दिन बाकी");
      days.appendChild(sm);
    } else if (left === 0) {
      days.textContent = lang === "en" ? "Today!" : "आज ही है!";
      var sm2 = document.createElement("small");
      sm2.textContent = lang === "en" ? "All the best 🎯" :
        "शुभकामनाएँ 🎯";
      days.appendChild(sm2);
    } else {
      days.textContent = lang === "en" ? "Done" : "हो गई";
      var sm3 = document.createElement("small");
      sm3.textContent = lang === "en" ?
        "Set your next exam date" : "अगली परीक्षा की तारीख़ डालें";
      days.appendChild(sm3);
    }
    big.appendChild(days);
    card.appendChild(big);
    if (left > 0) {
      var daily = st.daily || 50;
      var tiles = document.createElement("div"); tiles.className = "er-cd-tiles";
      var weeks = Math.floor(left / 7), rem = left % 7;
      var t1 = document.createElement("div"); t1.className = "er-cd-tile";
      var b1 = document.createElement("b");
      b1.textContent = lang === "en" ?
        weeks + (weeks === 1 ? " week" : " weeks") +
          (rem ? " " + rem + (rem === 1 ? " day" : " days") : "") :
        weeks + " सप्ताह" + (rem ? " " + rem + " दिन" : "");
      t1.appendChild(b1);
      t1.appendChild(document.createTextNode(lang === "en" ?
        "time left" : "समय बाकी"));
      tiles.appendChild(t1);
      var t2 = document.createElement("div"); t2.className = "er-cd-tile";
      var b2 = document.createElement("b");
      b2.textContent = num(daily, lang);
      t2.appendChild(b2);
      t2.appendChild(document.createTextNode(lang === "en" ?
        "questions a day (your target)" : "सवाल रोज़ (आपका लक्ष्य)"));
      tiles.appendChild(t2);
      var t3 = document.createElement("div"); t3.className = "er-cd-tile";
      var b3 = document.createElement("b");
      b3.textContent = num(daily * left, lang);
      t3.appendChild(b3);
      t3.appendChild(document.createTextNode(lang === "en" ?
        "questions you can still practise" :
        "सवाल अभी अभ्यास हो सकते हैं"));
      tiles.appendChild(t3);
      card.appendChild(tiles);
      if (st.setOn && dayNum(st.date) > dayNum(st.setOn)) {
        var total = dayNum(st.date) - dayNum(st.setOn);
        var done = Math.min(total, Math.max(0, dayNum(today) - dayNum(st.setOn)));
        var bar = document.createElement("div"); bar.className = "er-cd-bar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        var pct = Math.round(done * 100 / total);
        bar.setAttribute("aria-valuenow", String(pct));
        bar.setAttribute("aria-label", lang === "en" ?
          "Preparation time used" : "तैयारी का समय बीता");
        var fill = document.createElement("i");
        fill.style.width = pct + "%";
        bar.appendChild(fill);
        card.appendChild(bar);
        var note = document.createElement("p"); note.className = "er-cd-sub";
        note.textContent = lang === "en" ?
          pct + "% of your preparation time is used — make every day count." :
          "तैयारी के समय का " + pct + "% बीत गया — हर दिन काम का बनाएँ।";
        card.appendChild(note);
      }
    }
    var foot = document.createElement("div"); foot.className = "er-cd-foot";
    var edit = document.createElement("button");
    edit.type = "button"; edit.className = "er-cd-btn ghost";
    edit.textContent = lang === "en" ? "✏️ Change" : "✏️ बदलें";
    edit.addEventListener("click", function () { editing = true; render(card); });
    foot.appendChild(edit);
    var share = document.createElement("button");
    share.type = "button"; share.className = "er-cd-btn";
    share.textContent = lang === "en" ? "📤 Share" : "📤 साझा करें";
    share.addEventListener("click", function () {
      var text = left > 0 ?
        (en() ? "⏳ " + left + " days left for " + st.name +
          " — practising daily on ExamRankers (100% Free Right Now) " :
          "⏳ " + st.name + " में " + left +
          " दिन बाकी — रोज़ अभ्यास ExamRankers पर (अभी 100% फ्री) ") +
          "https://examrankers.github.io/" :
        "ExamRankers https://examrankers.github.io/";
      if (navigator.share) {
        navigator.share({ title: "ExamRankers", text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (window.erAnnounce) window.erAnnounce(en() ?
            "Countdown copied" : "उलटी गिनती कॉपी हो गई");
        }).catch(function () {});
      }
    });
    foot.appendChild(share);
    card.appendChild(foot);
  }
  function draft() {
    try { return JSON.parse(sessionStorage.getItem("erCdDraft") || "null") || {}; }
    catch (e) { return {}; }
  }
  function setDraft(d) {
    try {
      if (d) sessionStorage.setItem("erCdDraft", JSON.stringify(d));
      else sessionStorage.removeItem("erCdDraft");
    } catch (e) {}
  }
  function renderForm(card, lang, st, today) {
    var dr = draft();
    var sub = document.createElement("p"); sub.className = "er-cd-sub";
    sub.textContent = lang === "en" ?
      "Pick your exam and its date — see the days left and your daily plan every time you open this page." :
      "अपनी परीक्षा और उसकी तारीख़ चुनें — हर बार पेज खोलने पर बचे दिन और रोज़ की योजना दिखेगी।";
    card.appendChild(sub);
    var chips = document.createElement("div"); chips.className = "er-cd-chips";
    var nameInput, dateInput, daily = dr.daily || (st && st.daily) || 50;
    PRESETS.forEach(function (name) {
      var c = document.createElement("button");
      c.type = "button"; c.className = "er-cd-chip";
      if ((dr.name || (st && st.name)) === name) c.classList.add("on");
      c.textContent = name;
      c.addEventListener("click", function () {
        nameInput.value = name;
        var d0 = draft(); d0.name = name; setDraft(d0);
        chips.querySelectorAll(".er-cd-chip").forEach(function (x) {
          x.classList.toggle("on", x === c);
        });
      });
      chips.appendChild(c);
    });
    card.appendChild(chips);
    var row = document.createElement("div"); row.className = "er-cd-row";
    var f1 = document.createElement("div"); f1.className = "er-cd-field";
    var l1 = document.createElement("label");
    l1.textContent = lang === "en" ? "Exam name" : "परीक्षा का नाम";
    nameInput = document.createElement("input");
    nameInput.type = "text"; nameInput.maxLength = 60;
    nameInput.placeholder = lang === "en" ? "e.g. SSC CGL" : "जैसे SSC CGL";
    nameInput.value = dr.name || (st ? st.name : "");
    nameInput.addEventListener("input", function () {
      var d1 = draft(); d1.name = nameInput.value; setDraft(d1);
    });
    l1.htmlFor = nameInput.id = "er-cd-name";
    f1.appendChild(l1); f1.appendChild(nameInput);
    row.appendChild(f1);
    var f2 = document.createElement("div"); f2.className = "er-cd-field";
    var l2 = document.createElement("label");
    l2.textContent = lang === "en" ? "Exam date" : "परीक्षा की तारीख़";
    dateInput = document.createElement("input");
    dateInput.type = "date"; dateInput.min = today;
    dateInput.value = dr.date || (st ? st.date : "");
    dateInput.addEventListener("change", function () {
      var d2 = draft(); d2.date = dateInput.value; setDraft(d2);
    });
    l2.htmlFor = dateInput.id = "er-cd-date";
    f2.appendChild(l2); f2.appendChild(dateInput);
    row.appendChild(f2);
    card.appendChild(row);
    var dlabel = document.createElement("p"); dlabel.className = "er-cd-sub";
    dlabel.textContent = lang === "en" ? "Daily question target:" :
      "रोज़ कितने सवाल का लक्ष्य?";
    card.appendChild(dlabel);
    var dchips = document.createElement("div"); dchips.className = "er-cd-chips";
    [25, 50, 100, 200].forEach(function (n) {
      var c = document.createElement("button");
      c.type = "button"; c.className = "er-cd-chip" + (n === daily ? " on" : "");
      c.textContent = String(n);
      c.setAttribute("data-cd-daily", String(n));
      c.addEventListener("click", function () {
        daily = n;
        var d3 = draft(); d3.daily = n; setDraft(d3);
        dchips.querySelectorAll(".er-cd-chip").forEach(function (x) {
          x.classList.toggle("on", x === c);
        });
      });
      dchips.appendChild(c);
    });
    card.appendChild(dchips);
    var err = document.createElement("div"); err.className = "er-cd-err";
    err.setAttribute("aria-live", "polite");
    var foot = document.createElement("div"); foot.className = "er-cd-foot";
    var ok = document.createElement("button");
    ok.type = "button"; ok.className = "er-cd-btn";
    ok.textContent = lang === "en" ? "⏳ Start countdown" :
      "⏳ उलटी गिनती शुरू करें";
    ok.addEventListener("click", function () {
      var name = nameInput.value.trim(), date = dateInput.value;
      if (!name) {
        err.textContent = lang === "en" ? "Please enter the exam name." :
          "कृपया परीक्षा का नाम लिखें।";
        nameInput.focus(); return;
      }
      if (!date || dayNum(date) < dayNum(today)) {
        err.textContent = lang === "en" ?
          "Please pick today or a future date." :
          "कृपया आज या आगे की तारीख़ चुनें।";
        dateInput.focus(); return;
      }
      var onChip = dchips.querySelector(".er-cd-chip.on");
      if (onChip) daily = +onChip.getAttribute("data-cd-daily") || daily;
      save({ name: name, date: date, daily: daily,
        setOn: (st && st.setOn && st.date === date) ? st.setOn : today });
      setDraft(null);
      editing = false; render(card);
      if (window.erAnnounce) window.erAnnounce(en() ?
        "Exam countdown saved" : "परीक्षा उलटी गिनती save हो गई");
    });
    foot.appendChild(ok);
    if (st) {
      var cancel = document.createElement("button");
      cancel.type = "button"; cancel.className = "er-cd-btn ghost";
      cancel.textContent = lang === "en" ? "Cancel" : "रद्द करें";
      cancel.addEventListener("click", function () {
        editing = false; render(card);
      });
      foot.appendChild(cancel);
      var remove = document.createElement("button");
      remove.type = "button"; remove.className = "er-cd-btn ghost";
      remove.textContent = lang === "en" ? "🗑 Remove" : "🗑 हटाएँ";
      remove.addEventListener("click", function () {
        save(null); setDraft(null); editing = false; render(card);
        if (window.erAnnounce) window.erAnnounce(en() ?
          "Exam countdown removed" : "परीक्षा उलटी गिनती हट गई");
      });
      foot.appendChild(remove);
    }
    card.appendChild(err);
    card.appendChild(foot);
  }
  function ensure() {
    var home = document.querySelector(".tb-home");
    if (!home) return;
    var card = home.querySelector(".er-cd");
    if (card) {
      if (card.getAttribute("data-sig") !== sig()) render(card);
      return;
    }
    var anchor = home.querySelector(".er-qotd") ||
      home.querySelector(".er-hero");
    if (!anchor) return;
    card = document.createElement("section");
    card.className = "er-cd";
    card.setAttribute("aria-label", en() ? "Exam Countdown" :
      "परीक्षा उलटी गिनती");
    anchor.parentNode.insertBefore(card, anchor.nextSibling);
    render(card);
  }
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    new MutationObserver(function () { ensure(); })
      .observe(app, { childList: true, subtree: true });
  }
  ensure();
  setInterval(ensure, 1000);
  document.addEventListener("click", function () {
    setTimeout(ensure, 60);
  }, true);
})();
