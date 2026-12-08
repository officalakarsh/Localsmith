// Offline service worker for the Next.js web build.
// - Hashed build assets (/_next/static), pdf.js, TeX Live bundles and icons are
//   cache-first (immutable once fetched).
// - Pages are network-first, falling back to the cached copy, then to the home page.
const CACHE_NAME = 'localsmith-offline-v2';
const PRECACHE_URLS = ['/', '/icon.svg', '/favicon.ico', '/logo.png', '/playground.html'];

const STATIC_PREFIXES = ['/_next/static/', '/pdfjs/', '/tex/', '/icons/'];
const STATIC_FILES = new Set(['/playground.html', '/icon.svg', '/favicon.ico', '/logo.png', '/og.png']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function putInCache(req, res) {
  if (res && res.ok && res.type === 'basic') {
    const clone = res.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStatic =
    STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix)) || STATIC_FILES.has(url.pathname);

  if (isStatic) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => putInCache(req, res)))
    );
    return;
  }

  // Next.js client navigations fetch RSC payloads; never serve those from cache
  // as full pages, but do let them fall back to the cache when offline.
  event.respondWith(
    fetch(req)
      .then((res) => putInCache(req, res))
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const shell = await caches.match('/');
          if (shell) return shell;
        }
        return Response.error();
      })
  );
});
