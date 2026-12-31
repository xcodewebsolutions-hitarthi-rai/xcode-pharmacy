/**
 * Minimal offline-first Service Worker for Xcode Pharmacy Store.
 * - Caches visited store HTML pages, static assets, and medicine JSON datasets.
 * - When offline, serves the last loaded page/data so customers still see the store details.
 * - Zero tracking, zero analytics, never stores what customers search.
 */

const CACHE_NAME = 'xps-offline-v1';

const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Don't cache dev HMR or API mutations
  if (url.pathname.startsWith('/_next/webpack-hmr')) return;

  // Network-first for HTML pages and medicine JSON so updates appear promptly,
  // falling back to cache when offline.
  if (
    request.mode === 'navigate' ||
    url.pathname.startsWith('/data/') ||
    url.pathname.startsWith('/s/')
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const fallback = await caches.match('/');
          return fallback || new Response('Offline', { status: 503 });
        }),
    );
    return;
  }

  // Cache-first for immutable Next.js static bundles, icons, and QR images
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/qr/')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        });
      }),
    );
  }
});
