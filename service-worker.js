/* Inventaire — service worker (version 3)
   Réseau d'abord : la tablette charge toujours la dernière version publiée
   quand elle a internet, et utilise la copie en mémoire hors connexion. */
const CACHE = 'inventaire-v3-2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-inventaire-192.png', './icon-inventaire-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

// Supprime les copies des anciennes versions.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
