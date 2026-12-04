/* Offline support: always try the network first so updates show up, fall back to the saved copy. */
const CACHE = 'speller-arcade-v2';
const FILES = ['./', 'index.html', 'css/style.css', 'js/words.js', 'js/engine.js', 'js/net.js', 'js/team.js', 'js/hub.js',
  'js/games/sillystring.js', 'js/games/crashdash.js', 'js/games/treasuredig.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
