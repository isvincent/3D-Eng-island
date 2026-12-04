/* 英語森友島 Service Worker
 * - 安裝時預先快取整個網站（含 3D 引擎），之後可完全離線使用。
 * - 頁面（HTML）採「網路優先」：有網路就拿最新版，離線時改用快取。
 * - 靜態檔（JS / CSS / 圖示）採「快取優先、背景更新」（stale-while-revalidate）。
 * 修改任何檔案後，請把 VERSION 加一，使用者下次開啟就會收到更新。
 */
const VERSION = 'v3.2.1';
const CACHE = `english-islands-${VERSION}`;

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './css/world-ui.css',
  './css/study.css',
  './css/responsive.css',
  './js/app.js',
  './js/world.js',
  './js/content.js',
  './js/study-data.js',
  './js/pwa.js',
  './js/speech.js',
  './vendor/three.module.js',
  './icons/favicon.svg',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('english-islands-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// The page asks the waiting worker to take over when the user accepts an update.
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, {ignoreSearch: true});
    const network = fetch(request).then(response => {
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    }).catch(() => undefined);
    if (cached) {
      event.waitUntil(network);
      return cached;
    }
    return (await network) || Response.error();
  })());
});
