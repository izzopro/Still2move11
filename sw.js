/* Offline support: always try the network first so updates show up, fall back to the saved copy. */
importScripts('js/voice-list.js');
const CACHE = 'speller-arcade-v3';
const FILES = ['./', 'index.html', 'css/style.css', 'js/words.js', 'js/voice-list.js', 'js/engine.js', 'js/net.js', 'js/team.js', 'js/hub.js',
  'js/games/sillystring.js', 'js/games/crashdash.js', 'js/games/treasuredig.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
/* The recorded words are saved one by one, so a single missing file can never stop the game from installing. */
function saveVoices(c) {
  const queue = self.VOICE_WORDS.map((w) => 'voice/' + w + '.mp3');
  const next = () => { const f = queue.shift(); return f ? c.add(f).catch(() => {}).then(next) : null; };
  return Promise.all([next(), next(), next(), next()]);
}
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES).then(() => saveVoices(c))).then(() => self.skipWaiting()));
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
