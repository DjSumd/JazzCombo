/* Service worker: makes the app (shell, scores, lessons, images) work
   offline after the first visit. Strategy is stale-while-revalidate: serve
   from cache instantly, refresh the cache from the network in the
   background, so students always have something and updates arrive on the
   next open. Audio is left to the network: it is hundreds of megabytes and
   the app already shows a friendly note when a recording is unavailable. */

var CACHE = "combo2-v1";

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(["./", "./index.html", "./manifest.json"]);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.indexOf("/audio/") !== -1) return; /* network only */

  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(e.request).then(function (hit) {
        var fetched = fetch(e.request).then(function (res) {
          if (res && res.ok) c.put(e.request, res.clone());
          return res;
        }).catch(function () { return hit; });
        return hit || fetched;
      });
    })
  );
});
