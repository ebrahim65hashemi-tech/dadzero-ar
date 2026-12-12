/* DADZERO AR: offline cache for the installable page.
   - the page itself: from the network, so an update shows at once; the saved copy answers when the network
     fails or takes longer than 3 seconds
   - everything else on this site (viewer code, models, pictures): the saved copy at once, refreshed in the
     background for next time. index.html asks for viewer.js with a version (?v=N), so a new page never
     runs with an old viewer.
   Change CACHE to throw every saved file away. */
const CACHE = "dadzero-ar-1";

self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* the page lists what it loaded before this worker took over, so the first visit is saved too */
self.addEventListener("message", (e) => {
  const list = e.data && e.data.keep;
  if (!Array.isArray(list)) { return; }
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(list.filter((u) => typeof u === "string" && new URL(u, location.href).origin === location.origin).map((u) =>
    cache.match(u).then((hit) => hit || fetch(u).then((res) => { if (res.ok) { return cache.put(u, res); } }).catch(() => {}))))));
});

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range")) { return; }
  if (req.mode === "navigate") {
    const key = url.origin + url.pathname;
    e.respondWith(caches.open(CACHE).then((cache) => {
      const saved = cache.match(key);
      const net = fetch(req).then((res) => { if (res.ok) { cache.put(key, res.clone()); } return res; });
      e.waitUntil(net.catch(() => {}));
      const late = new Promise((ok) => setTimeout(ok, 3000)).then(() => saved).then((hit) => hit || net);
      return Promise.race([net, late]).catch(() => saved.then((hit) => hit || Response.error()));
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then((cache) => cache.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok) { cache.put(req, res.clone()); } return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })));
});
