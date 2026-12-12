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
      if ("serviceWorker" in navigator &&
          (location.protocol === "https:" ||
           location.hostname === "localhost")) {
        window.addEventListener("load", function () {
          navigator.serviceWorker.register("sw.js").then(function (reg) { if (reg) reg.update(); }).catch(function () {});
        });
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
