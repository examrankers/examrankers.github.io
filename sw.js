/* ExamRankers offline worker.
   Page/asset: cache se turant, peeche taaza copy (stale-while-
   revalidate). Sirf sahi (ok) jawab cache hota hai — 404 ya
   galti wala page cache mein nahi jaata. Runtime cache seemit
   hai (purani filein apne aap hat-ti hain, zaroori shell aur
   offline pack kabhi nahi). Admin page aur sw.js kabhi cache
   se nahi milte. Cross-origin (Google login/fonts) kabhi
   cache nahi. */
var CACHE = "examrankers-v971";
var OFFLINE_CACHE = "examrankers-v1";
var MAX_ENTRIES = 450;
/* Speed (12 Dec 2026): precache sirf pehle page ki zaroori filein.
   Abhyaas/test/tools/English filein jab khulti hain tabhi download
   hoti hain aur fetch handler unhe cache mein rakh deta hai —
   pehli baar aane par ~1.3 MB kam download. */
/* Speed (20 Dec 2026): shell aur chhota — icon-192 (36KB, sirf
   install par kaam), app-lazy/extras-lazy/home-search precache
   se bahar; ye jab khulte hain tab fetch handler cache kar
   deta hai. Har version bump par phone ko kam download. */
var SHELL = ["./", "index.html", "manifest.webmanifest",
             "assets/logo-mark.webp",
             "assets/app.css", "assets/home.css", "assets/app.js",
             "assets/test.css", "assets/player-shared.js",
             "assets/test-ui.js", "assets/section-tools.js",
             "assets/page-data/index.js"];
var SHELL_PATHS = {};
SHELL.forEach(function (u) {
  SHELL_PATHS[new URL(u, self.location.href).pathname] = 1;
});
/* er-m1655: baad wali CSS cache se na hate (offline dusra page bhi sajaa rahe) */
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
    /* jagah bhari ho to purani filein hata kar ek baar phir */
    return trimCache(200).then(function () {
      return caches.open(CACHE).then(function (c) {
        return c.put(url, second);
      });
    }).catch(function () {});
  });
}
self.addEventListener("install", function (e) {
  /* ek file fail ho to baaki shell phir bhi cache ho jaye —
     addAll ki tarah poora install nahi girta */
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      /* 18 Dec 2026: purane cache se copy karne par naya version
         bhi purana sidebar/design le aata tha (Amarjeet ke phone
         par Offline Test nahi dikha). Shell hamesha taaza
         network se aayegi; fail ho to woh file fetch handler
         baad mein cache kar lega. */
      /* Speed (20 Dec 2026): "reload" har bump par poora shell
         dobara download karata tha (phone dheema). "no-cache"
         server se ETag mila kar sirf badli file laata hai,
         baaki 304 par HTTP cache wali sahi copy milti hai —
         purana design cache se copy nahi hota, har file
         server se jaanchi jaati hai. */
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
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* range wala jawab cache mein nahi jaata, admin page aur
     worker file hamesha taaza network se */
  if (req.headers.get("range")) return;
  if (url.pathname.endsWith("/sw.js") ||
      url.pathname.endsWith("/admin-login.html")) return;
  var isAsset = url.pathname.endsWith(".js") ||
                url.pathname.endsWith(".css");
  if (isAsset) {
    /* Speed (18 Dec 2026): JS/CSS cache se turant, peeche server
       se taaza copy (stale-while-revalidate). Pehle har file har
       baar network se aati thi — exam khulne mein der hoti thi.
       Naya version agle khulne par dikhta hai; page (HTML)
       hamesha taaza network se aata hai. */
    /* 18 Dec 2026: pehle cache se purani JS milti thi, nayi
       peeche aati thi — phone par naya sidebar ek khulna late
       dikhta tha. Ab network-first: taaza file usi khulne par;
       network 3 second se dheema ho ya band ho to cache wali
       copy, taaki speed/offline na toote. */
    /* Speed (20 Dec 2026): JS/CSS cache se turant, peeche
       server se taaza copy (stale-while-revalidate). Pehle
       network-first tha — dheeme phone par har file network
       ka intezaar karti thi, test load nahi hota tha.
       Naya version phir bhi usi khulne par aata hai: naya
       worker install mein shell server se jaanch kar laata
       hai, phir controllerchange par page ek baar reload
       hota hai (extras.js) aur nayi filein naye cache se
       milti hain. */
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
        putSafe(req.url.split("?")[0], res);
        return res;
      });
      if (hit) { net.catch(function () {}); return hit; }
      return net;
    }));
    return;
  }
  var isPage = req.mode === "navigate" || url.pathname.endsWith(".html") ||
               url.pathname.endsWith("/");
  if (isPage) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
      /* Speed (20 Dec 2026): page cache se turant, peeche taaza
         copy (stale-while-revalidate) — dobara khulne par phone
         network ka intezaar nahi karta. Naya version aane par
         naya worker install mein shell jaanch kar laata hai aur
         controllerchange par page ek baar reload hota hai, isliye
         purana design atka nahi rehta. Pehli baar (cache khaali)
         network se hi aayega. */
      var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
        putSafe(req.url.split("?")[0], res);
        return res;
      }).catch(function () {
        if (hit) return hit;
        return caches.match("index.html", { ignoreSearch: true })
          .then(function (home) {
            return home || new Response(
              "इंटरनेट नहीं है — connection आने पर फिर खोलो।",
              { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
          });
      });
      if (hit) { net.catch(function () {}); return hit; }
      return net;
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
