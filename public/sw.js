const CACHE_VERSION = "golbaran-v1";
const APP_SHELL = [
  "/",
  "/index.html",
  "/products.html",
  "/product-detail.html",
  "/panel.html",
  "/auth.html",
  "/manifest.webmanifest",
  "/components/site-header.js",
  "/components/gift-modal.js",
  "/assets/hero-floral.svg",
  "/assets/product-a.svg",
  "/assets/product-b.svg",
  "/fonts/RokhFaNum-Regular.ttf",
  "/fonts/RokhFaNum-Medium.ttf",
  "/fonts/RokhFaNum-UltraBold.ttf",
  "/fonts/RokhFaNum-Black.ttf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") return response;
        const copy = response.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
