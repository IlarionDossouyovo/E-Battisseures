const CACHE = "ebat-shell-v2";
const SHELL = ["/", "/catalogue", "/metiers", "/blog", "/installer", "/brand/icon-192.png", "/brand/icon-512.png"];
const PUBLIC_NAVIGATION = [
  /^\/$/,
  /^\/catalogue(\/|$)/,
  /^\/metiers(\/|$)/,
  /^\/blog(\/|$)/,
  /^\/installer(\/|$)/,
  /^\/couverture(\/|$)/,
  /^\/estimation(\/|$)/,
  /^\/chantiers(\/|$)/,
  /^\/parrainage(\/|$)/,
  /^\/legal(\/|$)/,
  /^\/produit(\/|$)/,
  /^\/categorie(\/|$)/,
  /^\/ville(\/|$)/,
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    const isPublic = PUBLIC_NAVIGATION.some((pattern) => pattern.test(url.pathname));
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isPublic) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok && (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/"))) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
