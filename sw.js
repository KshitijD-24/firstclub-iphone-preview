// FirstClub service worker: app shell works offline; images are cached as you browse.
const VERSION = 'firstclub-demo-13d0ad8e56af2bd981f7c6bffeb929e9fda60cab';
const SHELL = [
  './', './index.html', './styles.css', './app.js', './data.js', './catalog.js', './product-photos.js', './manifest.webmanifest',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/christmas-hero.jpg',
  './assets/figma/nav-bg.svg', './assets/figma/nav-home.png', './assets/figma/nav-categories.png', './assets/figma/nav-cafe.png',
  './assets/figma/nav-discover.png', './assets/figma/nav-orders.png', './assets/figma/card-base-a.svg', './assets/figma/card-base-b.svg',
  './assets/figma/card-seal.svg', './assets/figma/card-plus.svg', './assets/figma/scooter.png'
];

// Local development (localhost): this worker removes itself, deletes every cache it made and reloads
// open pages once, so files always come straight from the local server. Browsers always fetch sw.js
// fresh when checking for updates, so this reaches copies that are stuck on an older cached version.
const LOCAL_DEV = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);
if (LOCAL_DEV) {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => {
    e.waitUntil((async () => {
      await Promise.all((await caches.keys()).map(k => caches.delete(k)));
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: 'window' });
      pages.forEach(p => p.navigate(p.url).catch(() => { }));
    })());
  });
}

self.addEventListener('install', e => {
  if (LOCAL_DEV) return;
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  if (LOCAL_DEV) return;
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (LOCAL_DEV) return;
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Video uses range requests — let the network handle it.
  if (url.pathname.endsWith('.mp4')) return;
  // Pages and code: network first so updates show up, cache as fallback offline.
  if (req.mode === 'navigate' || /\.(js|css|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Images, fonts and other assets: cache first, then network (and remember it).
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    // Only keep complete responses: a 200 with an empty body (e.g. a file still syncing) is not cached.
    const len = Number(res.headers.get('content-length') || 1);
    if ((res.ok && len > 0) || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => hit)));
});
