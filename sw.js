/* Emberpath offline helper. Keep this file in the same folder as index.html. */
const CACHE = 'emberpath';
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  // Fresh copy when online, saved copy when offline or the network is too slow.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match('./');
    const net = fetch(e.request).then(r => { if (r.ok) cache.put('./', r.clone()); return r; });
    if (!saved) return net;
    net.catch(() => {});
    const slow = new Promise(r => setTimeout(() => r(saved), 3000));
    return Promise.race([net.catch(() => saved), slow]);
  })());
});
