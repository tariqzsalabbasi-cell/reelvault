// Reel Vault service worker: app shell offline, posters cached as you browse.
const SHELL = 'rv-shell-v11';
const POSTERS = 'rv-posters-v1';
const FILES = ['./', 'index.html', 'styles.css?v=10', 'app.js?v=10', 'manifest.webmanifest',
  'icons/icon-192.png?v=2', 'icons/icon-512.png?v=2', 'icons/favicon.png?v=2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== SHELL && k !== POSTERS).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'image.tmdb.org') {
    e.respondWith(caches.open(POSTERS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin === location.origin) {
    // network first so updates arrive promptly; cache as offline fallback
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(SHELL).then(c => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  }
});
