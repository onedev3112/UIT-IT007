const CACHE_NAME = 'it007-study-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/styles.css',
  './js/store.js',
  './js/sync.js',
  './js/math.js',
  './js/dashboard.js',
  './js/learn.js',
  './js/pdfviewer.js',
  './js/simhub.js',
  './js/sims/engine.js',
  './js/sims/ch0-ch4.js',
  './js/sims/ch5.js',
  './js/sims/ch6-ch8.js',
  './js/sims/index.js',
  './js/practice.js',
  './js/app.js',
  './data/lessons.json',
  './data/exams-real.json',
  './data/questions-extra.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
