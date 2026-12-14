const CACHE = 'shareinsync-shell-v25';
const SHELL = ['./', './index.html', './sw.js'];
const EXTRAS = ['./manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL).then(() => Promise.all(EXTRAS.map((url) => cache.add(url).catch(() => {}))))).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const url = new URL(event.request.url); const isShell = event.request.mode === 'navigate' || /\/(?:index\.html|sw\.js|manifest\.webmanifest|favicon\.svg|icon-192\.png|icon-512\.png|icon-maskable-512\.png|apple-touch-icon\.png)$/u.test(url.pathname);
  if (!isShell) return;
  /* Serve the saved copy for speed and offline use, and refresh it in the background so the next open is current. */
  const refresh = fetch(event.request, { cache: 'no-store' }).then((response) => { if (response.ok && event.request.mode === 'navigate') caches.open(CACHE).then((cache) => cache.put('./index.html', response.clone())); return response; });
  event.respondWith(caches.match(event.request).then((cached) => { if (cached) { event.waitUntil(refresh.catch(() => {})); return cached; } return refresh.catch(() => caches.match('./index.html')); }));
});
