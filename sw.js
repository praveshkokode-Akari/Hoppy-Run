// Hoppy Run offline helper. Always asks the network first, so players get the newest game.
// The saved copy is only used when there is no internet.
const C = 'hoppy-run-v27';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const upgraded = keys.some(k => k !== C);
    for (const k of keys) if (k !== C) await caches.delete(k);
    await self.clients.claim();
    if (upgraded) { const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(c => { try { c.navigate(c.url); } catch (e) {} }); }
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res && res.ok) { const c2 = res.clone(); caches.open(C).then(c => c.put(e.request, c2)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
