/* Mon cahier de CE1 : mise en mémoire pour un usage sans connexion.
   Changer le numéro de version ci-dessous à chaque nouvelle version du cahier. */
const CACHE = "cahier-ce1-v9";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "paw.webp"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* On répond tout de suite avec la copie en mémoire, et on la rafraîchit en arrière-plan
   quand il y a du réseau : une nouvelle version apparaît à l'ouverture suivante. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, {ignoreSearch: true});
    const fresh = fetch(e.request).then(r => { if (r && r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return cached || (await fresh) || (await cache.match("index.html")) || Response.error();
  }));
});
