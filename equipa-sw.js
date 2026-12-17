// Staff version (equipa.html): opens without internet. Newest version from the web when there is one.
const CACHE = "rb-equipa-1";
const FILES = ["equipa.html", "equipa.webmanifest", "jsQR.js", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith("rb-equipa-") && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = () => cache.match(e.request, { ignoreSearch: true });
    const web = fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) cache.put(url.origin + url.pathname, r.clone()); return r; });
    web.catch(() => {});
    const slow = new Promise((res) => setTimeout(res, 3000));   // weak signal: don't wait long
    try { return (await Promise.race([web, slow])) || (await cached()) || (await web); }
    catch { return (await cached()) || Response.error(); }
  })());
});
