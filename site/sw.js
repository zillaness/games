/**
 * @file sw.js (fixed name: installed copies look for it at this address)
 * @version 1.0
 * @author Sam Cao
 * @created 2026-12-28
 * @lastUpdated 2026-12-28
 * @description Lets a single-page game on the site open offline. Newest version first, saved copy when the network is gone or slow.
 * @aiUpdate Update @lastUpdated and @version. Keep the file name. Append changelog at bottom.
 */
// Nothing here names the game, so the same file works in any game's folder. All games share one origin, so the cache is named after the folder.
const NAME = 'game ' + self.registration.scope;
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const SLOW = 4000;

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const q = e.request, page = q.mode === 'navigate';
  if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  const key = page ? './' : q;
  const net = fetch(q.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(NAME)).put(key, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(NAME)).match(key);
    if (!saved) return net;
    const late = new Promise(ok => setTimeout(ok, SLOW, saved));
    return Promise.race([net.then(r => (r.ok ? r : saved), () => saved), late]);
  })());
});

/** CHANGELOG
 * v1.0 (2026-12-28): Initial release.
 */
