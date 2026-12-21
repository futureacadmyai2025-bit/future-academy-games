/* Service Worker — كاش المنصة للعمل دون اتصال بعد أول زيارة */
var CACHE = "fa-games-v8";
var CORE = [
  "./", "index.html", "icon.svg", "manifest.webmanifest",
  "assets/css/app.css",
  "assets/js/config.js",
  "assets/js/data/data-math.js",
  "assets/js/data/data-math-completion.js",
  "assets/js/data/data-subjects.js",
  "assets/js/data/data-higher.js",
  "assets/js/data/data-discover.js",
  "assets/js/data/bank-arabic.js",
  "assets/js/data/bank-english.js",
  "assets/js/data/bank-science.js",
  "assets/js/data/bank-social.js",
  "assets/js/data/bank-math.js",
  "assets/js/data/data-lifeskills.js",
  "assets/js/data/data-finals.js",
  "assets/js/data/data-activities.js",
  "assets/js/app.js",
  "games/adventure-g1.html",
  "games/adventure-g2.html",
  "games/adventure-g3.html",
  "games/adventure-g4.html",
  "games/adventure-g5.html",
  "games/adventure-g6.html"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return fetch(u).then(function (r) { if (r.ok) return c.put(u, r.clone()); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  var isMainCode = url.pathname.endsWith("app.js") || url.pathname.endsWith("index.html") || url.pathname.endsWith("/");
  if (isMainCode) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
        return res;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      var network = fetch(e.request).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
