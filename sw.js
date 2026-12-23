/* Kovalent - keeps a copy of the game so it also works offline. MIT license.
 * The network always comes first, so a new version shows up as soon as it is published.
 */
const CACHE = 'kovalent';
const FILES = [
  './', 'manifest.webmanifest', 'css/style.css', 'icons/icon-192.png',
  'js/three.min.js', 'js/i18n.js', 'js/levels.js', 'js/sound.js', 'js/music.js', 'js/game.js',
  'js/firebase-config.js', 'js/sync.js'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request.url, { cache: 'no-cache' });
      if (fresh.ok) await cache.put(e.request.url, fresh.clone());
      return fresh;
    } catch {
      return await cache.match(e.request, { ignoreSearch: true }) ?? Response.error();
    }
  })());
});
