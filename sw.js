// Life Guide PWA Service Worker
const CACHE = 'lg-v1';
const ASSETS = [
  './',
  './life-guide-v3-analysis-20260614.html',
  './manifest.json',
  './icon-192.svg',
  './icon-512.svg'
];

// Install: cache core files
self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return cache.addAll(ASSETS);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

// Activate: clean old caches
self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// Fetch: cache-first for assets, network-first for everything else
self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url);
  // Only handle same-origin requests
  if (url.origin !== location.origin) return;
  
  e.respondWith(
    caches.match(e.request).then(function(cached) {
      if (cached) return cached;
      return fetch(e.request).then(function(response) {
        // Cache successful responses for future offline use
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE).then(function(cache) { cache.put(e.request, copy); });
        }
        return response;
      }).catch(function() {
        // Offline fallback
        return caches.match('./life-guide-v3-analysis-20260614.html');
      });
    })
  );
});
