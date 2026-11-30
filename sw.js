
const CACHE_NAME = "hilex-v4-stage6a";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/css/style.css",
  "/js/app.js",
  "/manifest.webmanifest",
  "/offline.html",
  "/content/education/digital-first-steps.html",
  "/content/education/pidex/arbitrage-price-discovery.html",
  "/content/education/pidex/index.html",
  "/content/education/pidex/kyb-exchanges.html",
  "/content/education/pidex/launchpad-token-economics.html",
  "/content/education/pidex/mined-vs-purchased-pi.html",
  "/content/education/pidex/pidex-amm.html",
  "/content/education/pidex/stable-value-economics.html",
  "/content/education/pidex/course.css",
  "/content/education/pidex/stage6.js",
  "/images/universal-apps-logo.webp",

  "/images/icons/icon-192.png",
  "/images/icons/icon-512.png",
  "/images/icons/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith("hilex-") && key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached =>
          cached || (event.request.mode === "navigate" ? caches.match("/offline.html") : Response.error())
        )
      )
  );
});
