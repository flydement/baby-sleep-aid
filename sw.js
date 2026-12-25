'use strict';

const CACHE_NAME = 'xiaomian-v14';
// 网络迟迟没有响应时，多久后改用缓存
const NETWORK_TIMEOUT_MS = 2500;
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './content.js',
  './synth.js',
  './audio.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => 
      // 绕过 HTTP 缓存，避免把旧文件装进新版本
      cache.addAll(PRECACHE_ASSETS.map((asset) => new Request(asset, { cache: 'reload' })))
    )
  );
});

// 新版本先停在 waiting，由页面提示用户后显式接管，避免正在哄睡时被强制刷新打断
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Network-first for same-origin assets so updates show immediately while offline reloads work 100%
  const network = fetch(request).then((response) => {
    if (response.status === 200) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {}));
    }
    return response;
  });

  const fromCache = () =>
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached || request.mode !== 'navigate') return cached;
      return caches.match('./index.html');
    });

  // 弱网时请求可能挂上几十秒：超时后先用缓存打开，网络结果仍会在后台更新缓存
  const slowFallback = new Promise((resolve) => {
    setTimeout(resolve, NETWORK_TIMEOUT_MS);
  })
    .then(fromCache)
    .then((cached) => cached || network);

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    Promise.race([network, slowFallback]).catch(() =>
      fromCache().then((cached) => cached || Response.error())
    )
  );
});
