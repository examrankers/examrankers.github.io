/* ExamRankers offline worker v972 (26 Dec 2026).
   HTML network-first chhote timeout ke saath — naya version usi
   khulne par, dheema/band net ho to cache wali copy.
   Version wale asset (?v=972) cache-first exact — purana cache
   istemal hi nahi hota. Bina version wale asset cache se turant,
   peeche taaza copy. Admin page aur sw.js kabhi cache se nahi.
   Cross-origin kabhi cache nahi. */
var CACHE = "examrankers-v972";
var OFFLINE_CACHE = "examrankers-v1";
var MAX_ENTRIES = 450;
var SHELL = ["./", "index.html", "manifest.webmanifest",
             "assets/logo-mark.webp",
             "assets/app.css?v=972", "assets/home.css?v=972",
             "assets/app.js?v=972",
             "assets/test.css?v=972", "assets/player-shared.js?v=972",
             "assets/test-ui.js?v=972", "assets/section-tools.js?v=972",
             "assets/streak-weak.js?v=972",
             "assets/page-data/index.js"];
var SHELL_PATHS = {};
SHELL.forEach(function (u) {
  SHELL_PATHS[new URL(u, self.location.href).pathname] = 1;
});
["assets/app-deferred.css", "assets/home-deferred.css", "assets/test-deferred.css"].forEach(function (u) {
  SHELL_PATHS[new URL(u, self.location.href).pathname] = 1;
});
var putCount = 0;
function trimCache(limit) {
  return caches.open(CACHE).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= limit) return null;
      var extra = keys.length - limit, chain = Promise.resolve();
      keys.forEach(function (key) {
        if (extra <= 0) return;
        if (SHELL_PATHS[new URL(key.url).pathname]) return;
        extra--;
        chain = chain.then(function () { return c.delete(key); });
      });
      return chain;
    });
  }).catch(function () {});
}
function putSafe(url, res) {
  if (!res || !res.ok) return Promise.resolve();
  var first = res.clone(), second = res.clone();
  return caches.open(CACHE).then(function (c) {
    return c.put(url, first);
  }).then(function () {
    putCount++;
    if (putCount % 40 === 0) return trimCache(MAX_ENTRIES);
    return null;
  }).catch(function () {
    return trimCache(200).then(function () {
      return caches.open(CACHE).then(function (c) {
        return c.put(url, second);
      });
    }).catch(function () {});
  });
}
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return fetch(u, { cache: "no-cache" }).then(function (res) {
        if (res && res.ok) return c.put(u, res);
        return null;
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return (k === CACHE || k === OFFLINE_CACHE)
        ? null : caches.delete(k);
    }));
  }).then(function () { return trimCache(MAX_ENTRIES); })
    .then(function () { return self.clients.claim(); }));
});
function netFirst(req, timeoutMs, cacheKey) {
  return caches.match(cacheKey || req, { ignoreSearch: !cacheKey }).then(function (hit) {
    var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
      putSafe(cacheKey || req.url, res);
      return res;
    });
    if (!hit) return net;
    return Promise.race([
      net,
      new Promise(function (resolve) {
        setTimeout(function () { resolve(hit); }, timeoutMs);
      })
    ]).catch(function () { return hit; });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.get("range")) return;
  if (url.pathname.endsWith("/sw.js") ||
      url.pathname.endsWith("/admin-login.html")) return;
  var isAsset = url.pathname.endsWith(".js") ||
                url.pathname.endsWith(".css");
  if (isAsset) {
    if (url.search.indexOf("v=") >= 0) {
      /* version wala asset: exact cache, purana version kabhi nahi */
      e.respondWith(caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
          putSafe(req.url, res);
          return res;
        });
      }));
    } else {
      e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
        var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
          putSafe(req.url, res);
          return res;
        });
        if (hit) { net.catch(function () {}); return hit; }
        return net;
      }));
    }
    return;
  }
  var isPage = req.mode === "navigate" || url.pathname.endsWith(".html") ||
               url.pathname.endsWith("/");
  if (isPage) {
    /* HTML network-first, 2.5s timeout par cache */
    e.respondWith(netFirst(req, 2500, url.origin + url.pathname).catch(function () {
      return caches.match("index.html", { ignoreSearch: true })
        .then(function (home) {
          return home || new Response(
            "इंटरनेट नहीं है — connection आने पर फिर खोलो।",
            { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      putSafe(req.url, res);
      return res;
    }).catch(function () {
      return hit || new Response("", { status: 504 });
    });
    return hit || net;
  }));
});
