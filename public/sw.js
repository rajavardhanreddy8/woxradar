const cachePrefix = "woxradar-shell-";
const cacheName = `${cachePrefix}v1`;
const shell = "/index.html";
const assets = ["/app.js", "/styles.css"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([shell, ...assets].map(path => new Request(path, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const isAppPage = request.mode === "navigate" && ["/", "/login", shell].includes(url.pathname);
  const isAsset = assets.includes(url.pathname) && !url.search;
  if (!isAppPage && !isAsset) return;

  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch {
      const cache = await caches.open(cacheName);
      return await cache.match(isAppPage ? shell : url.pathname) || Response.error();
    }
  })());
});
