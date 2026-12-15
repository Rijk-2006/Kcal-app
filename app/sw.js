// sw.js — de service worker
// Een service worker is een stukje JavaScript dat tussen de app en internet in zit.
// Hij bewaart de bestanden van de app op je telefoon, zodat de app ook zonder internet opent.
//
// Verander je iets aan de app? Verhoog dan het versienummer hieronder,
// anders blijft je telefoon de oude versie gebruiken.
const VERSION = 'opbouw-v11';

const FILES = [
  './',
  './index.html',
  './css/style.css',
  './css/onboarding.css',
  './fonts/plus-jakarta-sans.woff2',
  './js/main.js',
  './js/data.js',
  './js/plan.js',
  './js/progress.js',
  './js/rewards.js',
  './js/food.js',
  './js/training.js',
  './vendor/zxing.min.js',
  './js/planview.js',
  './js/onboarding.js',
  './js/theme.js',
  './js/util.js',
  './js/storage.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
];

// 1. Installeren: alle bestanden van de app opslaan.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

// 2. Activeren: oude versies opruimen.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// 3. Ophalen: eerst internet proberen (dan heb je altijd de nieuwste versie),
//    lukt dat niet, dan de bewaarde versie gebruiken.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(VERSION).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
