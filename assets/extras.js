/* ExamRankers extras (12 Dec 2026): homepage aur saare category
   page ka saajha code (homepage expander, PWA, offline loader, low-data,
   a11y, bhasha switch, figure zoom). Pehle home-extras.js aur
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
    var s = document.createElement("script");
    s.src = "assets/offline-ui.js"; s.async = true;
    s.onload = function () {
      var q = loading; loading = null;
      q.forEach(function (f) { f(true); });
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

/* er-lowdata: कम डेटा मोड (12 Dec 2026) */
__erExtrasStyle("er-lowdata-style", "\n      .er-ld-imgbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:420px;min-height:72px;margin:8px 0;padding:14px;border:1.5px dashed #0c7a43;border-radius:12px;background:transparent;color:#0c7a43;font:700 15px/1.3 system-ui,sans-serif;cursor:pointer}\n      .er-ld-net{color:#b3261e;font-weight:700;margin:4px 0 8px}\n    ");
    (function () {
      var ER_LOWDATA = 1;
      window.ER_LOWDATA = ER_LOWDATA;
      var KEY = "erLowData";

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
      function stored() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
      }
      function isOn() {
        var s = stored();
        if (s === "on") return true;
        if (s === "off") return false;
        return isSlow();
      }
      window.erLowDataOn = isOn;
      function netText() {
        var c = conn();
        if (!c || !c.effectiveType)
          return "इंटरनेट की गति इस ब्राउज़र में पता नहीं चलती।";
        var t = "इंटरनेट: " + c.effectiveType.toUpperCase();
        if (c.downlink) t += " · लगभग " + c.downlink + " Mbps";
        if (c.saveData) t += " · Data Saver चालू";
        t += isSlow() ? " · धीमा लग रहा है।" : " · ठीक लग रहा है।";
        return t;
      }

      /* profile menu mein toggle + gati */
      function paintMenu() {
        var menu = document.getElementById("profile-menu");
        if (!menu) return;
        var btn = document.getElementById("er-ld-toggle");
        if (!btn) {
          btn = document.createElement("button");
          btn.className = "menu-item";
          btn.id = "er-ld-toggle";
          btn.type = "button";
          var note = document.createElement("p");
          note.className = "menu-note";
          note.id = "er-ld-note";
          note.setAttribute("aria-live", "polite");
          var anchor = document.getElementById("profile-backup-load");
          if (anchor && anchor.parentNode === menu) {
            menu.insertBefore(btn, anchor.nextSibling);
            menu.insertBefore(note, btn.nextSibling);
          } else {
            menu.appendChild(btn);
            menu.appendChild(note);
          }
        }
        var on = isOn();
        var bt = "🐢 कम डेटा मोड: " + (on ? "चालू ✓" : "बंद");
        if (btn.textContent !== bt) btn.textContent = bt;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        var n = document.getElementById("er-ld-note");
        if (n) {
          var nt = netText() + (on
            ? " तस्वीरें दबाने पर ही खुलेंगी, डेटा बचेगा।"
            : " चालू करने पर तस्वीरें दबाने पर ही खुलेंगी, डेटा बचेगा।");
          if (n.textContent !== nt) n.textContent = nt;
        }
      }

      /* tasveerein dabane par hi load hon */
      function deferImg(img) {
        if (!img || img.__erLdDone) return;
        var src = img.getAttribute("src");
        if (!src || src.indexOf("data:") === 0) return;
        img.__erLdDone = 1;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "er-ld-imgbtn";
        b.setAttribute("data-er-ld-src", src);
        b.setAttribute("data-er-ld-cls", img.className || "q-fig");
        b.setAttribute("data-er-ld-alt", img.getAttribute("alt") || "आकृति");
        b.textContent = "🖼 तस्वीर देखें (दबाने पर खुलेगी)";
        img.parentNode.replaceChild(b, img);
      }
      function restoreBtn(b, keep) {
        var img = document.createElement("img");
        img.className = b.getAttribute("data-er-ld-cls") || "q-fig";
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
        img.setAttribute("alt", b.getAttribute("data-er-ld-alt") || "आकृति");
        img.setAttribute("src", b.getAttribute("data-er-ld-src") || "");
        if (keep) img.__erLdDone = 1;
        b.parentNode.replaceChild(img, b);
      }
      function paintImages() {
        if (isOn()) {
          document.querySelectorAll("img.q-fig, img.opt-img")
            .forEach(deferImg);
        } else {
          document.querySelectorAll("[data-er-ld-src]")
            .forEach(restoreBtn);
        }
      }

      /* offline panel par dheeme internet ki jaankari */
      function paintPanels() {
        document.querySelectorAll(".er-off-panel, .er-offs-panel")
          .forEach(function (panel) {
            var old = panel.querySelector("[data-er-ld-net]");
            if (!isSlow()) { if (old) old.remove(); return; }
            if (old) {
              var ot = "⚠ " + netText() + " सहेजने में समय लग सकता है।";
              if (old.textContent !== ot) old.textContent = ot;
              return;
            }
            var d = document.createElement("div");
            d.className = "er-ld-net";
            d.setAttribute("data-er-ld-net", "");
            d.textContent = "⚠ " + netText() +
              " सहेजने में समय लग सकता है।";
            panel.appendChild(d);
          });
      }

      function paintAll() {
        try { paintMenu(); } catch (e) {}
        try { paintImages(); } catch (e) {}
        try { paintPanels(); } catch (e) {}
      }

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest("#er-ld-toggle")) {
          try {
            localStorage.setItem(KEY, isOn() ? "off" : "on");
          } catch (e) {}
          document.querySelectorAll("img.q-fig, img.opt-img")
            .forEach(function (im) { im.__erLdDone = 0; });
          paintAll();
          return;
        }
        var ph = t.closest("[data-er-ld-src]");
        if (ph) { restoreBtn(ph, true); return; }
      });

      /* dheeme internet par offline sahjne se pehle pushti (capture) */
      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var save = t.closest(
          "[data-er-off-save],[data-er-offs-save],[data-er-off-dl]");
        if (!save || !isSlow()) return;
        var now = Date.now();
        if (save.__erLdOk && now - save.__erLdOk < 120000) return;
        var ok = window.confirm(netText() +
          "\nऑफ़लाइन सहेजने में काफ़ी समय और डेटा लग सकता है।" +
          "\nफिर भी सहेजें?");
        if (!ok) {
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
        save.__erLdOk = now;
      }, true);

      var c = conn();
      if (c && c.addEventListener)
        c.addEventListener("change", paintAll);

      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        new MutationObserver(function () { paintAll(); })
          .observe(app, { childList: true, subtree: true });
      }
      paintAll();
    })();
    
/* er-a11y: पढ़ने की सुविधा (12 Dec 2026) */
__erExtrasStyle("er-a11y-style", "\n      html.er-a11y-big body{zoom:1.12}\n      html.er-a11y-huge body{zoom:1.25}\n      html.er-a11y-spacing body p,html.er-a11y-spacing .q-text,html.er-a11y-spacing .opt-row,html.er-a11y-spacing li,html.er-a11y-spacing .menu-item{line-height:1.75!important;letter-spacing:.02em;word-spacing:.08em}\n      html.er-a11y-contrast body{background:#fff!important;color:#000!important}\n      html.er-a11y-contrast a{color:#0033cc!important;text-decoration:underline!important}\n      html.er-a11y-contrast button,html.er-a11y-contrast input,html.er-a11y-contrast select,html.er-a11y-contrast textarea{border-color:#000!important}\n      html.er-a11y-contrast .q-text,html.er-a11y-contrast .opt-row,html.er-a11y-contrast p,html.er-a11y-contrast li{color:#000!important}\n      html.er-a11y-motion *,html.er-a11y-motion *::before,html.er-a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\n      html.er-a11y-focus :focus-visible{outline:3px solid #b45309!important;outline-offset:2px!important}\n      .er-a11y-back{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px}\n      .er-a11y-panel{background:#fff;color:#111;max-width:460px;width:100%;max-height:90vh;overflow:auto;border-radius:16px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:system-ui,sans-serif}\n      .er-a11y-panel h2{margin:0 0 6px;font-size:22px}\n      .er-a11y-panel p{margin:0 0 14px;color:#444}\n      .er-a11y-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:13px 14px;margin:8px 0;border:1.5px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#111;font:700 16px/1.35 system-ui,sans-serif;cursor:pointer}\n      .er-a11y-row[aria-pressed=\"true\"]{border-color:#0c7a43;background:#e8f7ee}\n      .er-a11y-state{font-weight:800;color:#0c7a43;white-space:nowrap}\n      .er-a11y-preview{border:1.5px dashed #94a3b8;border-radius:12px;padding:12px;margin:14px 0;font-size:17px}\n      .er-a11y-actions{display:flex;gap:10px;margin-top:14px}\n      .er-a11y-actions button{flex:1;padding:12px;border-radius:12px;border:1.5px solid #0c7a43;font:800 16px system-ui,sans-serif;cursor:pointer}\n      .er-a11y-close{background:#0c7a43;color:#fff}\n      .er-a11y-reset{background:#fff;color:#0c7a43}\n    ");
    (function () {
      var KEY = "erA11y";
      var DEF = { size: 0, spacing: false, contrast: false, motion: false, focus: true };
      function load() {
        try {
          var v = JSON.parse(localStorage.getItem(KEY) || "{}");
          return { size: (v.size === 1 || v.size === 2) ? v.size : 0,
            spacing: !!v.spacing, contrast: !!v.contrast,
            motion: !!v.motion, focus: v.focus !== false };
        } catch (e) { return { size:0, spacing:false, contrast:false, motion:false, focus:true }; }
      }
      var st = load();
      function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      function apply() {
        var h = document.documentElement;
        h.classList.toggle("er-a11y-big", st.size === 1);
        h.classList.toggle("er-a11y-huge", st.size === 2);
        h.classList.toggle("er-a11y-spacing", st.spacing);
        h.classList.toggle("er-a11y-contrast", st.contrast);
        h.classList.toggle("er-a11y-motion", st.motion);
        h.classList.toggle("er-a11y-focus", st.focus);
        paintMenu(); paintPanel();
      }
      window.erA11yState = function () { return JSON.parse(JSON.stringify(st)); };
      function sizeText() { return st.size === 2 ? "बहुत बड़ा" : st.size === 1 ? "बड़ा" : "सामान्य"; }
      function summary() {
        var on = [];
        if (st.size) on.push("अक्षर " + sizeText());
        if (st.spacing) on.push("अधिक अंतर");
        if (st.contrast) on.push("तेज़ रंग अंतर");
        if (st.motion) on.push("गति कम");
        return on.length ? on.join(" · ") : "सामान्य रूप";
      }
      function paintMenu() {
        var menu = document.getElementById("profile-menu");
        if (!menu) return;
        var btn = document.getElementById("er-a11y-open");
        if (!btn) {
          btn = document.createElement("button");
          btn.className = "menu-item"; btn.id = "er-a11y-open"; btn.type = "button";
          var note = document.createElement("p");
          note.className = "menu-note"; note.id = "er-a11y-note";
          note.setAttribute("aria-live", "polite");
          var anchor = document.getElementById("er-ld-note") || document.getElementById("profile-backup-load");
          if (anchor && anchor.parentNode === menu) {
            menu.insertBefore(btn, anchor.nextSibling);
            menu.insertBefore(note, btn.nextSibling);
          } else { menu.appendChild(btn); menu.appendChild(note); }
        }
        btn.textContent = "👁 पढ़ने की सुविधा";
        var n = document.getElementById("er-a11y-note");
        if (n) n.textContent = "अभी: " + summary() + "। पूरे पृष्ठ पर लागू होता है।";
      }
      function row(id, label, state) {
        return '<button type="button" class="er-a11y-row" id="' + id + '" aria-pressed="' + state + '"><span>' + label + '</span><span class="er-a11y-state">' + (state === "size" ? sizeText() : state ? "चालू ✓" : "बंद") + '</span></button>';
      }
      function paintPanel() {
        var p = document.getElementById("er-a11y-panel");
        if (!p) return;
        p.querySelector("#er-a11y-size").setAttribute("aria-pressed", st.size ? "true" : "false");
        p.querySelector("#er-a11y-size .er-a11y-state").textContent = sizeText();
        [["spacing","अधिक अंतर — पंक्तियों में जगह"],["contrast","तेज़ रंग अंतर — काला-सफ़ेद स्पष्ट"],["motion","गति कम — हिलना-डुलना बंद"],["focus","चुना हुआ बटन साफ़ दिखे"]].forEach(function (x) {
          var b = p.querySelector("#er-a11y-" + x[0]);
          b.setAttribute("aria-pressed", st[x[0]] ? "true" : "false");
          b.querySelector(".er-a11y-state").textContent = st[x[0]] ? "चालू ✓" : "बंद";
        });
        p.querySelector(".er-a11y-preview").textContent = "नमूना: " + summary() + " — सवाल ऐसे दिखेगा।";
      }
      function openPanel() {
        if (document.getElementById("er-a11y-back")) return;
        var back = document.createElement("div");
        back.className = "er-a11y-back"; back.id = "er-a11y-back";
        back.innerHTML = '<div class="er-a11y-panel" id="er-a11y-panel" role="dialog" aria-modal="true" aria-labelledby="er-a11y-title">' +
          '<h2 id="er-a11y-title">👁 पढ़ने की सुविधा</h2><p>जो सुविधा चाहिए, उसे दबाकर चालू करें। पसंद याद रहेगी और हर पृष्ठ पर लागू होगी।</p>' +
          row("er-a11y-size", "अक्षर का आकार", "size") +
          row("er-a11y-spacing", "अधिक अंतर — पंक्तियों में जगह", st.spacing) +
          row("er-a11y-contrast", "तेज़ रंग अंतर — काला-सफ़ेद स्पष्ट", st.contrast) +
          row("er-a11y-motion", "गति कम — हिलना-डुलना बंद", st.motion) +
          row("er-a11y-focus", "चुना हुआ बटन साफ़ दिखे", st.focus) +
          '<div class="er-a11y-preview" aria-live="polite"></div>' +
          '<div class="er-a11y-actions"><button type="button" class="er-a11y-reset" id="er-a11y-reset">सामान्य करें</button>' +
          '<button type="button" class="er-a11y-close" id="er-a11y-close">हो गया</button></div></div>';
        document.body.appendChild(back);
        paintPanel();
        var c = document.getElementById("er-a11y-close");
        if (c && c.focus) c.focus();
      }
      function closePanel() {
        var b = document.getElementById("er-a11y-back");
        if (b) b.remove();
      }
      document.addEventListener("click", function (ev) {
        var t = ev.target; if (!t || !t.closest) return;
        if (t.closest("#er-a11y-open")) { openPanel(); return; }
        if (t.closest("#er-a11y-close")) { closePanel(); return; }
        if (t.id === "er-a11y-back") { closePanel(); return; }
        if (t.closest("#er-a11y-size")) { st.size = (st.size + 1) % 3; save(); apply(); return; }
        var keys = ["spacing", "contrast", "motion", "focus"];
        for (var i = 0; i < keys.length; i++) {
          if (t.closest("#er-a11y-" + keys[i])) { st[keys[i]] = !st[keys[i]]; save(); apply(); return; }
        }
        if (t.closest("#er-a11y-reset")) {
          st = { size:0, spacing:false, contrast:false, motion:false, focus:true };
          save(); apply(); return;
        }
      });
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") closePanel();
      });
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        new MutationObserver(function () { paintMenu(); })
          .observe(app, { childList: true, subtree: false });
      }
      apply();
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
