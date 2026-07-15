// MBR2 Sponsorship Management — offline app-shell service worker.
//
// Strategy:
//  - The app shell (this HTML file, manifest, icons) is cached on install so the
//    app can open even with no signal — handy in the field.
//  - Firebase/Firestore requests and other cross-origin calls are always left to
//    pass straight through to the network (never cached), so data stays live and
//    the shared database keeps working normally whenever there's a connection.
//  - Bump CACHE_VERSION whenever index.html changes and is redeployed, so
//    everyone's phone picks up the update instead of being stuck on an old copy.

const CACHE_VERSION = 'mbr2-shell-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle GETs on our own origin — everything else (Firebase, Firestore,
  // Google Fonts, CDN scripts) goes straight to the network untouched.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) {
    return;
  }

  // Navigations (opening/reloading the app): try the network first so people
  // always get the latest version when online, falling back to the cached
  // shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static shell assets: cache-first, refresh in the background.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
