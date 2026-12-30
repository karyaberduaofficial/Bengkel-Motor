const SHELL_CACHE = "jma-shell-v3";
const USER_READONLY_CACHE = "jma-user-readonly-v3";

const SHELL_ASSETS = [
  "/",
  "/offline",
  "/manifest.webmanifest",
  "/icons/favicon-32.png",
  "/icons/favicon-64.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/brand/jma-emblem-dark.png",
  "/brand/jma-emblem-light.png"
];

const MUTATION_PATHS = [
  "/api/bookings",
  "/api/estimates",
  "/api/inventory",
  "/api/payments",
  "/api/qa",
  "/api/chat",
  "/api/warranty",
  "/api/loyalty",
  "/api/auth"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== USER_READONLY_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_USER_CACHE") {
    event.waitUntil(caches.delete(USER_READONLY_CACHE));
  }
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return;
  }

  // Never serve stale data for live transactional API endpoints
  if (MUTATION_PATHS.some((p) => url.pathname.startsWith(p))) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(
          JSON.stringify({
            error: "Koneksi internet diperlukan untuk transaksi real-time.",
            offline: true
          }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        )
      )
    );
    return;
  }

  // Approved read-only cacheable customer & SOP pages
  const isReadonlyApproved =
    url.pathname.startsWith("/portal") ||
    url.pathname.startsWith("/invoice") ||
    url.pathname.startsWith("/images/motocraft");

  if (isReadonlyApproved) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(USER_READONLY_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match("/offline"))
        )
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(request).then((cached) => cached || caches.match("/offline"))
      )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});
