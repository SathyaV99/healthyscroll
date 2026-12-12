// App-shell-only service worker. Never caches videos, thumbnails, videos.json or any cross-origin request.
const CACHE = "hs-shell-v19";
const SHELL = ["./", "index.html", "styles.css", "app.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/logo-128.png", "icons/favicon-32.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  let rel = url.pathname.startsWith(scope) ? url.pathname.slice(scope.length) : null;
  if (req.mode === "navigate") rel = "./";
  if (rel === "") rel = "./";
  if (!SHELL.includes(rel)) return;
  const key = new URL(rel, self.registration.scope).href;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && req.mode !== "navigate") caches.open(CACHE).then((c) => c.put(key, res.clone()));
      return res;
    }).catch(() => caches.match(key))
  );
});
