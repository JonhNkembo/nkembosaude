// Permite abrir a aplicação sem internet.
// Só guarda ficheiros do próprio site, nunca respostas do Supabase.
const CACHE = "nkembo-shell-v1";
const CORE = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];

const save = async (key, res) => (await caches.open(CACHE)).put(key, res);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith("nkembo-") || k.startsWith("medipass-")) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (e) => {
  if (e.data?.type !== "precache") return;
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(e.data.urls.map((u) => c.add(u)))));
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(request)
      .then((res) => {
        // Endereços com parâmetros (ex.: regresso de um link de email) não são guardados
        if (res.ok && !url.search) e.waitUntil(save(request, res.clone()));
        return res;
      })
      .catch(async () =>
        (await caches.match(request)) ??
        (request.mode === "navigate" ? await caches.match("/") : undefined) ??
        Response.error()),
  );
});
