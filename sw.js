// Toujours la dernière version du réseau ; la copie gardée ne sert que si le réseau est coupé.
// Les images, elles, sont lourdes et ne changent pas : la copie d'abord. Si on en refait une, changer le numéro.
const CACHE = "pifometre", IMAGES = "pifometre-images-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith("pifometre") && ![CACHE, IMAGES].includes(n)).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  const garde = (nom) => (res) => { if (res.ok) { const copie = res.clone(); caches.open(nom).then((c) => c.put(req, copie)).catch(() => {}); } return res; };
  if (/\/img\/.*\.webp$/.test(u.pathname)) { e.respondWith(caches.match(req).then((r) => r || fetch(req).then(garde(IMAGES)))); return; }
  e.respondWith(fetch(req.url, { cache: "no-cache" }).then(garde(CACHE)).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || Response.error())));
});
