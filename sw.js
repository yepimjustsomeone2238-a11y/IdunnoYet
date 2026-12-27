const CACHE_NAME = 'sakura-chat-v4.2-clean';

const CORE_ASSETS = [
  './',
  './index.html',
  './p1.html',
  './style.css',
  './sakura_menu.css',
  './media_composer.css',
  './sakura_unified.css',
  './auth_flow.js',
  './app.js',
  './sakura_menu.js',
  './sakura_unified.js',
  './media_and_tools.js',
  './groups.js',
  './ai_bot.js',
  './wallpapers.js',
  './i18n.js',
  './hd_avatar.js',
  './cloud_pass.js',
  './passcode_lock.js',
  './auto_updater.js',
  './manifest.json',
  './icon.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.origin !== location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || Response.error()))
  );
});
