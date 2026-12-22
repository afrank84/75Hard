const version = "75-hard-v2";
const assets = [
  "./",
  "./index.html",
  "./app.js",
  "./landscape.js",
  "./model.js",
  "./style.css",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(assets))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (
    event.request.method !== "GET" ||
    !assets.some((path) => new URL(path, self.registration.scope).href === url)
  )
    return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (!response.ok) throw Error();
        return response;
      })
      .catch(() => caches.match(event.request, { cacheName: version })),
  );
});
