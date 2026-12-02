// Офлайн для установленного сайта: сначала сеть (всегда свежая версия), без сети — из кеша.
const CACHE = 'sections-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'favicon.ico', 'icons/icon.svg', 'icons/favicon.png', 'icons/icon_192.png', 'icons/icon_256.png', 'icons/icon_512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // no-cache: сверяемся с сайтом каждый раз — иначе браузер до 10 минут показывает старую версию из своего кеша
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
