/**
 * ATLAS QUIZ — Offline-First PWA Service Worker
 * Precaches application shell, assets, and all trilingual question banks.
 * Never blocks when offline; cleans old caches automatically on update.
 */

const CACHE_VERSION = 'atlas-quiz-v1.1.0';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/design-system.css',
  './css/layout.css',
  './css/components.css',
  './assets/icons/favicon-32.png',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-512.png',
  './assets/logos/emblem.svg',
  './assets/logos/logo-dark.svg',
  './assets/logos/logo-light.svg',
  './assets/images/cover.jpg',
  './js/app.js',
  './js/core/error-handler.js',
  './js/core/storage.js',
  './js/core/state.js',
  './js/core/router.js',
  './js/data/game-rules.js',
  './js/data/flags-svg.js',
  './js/engine/audio-engine.js',
  './js/engine/score-engine.js',
  './js/engine/progression-engine.js',
  './js/engine/economy-engine.js',
  './js/engine/question-engine.js',
  './js/engine/game-engine.js',
  './js/explorer/world-map-data.js',
  './js/explorer/atlas-explorer.js',
  './js/i18n/i18n.js',
  './js/i18n/fr.js',
  './js/i18n/en.js',
  './js/i18n/ar.js',
  './js/services/firebase-adapter.js',
  './js/ui/dom.js',
  './js/ui/icons.js',
  './js/ui/views-main.js',
  './js/ui/views-play.js',
  './js/ui/views-other.js'
];

const LANGS = ['fr', 'en', 'ar'];
const CATEGORIES = [
  'geography',
  'history',
  'science',
  'sports',
  'nature',
  'culture',
  'morocco',
  'technology',
  'logic',
  'gastronomy'
];

const QUESTION_ASSETS = [];
for (const lang of LANGS) {
  for (const cat of CATEGORIES) {
    QUESTION_ASSETS.push(`./data/questions/${lang}/${cat}.json`);
  }
}

const ALL_PRECACHE = [...APP_SHELL_ASSETS, ...QUESTION_ASSETS];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // Cache shell strictly, and question banks resiliently so a single missing file never breaks install
      await cache.addAll(APP_SHELL_ASSETS);
      await Promise.allSettled(
        QUESTION_ASSETS.map((url) =>
          fetch(url)
            .then((res) => {
              if (res.ok) return cache.put(url, res);
              return null;
            })
            .catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('atlas-quiz-') && key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only intercept same-origin requests; let external font requests fail gracefully offline
  if (url.origin !== self.location.origin) {
    return;
  }

  // Navigation requests: network-first with instant cache fallback to index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Dynamic weekly question packs: network-first with offline cache fallback
  if (url.pathname.includes('/data/questions/packs/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Static & JSON assets: cache-first with background revalidation
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
