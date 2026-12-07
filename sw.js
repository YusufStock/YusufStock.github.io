/* YusufStock service worker: caches the static app shell only.
   - Same-origin GET requests only. Cross-origin requests (Openverse, Wikimedia,
     Internet Archive, images, video) are never touched: no respondWith, no cache.
   - Search results and any dynamic content are never cached.
   - Bump VERSION to invalidate old caches. */
const VERSION = 'ys-static-v0.4.0';
const CORE = [
  './', 'index.html', 'offline.html', '404.html', 'manifest.webmanifest', 'favicon.ico',
  'css/variables.css', 'css/reset.css', 'css/layout.css', 'css/components.css', 'css/responsive.css', 'css/social.css',
  'js/app.js', 'js/config.js', 'js/i18n.js', 'js/icons.js', 'js/search.js', 'js/ui.js',
  'js/providers/http.js', 'js/providers/openverse.js', 'js/providers/wikimedia.js', 'js/providers/archive.js', 'js/providers/keyed.js',
  'assets/brand/logo-icon.png', 'assets/brand/logo-icon-128.png', 'assets/brand/favicon-32.png',
  'assets/brand/apple-touch-icon.png', 'assets/brand/pwa-192.png', 'assets/brand/pwa-512.png',
];
const STATIC_EXT = /\.(?:css|js|png|jpg|jpeg|svg|ico|webmanifest|html)$/i;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ys-static-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never intercept external sources
  if (url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) { const c = await caches.open(VERSION); c.put(req, res.clone()).catch(() => {}); }
        return res;
      } catch (_) {
        const c = await caches.open(VERSION);
        const p = url.pathname;
        const hit = (await c.match(req, { ignoreSearch: true })) || (p.endsWith('/') ? await c.match('index.html') : null);
        return hit || (await c.match('offline.html'));
      }
    })());
    return;
  }

  if (!STATIC_EXT.test(url.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req);
    const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; }).catch(() => null);
    return hit || (await net) || Response.error();
  })());
});
