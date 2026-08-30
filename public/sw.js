/**
 * Fashionista service worker.
 *
 * Offline strategy (privacy-first):
 * - Precache only the public app shell (/, /sign-in, /offline, manifest).
 * - Public, hashed static assets (_next/static, icons) are cached at runtime.
 * - Authenticated pages and API responses are NEVER cached. This prevents
 *   cross-user data leaks on shared devices (a CRM holds measurements).
 * - Navigations are network-first and fall back to /offline when offline.
 */
const SHELL_CACHE = "fashionista-shell-v3";
const STATIC_CACHE = "fashionista-static-v1";
const SHELL = ["/", "/sign-in", "/offline", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== STATIC_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Public hashed assets: cache-first for speed and offline reuse.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Navigations: network-first, offline fallback to the shell or /offline.
  // Authenticated HTML is intentionally not written to the cache.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const offline = await caches.match("/offline");
        return offline || new Response("Offline", { status: 503, statusText: "Offline" });
      }),
    );
    return;
  }

  // Everything else (data APIs, media): network-only so authenticated
  // responses never land in shared Cache Storage.
});
