const CACHE = 'kong-v4';
const CORE = [
  './', './start.html', './index.html', './manifest.webmanifest',
  './assets/style.css', './assets/icon.svg',
  './data/shuangsheng.json', './data/shuangsheng.data.js',
  './data/covers.data.js', './data/trip.json', './data/china_provinces.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function isImage(u) { return /\.(png|jpe?g|webp|gif|svg)$/i.test(u.pathname); }
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (isImage(url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); return res;
    }).catch(() => hit)));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
});
