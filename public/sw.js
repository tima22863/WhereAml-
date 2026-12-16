const CACHE_NAME = 'whereami-offline-v4';
const TILE_CACHE_NAME = 'whereami-tiles-v1';
const APP_SHELL = ['/', '/index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(APP_SHELL).catch(() => {});
      try {
        const response = await fetch('/index.html', { cache: 'no-store' });
        if (response.ok) {
          const html = await response.text();
          const assetUrls = Array.from(
            html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g),
            (match) => match[1]
          );
          if (assetUrls.length > 0) {
            await cache.addAll([...new Set(assetUrls)]);
          }
        }
      } catch {
        // Ignore asset discovery failure when offline
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== TILE_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Cache-first for OpenStreetMap tiles so downloaded map areas work offline
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    event.respondWith(
      caches.open(TILE_CACHE_NAME).then(async (tileCache) => {
        const cached = await tileCache.match(event.request);
        if (cached) return cached;
        try {
          const response = await fetch(event.request);
          if (response.ok) {
            tileCache.put(event.request, response.clone());
          }
          return response;
        } catch {
          return new Response('', { status: 504, statusText: 'Offline tile unavailable' });
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match('/index.html')) || (await cache.match('/'));
        })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = (await cache.match(event.request)) || (await cache.match(url.pathname));
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        if (response.ok) {
          cache.put(event.request, response.clone());
        }
        return response;
      } catch {
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })
  );
});
