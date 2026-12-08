// 空 · 私人工作台 离线缓存
// 只在用 http(s) 打开时生效（GitHub Pages 或本地服务器）。
// 策略：.data.js / .json / .css / .js 走"网络优先"，保证你更新后不会看到旧数据；
//       图片走"缓存优先"，省流量也更快。

const CACHE = 'kong-v4';
const CORE = [
  './', './start.html', './index.html', './manifest.webmanifest',
  './assets/style.css', './assets/icon.svg',
  './data/shuangsheng.json', './data/shuangsheng.data.js',
  './data/covers.data.js', './data/trip.json', './data/china_provinces.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isImage(url) {
  return /\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 图片：缓存优先
  if (isImage(url)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit))
    );
    return;
  }

  // 数据/脚本/样式：网络优先，失败才用缓存
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
