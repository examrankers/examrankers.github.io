/* ExamRankers extras (12 Dec 2026): homepage aur saare category
   page ka saajha code (homepage expander, PWA, offline, low-data,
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
    
/* er-offline-pack: ऑफ़लाइन के लिए टेस्ट सहेजें (12 Dec 2026) */
__erExtrasStyle("er-offline-style", "\n      .er-off-panel{border:2px dashed #0c7a43;border-radius:14px;padding:14px 16px;margin:14px 0;background:rgba(12,122,67,.06)}\n      .er-off-panel h2{margin:0 0 6px;font-size:18px}\n      .er-off-panel p{margin:0 0 10px}\n      .er-off-btn{background:#0c7a43;color:#fff;border:0;border-radius:999px;padding:11px 20px;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer}\n      .er-off-btn[disabled]{opacity:.55;cursor:wait}\n      .er-off-btn-ghost{background:transparent;color:#b3261e;border:1.5px solid #b3261e;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin-left:8px}\n      .er-off-status{font-weight:700;margin-top:8px}\n      .er-off-dl{margin-left:6px;border:1.5px solid #0c7a43;color:#0c7a43;background:transparent;border-radius:999px;padding:8px 11px;font:700 14px/1 system-ui,sans-serif;cursor:pointer;vertical-align:middle}\n      .er-off-dl.is-saved{background:#0c7a43;color:#fff}\n      .er-off-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:12px 14px;margin:10px 0}\n      .er-off-row-meta{opacity:.85;font-size:14px}\n    ");
    (function () {
      var ER_OFFLINE = 1;
      window.ER_OFFLINE = ER_OFFLINE;
      var CACHE_NAME = "examrankers-v1";
      var META_KEY = "erOfflinePacks";
      var curTestId = null;

      function metaGet() {
        try { return JSON.parse(localStorage.getItem(META_KEY) || "{}") || {}; }
        catch (e) { return {}; }
      }
      function metaSet(m) {
        try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) {}
      }
      function fmtSize(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
      }
      function fmtDate(ts) {
        try {
          return new Date(ts).toLocaleDateString("hi-IN",
            { day: "numeric", month: "short", year: "numeric" });
        } catch (e) { return ""; }
      }
      function escOff(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;",
                   '"': "&quot;", "'": "&#39;" }[c];
        });
      }
      function catOf(id) {
        try {
          for (var i = 0; i < CATEGORIES.length; i++)
            if (CATEGORIES[i].id === id) return CATEGORIES[i];
        } catch (e) {}
        return null;
      }
      function imgPaths(cat) {
        var out = {}, list = [];
        function add(v) {
          if (!v) return;
          if (Array.isArray(v)) { v.forEach(add); return; }
          if (typeof v === "string" && v && v.indexOf("data:") !== 0 &&
              !out[v]) { out[v] = 1; list.push(v); }
        }
        (cat && cat.questions || []).forEach(function (q) {
          if (!q) return;
          add(q.img); add(q.imgE); add(q.oi); add(q.oiE);
        });
        return list;
      }
      function cacheOne(cache, url) {
        return fetch(url).then(function (res) {
          if (!res || !res.ok) throw new Error("bad " + url);
          var forSize = res.clone ? res.clone() : res;
          var put = cache ? cache.put(url, res) : Promise.resolve();
          return Promise.resolve(put).then(function () {
            return forSize.blob ? forSize.blob() : null;
          }).then(function (b) { return b ? b.size : 0; });
        });
      }
      function savePack(testId, onProgress) {
        var cat = catOf(testId);
        if (!cat) return Promise.reject(new Error("test nahi mila"));
        var src = null;
        try { src = TB_SOURCES[cat.__src]; } catch (e) {}
        var page = location.pathname.split("/").pop() || "index.html";
        var urls = [page, "index.html", "manifest.webmanifest",
                    "assets/icon-192.png", "assets/icon-512.png"];
        if (src && src.file) urls.push(src.file);
        var seen = {};
        urls = urls.filter(function (u) {
          if (seen[u]) return false; seen[u] = 1; return true;
        });
        var cacheP = (window.caches && caches.open)
          ? caches.open(CACHE_NAME) : Promise.resolve(null);
        return cacheP.then(function (cache) {
          var bytes = 0, done = 0, imgs = [], imgOk = 0, imgFail = 0;
          function step(url) {
            return cacheOne(cache, url).then(function (n) {
              bytes += n; done++;
              if (onProgress) onProgress(done, urls.length + imgs.length);
            }).catch(function () {
              done++;
              if (onProgress) onProgress(done, urls.length + imgs.length);
            });
          }
          var chain = Promise.resolve();
          urls.forEach(function (u) {
            chain = chain.then(function () { return step(u); });
          });
          return chain.then(function () {
            return new Promise(function (resolve) {
              var doneFlag = false;
              function fin() {
                if (!doneFlag) { doneFlag = true; resolve(); }
              }
              /* dheema network: 12 sec baad tasveeron ke bina aage badho,
                 sahjna atke nahi */
              setTimeout(fin, 12000);
              try {
                if (typeof ensureTestData === "function")
                  ensureTestData(testId, fin);
                else fin();
              } catch (e) { fin(); }
            });
          }).then(function () {
            imgs = imgPaths(catOf(testId));
            var c2 = Promise.resolve();
            imgs.forEach(function (u) {
              c2 = c2.then(function () {
                return cacheOne(cache, u).then(function (n) {
                  bytes += n; imgOk++; done++;
                  if (onProgress) onProgress(done, urls.length + imgs.length);
                }).catch(function () {
                  imgFail++; done++;
                  if (onProgress) onProgress(done, urls.length + imgs.length);
                });
              });
            });
            return c2;
          }).then(function () {
            var m = metaGet();
            m[testId] = { name: cat.name || testId,
              src: cat.__src || "", file: src ? src.file : "",
              page: page, bytes: bytes, imgs: imgOk, imgFail: imgFail,
              at: Date.now() };
            metaSet(m);
            return m[testId];
          });
        });
      }
      function removePack(testId) {
        var m = metaGet(), pack = m[testId];
        delete m[testId]; metaSet(m);
        if (!pack || !pack.file || !window.caches || !caches.open)
          return Promise.resolve();
        var shared = Object.keys(m).some(function (k) {
          return m[k] && m[k].file === pack.file;
        });
        if (shared) return Promise.resolve();
        return caches.open(CACHE_NAME).then(function (cache) {
          return cache.delete(pack.file);
        }).catch(function () {});
      }
      window.erOfflineSave = savePack;
      window.erOfflineRemove = removePack;
      window.erOfflineMeta = metaGet;

      /* Instructions page par panel */
      function panelHtml(testId) {
        var pack = metaGet()[testId];
        if (pack) {
          return '<h2>📥 ऑफ़लाइन सहेजा है ✓</h2>' +
            '<p>यह टेस्ट बिना इंटरनेट भी खुलेगा। आकार: <b>' +
            fmtSize(pack.bytes) + '</b>' +
            (pack.imgs ? ' · तस्वीरें: <b>' + pack.imgs + '</b>' : '') +
            ' · सहेजा: ' + escOff(fmtDate(pack.at)) + '</p>' +
            '<button class="er-off-btn" type="button" data-er-off-open>मेरे ऑफ़लाइन टेस्ट</button>' +
            '<button class="er-off-btn-ghost" type="button" data-er-off-remove="' +
            escOff(testId) + '">हटाएँ</button>' +
            '<div class="er-off-status" data-er-off-status></div>';
        }
        return '<h2>📥 ऑफ़लाइन के लिए सहेजें</h2>' +
          '<p>इंटरनेट बंद होने पर भी यह टेस्ट देने के लिए अभी सहेज लें।</p>' +
          '<button class="er-off-btn" type="button" data-er-off-save="' +
          escOff(testId) + '">ऑफ़लाइन सहेजें</button>' +
          '<div class="er-off-status" data-er-off-status></div>';
      }
      function paintPanel() {
        var main = document.getElementById("instr-main");
        if (!main || !curTestId) return;
        var panel = main.querySelector(".er-off-panel");
        if (!panel) {
          panel = document.createElement("section");
          panel.className = "er-off-panel";
          panel.setAttribute("aria-label", "ऑफ़लाइन के लिए सहेजें");
          main.insertBefore(panel, main.firstChild);
        }
        var html = panelHtml(curTestId);
        if (panel.__erOffHtml !== html) {
          panel.__erOffHtml = html; panel.innerHTML = html;
        }
      }
      /* Test cards ke paas chhota button */
      function paintCardButtons() {
        var m = metaGet();
        document.querySelectorAll("[data-start]").forEach(function (btn) {
          var id = btn.getAttribute("data-start");
          if (!id || btn.id === "begin-test" ||
              btn.classList.contains("cat-card-main")) return;
          var next = btn.nextElementSibling;
          var dl = (next && next.hasAttribute &&
                    next.hasAttribute("data-er-off-dl")) ? next : null;
          if (!dl) {
            dl = document.createElement("button");
            dl.type = "button";
            dl.className = "er-off-dl";
            dl.setAttribute("data-er-off-dl", id);
            btn.parentNode.insertBefore(dl, btn.nextSibling);
          }
          var saved = !!m[id];
          dl.classList.toggle("is-saved", saved);
          var label = saved ? "✓ ऑफ़लाइन" : "📥 ऑफ़लाइन";
          if (dl.textContent !== label) dl.textContent = label;
          dl.title = saved ? "ऑफ़लाइन सहेजा है — हटाने के लिए दबाएँ"
                           : "ऑफ़लाइन के लिए सहेजें";
          dl.setAttribute("aria-label", dl.title);
        });
      }
      /* Home par compact card */
      function paintHomeCard() {
        var home = document.querySelector(".tb-home");
        if (!home) return;
        var m = metaGet(), n = Object.keys(m).length;
        var card = document.getElementById("er-offline-card");
        if (!card) {
          card = document.createElement("section");
          card.className = "tb-card";
          card.id = "er-offline-card";
          card.setAttribute("data-home-extra", "");
          var hub = document.getElementById("er-hub-card");
          if (hub && hub.parentNode)
            hub.parentNode.insertBefore(card, hub.nextSibling);
          else home.appendChild(card);
        }
        var total = Object.keys(m).reduce(function (s, k) {
          return s + (m[k].bytes || 0);
        }, 0);
        var cardHtml = '<h2>📥 मेरे ऑफ़लाइन टेस्ट' +
          (n ? ' — <span class="num">' + n + '</span>' : '') + '</h2>' +
          '<p>' + (n
            ? 'बिना इंटरनेट देने के लिए <b>' + n + '</b> टेस्ट सहेजे हैं (' +
              fmtSize(total) + ')।'
            : 'किसी टेस्ट के पास 📥 दबाकर उसे बिना इंटरनेट के लिए सहेज लें।') +
          '</p><button class="er-off-btn" type="button" data-er-off-open>' +
          'ऑफ़लाइन टेस्ट खोलें</button>';
        if (card.__erOffHtml !== cardHtml) {
          card.__erOffHtml = cardHtml; card.innerHTML = cardHtml;
        }
      }
      function paintAll() {
        try { paintPanel(); } catch (e) {}
        try { paintCardButtons(); } catch (e) {}
        try { paintHomeCard(); } catch (e) {}
      }
      /* "मेरे ऑफ़लाइन टेस्ट" page */
      function renderOfflinePage() {
        erSaveView({ v: "offline" });
        var app = document.getElementById("app");
        if (!app) return;
        var m = metaGet(), ids = Object.keys(m);
        ids.sort(function (a, b) { return (m[b].at || 0) - (m[a].at || 0); });
        var total = ids.reduce(function (s, k) {
          return s + (m[k].bytes || 0);
        }, 0);
        var rows = ids.map(function (id) {
          var p = m[id];
          return '<div class="er-off-row"><div><b>' + escOff(p.name) +
            '</b><br><span class="er-off-row-meta">आकार ' +
            fmtSize(p.bytes) +
            (p.imgs ? ' · तस्वीरें ' + p.imgs : '') +
            ' · सहेजा ' + escOff(fmtDate(p.at)) + '</span></div>' +
            '<div><button class="er-off-btn" type="button" data-start="' +
            escOff(id) + '">शुरू करें</button>' +
            '<button class="er-off-btn-ghost" type="button" data-er-off-remove="' +
            escOff(id) + '">हटाएँ</button></div></div>';
        }).join("");
        app.innerHTML = '<section class="tb-card" id="er-offline-page">' +
          '<h2>📥 मेरे ऑफ़लाइन टेस्ट</h2>' +
          '<p>' + (ids.length
            ? 'कुल <b>' + ids.length + '</b> टेस्ट · कुल आकार <b>' +
              fmtSize(total) + '</b>। इंटरनेट बंद हो तो भी ये टेस्ट खुलेंगे।'
            : 'अभी कोई टेस्ट ऑफ़लाइन सहेजा नहीं है। किसी टेस्ट के पास 📥 दबाकर सहेज लें।') +
          '</p><p class="er-off-row-meta" id="er-off-storage"></p>' +
          rows +
          '<p><button class="er-off-btn" type="button" data-er-off-back>← वापस</button>' +
          (ids.length
            ? '<button class="er-off-btn-ghost" type="button" data-er-off-clear>सब हटाएँ</button>'
            : '') + '</p></section>';
        window.scrollTo(0, 0);
        if (navigator.storage && navigator.storage.estimate) {
          navigator.storage.estimate().then(function (est) {
            var el = document.getElementById("er-off-storage");
            if (el && est && est.usage != null)
              el.textContent = "इस browser में साइट का कुल उपयोग: " +
                fmtSize(est.usage) +
                (est.quota ? " / " + fmtSize(est.quota) : "");
          }).catch(function () {});
        }
      }
      window.erOfflinePage = renderOfflinePage;

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var save = t.closest("[data-er-off-save]");
        var dl = t.closest("[data-er-off-dl]");
        var rem = t.closest("[data-er-off-remove]");
        if (t.closest("[data-er-off-open]")) { renderOfflinePage(); return; }
        if (t.closest("[data-er-off-back]")) {
          if (typeof renderHome === "function") renderHome();
          return;
        }
        if (t.closest("[data-er-off-clear]")) {
          var ids = Object.keys(metaGet());
          var chain = Promise.resolve();
          ids.forEach(function (id) {
            chain = chain.then(function () { return removePack(id); });
          });
          chain.then(function () { renderOfflinePage(); paintAll(); });
          return;
        }
        if (rem) {
          removePack(rem.getAttribute("data-er-off-remove")).then(function () {
            if (document.getElementById("er-offline-page"))
              renderOfflinePage();
            paintAll();
          });
          return;
        }
        var btn = save || dl;
        if (!btn || btn.disabled) return;
        var testId = btn.getAttribute("data-er-off-save") ||
                     btn.getAttribute("data-er-off-dl");
        if (dl && metaGet()[testId]) {
          removePack(testId).then(paintAll);
          return;
        }
        btn.disabled = true;
        var status = document.querySelector("[data-er-off-status]");
        if (status) status.textContent = "सहेजा जा रहा है…";
        if (dl) btn.textContent = "सहेजा जा रहा है…";
        savePack(testId, function (done, total) {
          if (status)
            status.textContent = "सहेजा जा रहा है… " + done + "/" + total;
        }).then(function (pack) {
          paintAll();
          var st = document.querySelector("[data-er-off-status]");
          if (st) st.textContent = "✓ सहेज लिया — " + fmtSize(pack.bytes) +
            (pack.imgFail ? " · " + pack.imgFail + " तस्वीरें नहीं आईं" : "");
        }).catch(function () {
          btn.disabled = false;
          paintAll();
          var st = document.querySelector("[data-er-off-status]");
          if (st) st.textContent =
            "सहेजा नहीं गया — इंटरनेट जाँचकर फिर दबाएँ।";
        });
      });

      /* current test yaad rakho (login flow nahi chheda) */
      try {
        if (typeof renderInstructions === "function" &&
            !renderInstructions.__erOffWrapped) {
          var orig = renderInstructions;
          var wrapped = function (testId) {
            curTestId = testId;
            var r = orig(testId);
            setTimeout(paintAll, 60);
            return r;
          };
          wrapped.__erOffWrapped = 1;
          renderInstructions = wrapped;
        }
      } catch (e) {}

      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () { queued = false; paintAll(); }, 80);
        }).observe(app, { childList: true, subtree: true });
      }
      paintAll();
    })();
    
/* er-offline-series: पूरी सूची ऑफ़लाइन सहेजें (12 Dec 2026) */
__erExtrasStyle("er-offseries-style", "\n      .er-offs-panel{border:2px dashed #0c7a43;border-radius:14px;padding:14px 16px;margin:14px 0;background:rgba(12,122,67,.06)}\n      .er-offs-panel h2{margin:0 0 6px;font-size:18px}\n      .er-offs-panel p{margin:0 0 10px}\n      .er-offs-btn{background:#0c7a43;color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-offs-btn[disabled]{opacity:.55;cursor:wait}\n      .er-offs-ghost{background:transparent;color:#b3261e;border:1.5px solid #b3261e;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-offs-bar{height:12px;border-radius:999px;background:rgba(128,128,128,.25);overflow:hidden;margin:8px 0}\n      .er-offs-bar i{display:block;height:100%;width:0;background:#0c7a43;transition:width .3s}\n      .er-offs-status{font-weight:700;margin-top:6px}\n    ");
    (function () {
      var ER_OFFSERIES = 1;
      window.ER_OFFSERIES = ER_OFFSERIES;
      var running = null; /* {panel, stop} */

      function meta() {
        try {
          return (typeof erOfflineMeta === "function")
            ? erOfflineMeta() : {};
        } catch (e) { return {}; }
      }
      function listIds(list) {
        var seen = {}, ids = [];
        list.querySelectorAll("[data-er-off-dl]").forEach(function (b) {
          var id = b.getAttribute("data-er-off-dl");
          if (id && !seen[id]) { seen[id] = 1; ids.push(id); }
        });
        return ids;
      }
      function panelHtml(ids) {
        var m = meta();
        var saved = ids.filter(function (id) { return !!m[id]; }).length;
        var left = ids.length - saved;
        var h = "<h2>📥 पूरी सूची ऑफ़लाइन सहेजें</h2><p>इस सूची के <b>" +
          ids.length + "</b> टेस्ट में से <b>" + saved +
          "</b> सहेजे हैं" +
          (left ? " — <b>" + left + "</b> बचे हैं। एक साथ सहेज लें, " +
                  "फिर बिना इंटरनेट भी ये टेस्ट खुलेंगे।"
                : " — सभी सहेजे हैं ✓") + "</p>";
        if (left) {
          if (left > 5)
            h += '<button class="er-offs-btn" type="button" ' +
              'data-er-offs-save="5">पहले 5 सहेजें</button>';
          if (left > 10)
            h += '<button class="er-offs-btn" type="button" ' +
              'data-er-offs-save="10">पहले 10 सहेजें</button>';
          h += '<button class="er-offs-btn" type="button" ' +
            'data-er-offs-save="0">सभी बचे हुए (' + left +
            ') सहेजें</button>';
        }
        if (saved)
          h += '<button class="er-offs-ghost" type="button" ' +
            'data-er-offs-remove>इस सूची के सहेजे हटाएँ (' + saved +
            ")</button>" +
            '<button class="er-offs-btn" type="button" ' +
            'data-er-off-open>मेरे ऑफ़लाइन टेस्ट</button>';
        h += '<div class="er-offs-bar" hidden><i></i></div>' +
          '<div class="er-offs-status" data-er-offs-status></div>';
        return h;
      }
      function paintPanels() {
        if (typeof erOfflineSave !== "function") return;
        document.querySelectorAll(".test-list").forEach(function (list) {
          var ids = listIds(list);
          var prev = list.previousElementSibling;
          var panel = (prev && prev.classList &&
                       prev.classList.contains("er-offs-panel"))
            ? prev : null;
          if (ids.length < 2) {
            if (panel && (!running || running.panel !== panel))
              panel.remove();
            return;
          }
          if (!panel) {
            panel = document.createElement("section");
            panel.className = "er-offs-panel";
            panel.setAttribute("aria-label", "पूरी सूची ऑफ़लाइन सहेजें");
            list.parentNode.insertBefore(panel, list);
          }
          if (running && running.panel === panel) return;
          var html = panelHtml(ids);
          if (panel.__erOffsHtml !== html) {
            panel.__erOffsHtml = html;
            panel.innerHTML = html;
          }
          panel.__erOffsIds = ids;
        });
      }
      function setStatus(panel, text, done, total) {
        var st = panel.querySelector("[data-er-offs-status]");
        if (st) st.textContent = text;
        var bar = panel.querySelector(".er-offs-bar");
        if (bar) {
          bar.hidden = !(total > 0);
          var fill = bar.querySelector("i");
          if (fill && total > 0)
            fill.style.width = Math.round(done * 100 / total) + "%";
        }
      }
      function saveMany(panel, limit) {
        var ids = panel.__erOffsIds || [];
        var m = meta();
        var todo = ids.filter(function (id) { return !m[id]; });
        if (limit > 0) todo = todo.slice(0, limit);
        if (!todo.length) { paintPanels(); return; }
        var state = { panel: panel, stop: false };
        running = state;
        panel.querySelectorAll("button").forEach(function (b) {
          b.disabled = true;
        });
        var stopBtn = document.createElement("button");
        stopBtn.type = "button";
        stopBtn.className = "er-offs-ghost";
        stopBtn.textContent = "रोकें";
        stopBtn.setAttribute("data-er-offs-stop", "");
        panel.appendChild(stopBtn);
        var done = 0, ok = 0, fail = 0;
        setStatus(panel, "सहेजा जा रहा है… 0/" + todo.length, 0,
                  todo.length);
        var chain = Promise.resolve();
        todo.forEach(function (id) {
          chain = chain.then(function () {
            if (state.stop) return null;
            return erOfflineSave(id).then(function () { ok++; })
              .catch(function () { fail++; })
              .then(function () {
                done++;
                setStatus(panel,
                  (state.stop ? "रोका गया — " : "सहेजा जा रहा है… ") +
                  done + "/" + todo.length +
                  (fail ? " · " + fail + " नहीं सहजे" : ""),
                  done, todo.length);
              });
          });
        });
        chain.then(function () {
          running = null;
          panel.__erOffsHtml = null;
          paintPanels();
          var left = (panel.__erOffsIds || []).filter(function (id) {
            return !meta()[id];
          }).length;
          setStatus(panel,
            (state.stop ? "रोका गया। " : "हो गया। ") +
            ok + " टेस्ट सहेजे" +
            (fail ? " · " + fail + " नहीं सहजे — इंटरनेट जाँचकर " +
                    "फिर दबाएँ" : "") +
            (left ? " · " + left + " बचे हैं" : " · सभी सहेजे हैं ✓"),
            todo.length, todo.length);
        });
      }
      function removeMany(panel) {
        var ids = (panel.__erOffsIds || []).filter(function (id) {
          return !!meta()[id];
        });
        if (!ids.length) { paintPanels(); return; }
        panel.querySelectorAll("button").forEach(function (b) {
          b.disabled = true;
        });
        setStatus(panel, "हटाया जा रहा है… 0/" + ids.length, 0,
                  ids.length);
        var done = 0, chain = Promise.resolve();
        ids.forEach(function (id) {
          chain = chain.then(function () {
            return erOfflineRemove(id).catch(function () {})
              .then(function () {
                done++;
                setStatus(panel,
                  "हटाया जा रहा है… " + done + "/" + ids.length,
                  done, ids.length);
              });
          });
        });
        chain.then(function () {
          panel.__erOffsHtml = null;
          paintPanels();
          setStatus(panel, ids.length + " टेस्ट हटाए गए।",
                    ids.length, ids.length);
        });
      }
      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-er-offs-stop]")) {
          if (running) running.stop = true;
          return;
        }
        var save = t.closest("[data-er-offs-save]");
        if (save && !save.disabled && !running) {
          var panel = save.closest(".er-offs-panel");
          if (panel)
            saveMany(panel,
                     parseInt(save.getAttribute("data-er-offs-save"),
                              10) || 0);
          return;
        }
        var rem = t.closest("[data-er-offs-remove]");
        if (rem && !rem.disabled && !running) {
          var p2 = rem.closest(".er-offs-panel");
          if (p2) removeMany(p2);
        }
      });
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () {
            queued = false;
            try { paintPanels(); } catch (e) {}
          }, 120);
        }).observe(app, { childList: true, subtree: true });
      }
      try { paintPanels(); } catch (e) {}
    })();
    
/* er-offline-size: ऑफ़लाइन आकार-अनुमान और भंडारण प्रबंधक (12 Dec 2026) */
__erExtrasStyle("er-offsize-style", "\n      .er-os-btn{background:transparent;color:#0c7a43;border:1.5px solid #0c7a43;border-radius:999px;padding:10px 16px;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;margin:0 8px 8px 0}\n      .er-os-btn[disabled]{opacity:.55;cursor:wait}\n      .er-os-btn.is-on{background:#0c7a43;color:#fff}\n      .er-os-info{font-weight:700;margin:4px 0 8px}\n      .er-os-warn{color:#b3261e;font-weight:700;margin:4px 0 8px}\n      .er-os-bar{height:12px;border-radius:999px;background:rgba(128,128,128,.25);overflow:hidden;margin:8px 0}\n      .er-os-bar i{display:block;height:100%;width:0;background:#0c7a43;transition:width .3s}\n      .er-os-bar i.is-full{background:#b3261e}\n      .er-os-tools{margin:10px 0}\n    ");
    (function () {
      var ER_OFFSIZE = 1;
      window.ER_OFFSIZE = ER_OFFSIZE;
      var SIZE_KEY = "erOffSizeCache";

      function meta() {
        try {
          return (typeof erOfflineMeta === "function")
            ? erOfflineMeta() : {};
        } catch (e) { return {}; }
      }
      function fmt(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024 * 1024)
          return Math.max(1, Math.round(bytes / 1024)) + " KB";
        if (bytes < 1024 * 1024 * 1024)
          return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
      }
      function sizeCache() {
        try {
          return JSON.parse(localStorage.getItem(SIZE_KEY) || "{}") || {};
        } catch (e) { return {}; }
      }
      function fileOf(id) {
        try {
          for (var i = 0; i < CATEGORIES.length; i++) {
            if (CATEGORIES[i].id === id) {
              var src = TB_SOURCES[CATEGORIES[i].__src];
              return src && src.file ? src.file : null;
            }
          }
        } catch (e) {}
        return null;
      }
      function headSize(file, cache) {
        if (cache[file]) return Promise.resolve(cache[file]);
        return fetch(file, { method: "HEAD" }).then(function (res) {
          var n = 0;
          try {
            n = parseInt(res.headers.get("content-length"), 10) || 0;
          } catch (e) {}
          if (n > 0) cache[file] = n;
          return n;
        }).catch(function () { return 0; });
      }
      function freeSpace() {
        if (navigator.storage && navigator.storage.estimate)
          return navigator.storage.estimate().then(function (est) {
            if (!est || !est.quota) return null;
            return { usage: est.usage || 0, quota: est.quota,
                     free: Math.max(0, est.quota - (est.usage || 0)) };
          }).catch(function () { return null; });
        return Promise.resolve(null);
      }
      /* ids ke bache hue teston ka anumaan: shared data-file ek baar */
      function estimate(ids) {
        var m = meta();
        var left = ids.filter(function (id) { return !m[id]; });
        var files = {}, list = [];
        left.forEach(function (id) {
          var f = fileOf(id);
          if (f && !files[f]) { files[f] = 1; list.push(f); }
        });
        var cache = sizeCache(), total = 0, known = 0;
        var chain = Promise.resolve();
        list.forEach(function (f) {
          chain = chain.then(function () {
            return headSize(f, cache).then(function (n) {
              if (n > 0) { total += n; known++; }
            });
          });
        });
        return chain.then(function () {
          try {
            localStorage.setItem(SIZE_KEY, JSON.stringify(cache));
          } catch (e) {}
          return freeSpace().then(function (sp) {
            return { left: left.length, files: list.length,
                     known: known, bytes: total, space: sp };
          });
        });
      }
      function estimateText(r) {
        if (!r.left) return "सभी टेस्ट सहेजे हैं ✓";
        var t = "अनुमानित आकार: लगभग " + fmt(r.bytes) +
          " (" + r.left + " टेस्ट" +
          (r.files && r.files !== r.left
            ? ", " + r.files + " डेटा फ़ाइल" : "") +
          ")। तस्वीरों से थोड़ा और बढ़ सकता है।";
        if (r.known < r.files)
          t += " कुछ फ़ाइलों का आकार नहीं मिल पाया, असली आकार इससे ज़्यादा हो सकता है।";
        if (r.space)
          t += " इस ब्राउज़र में खाली जगह: लगभग " + fmt(r.space.free) + "।";
        return t;
      }
      function isTight(r) {
        return !!(r.space && r.bytes > 0 && r.bytes > r.space.free * 0.9);
      }

      /* suchi panel aur ek-test panel par aakaar button */
      function paintSizeButtons() {
        document.querySelectorAll(".er-offs-panel").forEach(function (panel) {
          if (panel.querySelector("[data-er-os-check]")) return;
          if (!panel.querySelector("[data-er-offs-save]")) return;
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-os-btn";
          b.setAttribute("data-er-os-check", "series");
          b.textContent = "📏 आकार जाँचें";
          var info = document.createElement("div");
          info.setAttribute("data-er-os-info", "");
          panel.appendChild(b); panel.appendChild(info);
        });
        document.querySelectorAll(".er-off-panel").forEach(function (panel) {
          var save = panel.querySelector("[data-er-off-save]");
          if (!save || panel.querySelector("[data-er-os-check]")) return;
          var b = document.createElement("button");
          b.type = "button"; b.className = "er-os-btn";
          b.setAttribute("data-er-os-check",
                         save.getAttribute("data-er-off-save"));
          b.textContent = "📏 आकार जाँचें";
          var info = document.createElement("div");
          info.setAttribute("data-er-os-info", "");
          panel.appendChild(b); panel.appendChild(info);
        });
      }
      function runCheck(btn) {
        var panel = btn.closest(".er-offs-panel, .er-off-panel");
        if (!panel) return;
        var info = panel.querySelector("[data-er-os-info]");
        var ids;
        if (btn.getAttribute("data-er-os-check") === "series") {
          ids = panel.__erOffsIds || [];
          if (!ids.length) {
            var list = panel.nextElementSibling, seen = {};
            ids = [];
            if (list) list.querySelectorAll("[data-er-off-dl]")
              .forEach(function (x) {
                var id = x.getAttribute("data-er-off-dl");
                if (id && !seen[id]) { seen[id] = 1; ids.push(id); }
              });
          }
        } else {
          ids = [btn.getAttribute("data-er-os-check")];
        }
        btn.disabled = true;
        if (info) { info.className = "er-os-info";
                    info.textContent = "आकार नापा जा रहा है…"; }
        estimate(ids).then(function (r) {
          btn.disabled = false;
          if (!info) return;
          info.className = isTight(r) ? "er-os-warn" : "er-os-info";
          info.textContent = estimateText(r) + (isTight(r)
            ? " ⚠ जगह कम है — पहले कुछ पुराने ऑफ़लाइन टेस्ट हटा लें, या पहले 5 ही सहेजें।"
            : "");
        }).catch(function () {
          btn.disabled = false;
          if (info) { info.className = "er-os-warn";
            info.textContent = "आकार नहीं नापा जा सका — इंटरनेट जाँचकर फिर दबाएँ।"; }
        });
      }

      /* "मेरे ऑफ़लाइन टेस्ट" page: bhandaaran-patti + kram + samooh hatana */
      function rowId(row) {
        var b = row.querySelector("[data-start]");
        return b ? b.getAttribute("data-start") : null;
      }
      function paintManager() {
        var page = document.getElementById("er-offline-page");
        if (!page || page.querySelector("[data-er-os-tools]")) return;
        var rows = page.querySelectorAll(".er-off-row");
        if (!rows.length) return;
        var tools = document.createElement("div");
        tools.className = "er-os-tools";
        tools.setAttribute("data-er-os-tools", "");
        var h = '<div class="er-os-bar" data-er-os-bar hidden><i></i></div>' +
          '<div class="er-os-info" data-er-os-space></div>' +
          '<div><b>क्रम:</b> ' +
          '<button class="er-os-btn is-on" type="button" data-er-os-sort="new">नए पहले</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="old">पुराने पहले</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="big">बड़े पहले</button>' +
          '<button class="er-os-btn" type="button" data-er-os-sort="small">छोटे पहले</button></div>';
        if (rows.length > 5)
          h += '<div><button class="er-os-btn" type="button" ' +
            'data-er-os-bulk="old">सबसे पुराने 5 हटाएँ</button>' +
            '<button class="er-os-btn" type="button" ' +
            'data-er-os-bulk="big">सबसे बड़े 5 हटाएँ</button></div>';
        h += '<div class="er-os-info" data-er-os-status></div>';
        tools.innerHTML = h;
        var first = rows[0];
        first.parentNode.insertBefore(tools, first);
        freeSpace().then(function (sp) {
          var bar = tools.querySelector("[data-er-os-bar]");
          var txt = tools.querySelector("[data-er-os-space]");
          if (!sp || !bar || !txt) return;
          var pct = Math.min(100, Math.round(sp.usage * 100 / sp.quota));
          bar.hidden = false;
          var fill = bar.querySelector("i");
          fill.style.width = pct + "%";
          if (pct >= 90) fill.className = "is-full";
          txt.textContent = "इस ब्राउज़र की जगह: " + fmt(sp.usage) +
            " भरी / " + fmt(sp.quota) + " कुल (" + pct +
            "%) · खाली लगभग " + fmt(sp.free) + "।";
          if (pct >= 90) txt.className = "er-os-warn";
        });
      }
      function sortRows(mode, btn) {
        var page = document.getElementById("er-offline-page");
        if (!page) return;
        var m = meta();
        var rows = Array.prototype.slice.call(
          page.querySelectorAll(".er-off-row"));
        rows.sort(function (a, b) {
          var pa = m[rowId(a)] || {}, pb = m[rowId(b)] || {};
          if (mode === "old") return (pa.at || 0) - (pb.at || 0);
          if (mode === "big") return (pb.bytes || 0) - (pa.bytes || 0);
          if (mode === "small") return (pa.bytes || 0) - (pb.bytes || 0);
          return (pb.at || 0) - (pa.at || 0);
        });
        rows.forEach(function (r) { r.parentNode.appendChild(r); });
        page.querySelectorAll("[data-er-os-sort]").forEach(function (x) {
          x.classList.toggle("is-on", x === btn);
        });
      }
      function bulkRemove(mode, btn) {
        var page = document.getElementById("er-offline-page");
        if (!page || typeof erOfflineRemove !== "function") return;
        var m = meta();
        var ids = Object.keys(m);
        ids.sort(function (a, b) {
          return mode === "big"
            ? (m[b].bytes || 0) - (m[a].bytes || 0)
            : (m[a].at || 0) - (m[b].at || 0);
        });
        var todo = ids.slice(0, 5);
        if (!todo.length) return;
        var freed = todo.reduce(function (s, id) {
          return s + (m[id].bytes || 0);
        }, 0);
        if (!window.confirm(todo.length + " टेस्ट हटाएँ? लगभग " +
                            fmt(freed) + " जगह खाली होगी।")) return;
        btn.disabled = true;
        var chain = Promise.resolve();
        todo.forEach(function (id) {
          chain = chain.then(function () {
            return erOfflineRemove(id).catch(function () {});
          });
        });
        chain.then(function () {
          todo.forEach(function (id) {
            page.querySelectorAll(".er-off-row").forEach(function (r) {
              if (rowId(r) === id) r.remove();
            });
          });
          var left = meta(), n = Object.keys(left).length;
          var total = Object.keys(left).reduce(function (s, k) {
            return s + (left[k].bytes || 0);
          }, 0);
          var head = page.querySelector("p");
          if (head) head.innerHTML = n
            ? "कुल <b>" + n + "</b> टेस्ट · कुल आकार <b>" + fmt(total) +
              "</b>। इंटरनेट बंद हो तो भी ये टेस्ट खुलेंगे।"
            : "अभी कोई टेस्ट ऑफ़लाइन सहेजा नहीं है।";
          var st = page.querySelector("[data-er-os-status]");
          if (st) st.textContent = todo.length + " टेस्ट हटाए गए · लगभग " +
            fmt(freed) + " जगह खाली हुई।";
          btn.disabled = false;
        });
      }

      document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var chk = t.closest("[data-er-os-check]");
        if (chk && !chk.disabled) { runCheck(chk); return; }
        var srt = t.closest("[data-er-os-sort]");
        if (srt) { sortRows(srt.getAttribute("data-er-os-sort"), srt); return; }
        var blk = t.closest("[data-er-os-bulk]");
        if (blk && !blk.disabled)
          bulkRemove(blk.getAttribute("data-er-os-bulk"), blk);
      });
      function paintAll() {
        try { paintSizeButtons(); } catch (e) {}
        try { paintManager(); } catch (e) {}
      }
      var app = document.getElementById("app");
      if (app && window.MutationObserver) {
        var queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () { queued = false; paintAll(); }, 150);
        }).observe(app, { childList: true, subtree: true });
      }
      paintAll();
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
