/* ExamRankers PWA install button (13 Dec 2026): extras.js se
   alag — sirf beforeinstallprompt aane par lazy-load hota hai.
   Stub ne pehla event __erInstallSeed mein yaad rakha hota hai,
   isliye load hote hi button dikh jata hai. Naya install
   sudhaar yahin karo, extras.js mein nahi. */
(function () {
  if (window.__erPwaInstall) return;
  window.__erPwaInstall = 1;
  var deferred = window.__erInstallSeed || null;
  function el(tag, id, css, text) {
    var n = document.createElement(tag);
    n.id = id; n.style.cssText = css; if (text) n.textContent = text;
    document.body.appendChild(n); return n;
  }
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
      if (deferred && !standalone) btn.style.display = "block";
})();
