/* Dear Moment — PWA shell cache (network first, cache fallback) */
var CACHE = "dear-moment-v12";
var CORE = ["./", "./index.html", "./style.css", "./assets/app.js", "./assets/i18n.js", "./assets/i18n-dm.js", "./assets/pay-config.js", "./manifest.json", "./images/sample-a.jpg", "./images/sample-b.jpg", "./images/favicon.svg", "./images/icon-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* 영상·음성은 브라우저가 Range(부분) 요청으로 직접 받도록 둔다.
     부분 응답을 캐시에 넣으면 다음 재생 때 어긋난 조각을 돌려줘 재생이 깨진다. */
  if (req.headers.get("range") || /\.(mp4|mp3|m4a|wav)$/i.test(url.pathname)) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match("./index.html"); }) })
  );
});
