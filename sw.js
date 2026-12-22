// Rebenreich 2: Spiel auch ohne Internet starten. Immer zuerst die neueste Version holen.
// Eigener Cache-Name; beim Aufraeumen nur eigene alte Caches loeschen (die alte Seite liegt auf derselben Adresse).
const PREFIX = 'rebenreich2-';
const CACHE = PREFIX + 'v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const eigen = url.origin === location.origin && url.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (!eigen && !e.request.url.includes('fonts.g')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(m => m || caches.match('./index.html', { cacheName: CACHE })))
  );
});
