type ExtendableEventLike = {
  waitUntil(promise: Promise<unknown>): void;
};

type FetchEventLike = {
  request: Request;
  respondWith(response: Promise<Response>): void;
};

type ServiceWorkerRuntime = {
  addEventListener(type: "install", listener: (event: ExtendableEventLike) => void): void;
  addEventListener(type: "activate", listener: (event: ExtendableEventLike) => void): void;
  addEventListener(type: "fetch", listener: (event: FetchEventLike) => void): void;
  skipWaiting(): void;
  clients: { claim(): Promise<void> };
};

const serviceWorker = globalThis as unknown as ServiceWorkerRuntime;

const SHELL_CACHE = "stitchdesk-shell-v2";
const DATA_CACHE = "stitchdesk-data-v1";
const SHELL = ["/", "/home", "/sign-in", "/offline", "/manifest.webmanifest"];

const cacheablePaths = ["/api/v1/customers", "/api/v1/orders", "/api/v1/feed"];

serviceWorker.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)));
  serviceWorker.skipWaiting();
});

serviceWorker.addEventListener("activate", (event) => {
  event.waitUntil(serviceWorker.clients.claim());
});

serviceWorker.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isData = cacheablePaths.some((path) => url.pathname.startsWith(path));
  const isNavigation = event.request.mode === "navigate";

  event.respondWith(
    (async () => {
      try {
        const network = await fetch(event.request);
        if ((isData || isNavigation) && network.ok) {
          const cache = await caches.open(isData ? DATA_CACHE : SHELL_CACHE);
          void cache.put(event.request, network.clone());
        }
        return network;
      } catch {
        const cached =
          (await caches.match(event.request)) ??
          (isNavigation ? await caches.match("/offline") : undefined);
        if (cached) return cached;
        return new Response("Offline", { status: 503, statusText: "Offline" });
      }
    })(),
  );
});
