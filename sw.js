
const scope = new URL(self.registration.scope);
const prefix = "hue-dial-shell-" + encodeURIComponent(scope.pathname) + "-";
const cacheName = prefix + "8f00baba5b545f37";
const shell = ["index.html","assets/demo-transport-BF7JeW8n.js","assets/index-BAH7JiZe.css","assets/index-DuFM04Kh.js","assets/orb-renderer-CU-IIhx9.js"].map((file) => new URL(file, scope).pathname);
const home = shell[0];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) =>
    cache.addAll(shell.map((path) => new Request(path, { cache: "reload" })))
  ));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && (url.pathname === scope.pathname || url.pathname === home)) {
    event.respondWith(fetch(request).catch(async () => (await (await caches.open(cacheName)).match(home)) ?? Response.error()));
  } else if (shell.includes(url.pathname) && url.pathname !== home) {
    // The static build files are public and identical for all same-origin requests.
    event.respondWith((async () => (await (await caches.open(cacheName)).match(url.pathname, { ignoreVary: true })) ?? fetch(request))());
  }
});
