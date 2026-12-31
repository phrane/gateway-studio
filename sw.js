const CACHE_NAME = 'gateway-studio-v5';
const PRECACHE_URLS = [
  './',
  './index.html',
  './assets/fonts.css',
  './assets/tailwind.css',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './audio/female/01_ecb.mp3',
  './audio/female/02_resonant.mp3',
  './audio/female/03_rebal.mp3',
  './audio/female/04_affirmation.mp3',
  './audio/female/05_focus10.mp3',
  './audio/female/06_focus12.mp3',
  './audio/female/07_return_c1.mp3',
  './audio/male/01_ecb.mp3',
  './audio/male/02_resonant.mp3',
  './audio/male/03_rebal.mp3',
  './audio/male/04_affirmation.mp3',
  './audio/male/05_focus10.mp3',
  './audio/male/06_focus12.mp3',
  './audio/male/07_return_c1.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigations so updates land automatically when online,
  // falling back immediately to cache in Airplane Mode / offline.
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // Cache-first for static assets (icons, manifest)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
