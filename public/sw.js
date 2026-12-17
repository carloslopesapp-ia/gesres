// Service worker simples: guarda páginas e imagens para abrir a app sem rede.
const CACHE = "gesres-v2";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/menu", "/promocoes", "/novidades", "/contactos"])).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/admin")) return;

  // Imagens e ficheiros estáticos: cache primeiro
  if (url.pathname.startsWith("/api/imagens/") || url.pathname.startsWith("/_next/static/")) {
    e.respondWith(
      caches.match(request).then(
        (r) => r || fetch(request).then((resp) => { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(request, copia)); return resp; })
      )
    );
    return;
  }

  // Páginas: rede primeiro, cache se estiver offline
  if (request.mode === "navigate") {
    e.respondWith(
      fetch(request)
        .then((resp) => { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(request, copia)); return resp; })
        .catch(() => caches.match(request).then((r) => r || caches.match("/")))
    );
  }
});

// Notificações push enviadas pelo backoffice (Marketing)
self.addEventListener("push", (e) => {
  let dados = { titulo: "Novidade", mensagem: "", link: "/notificacoes" };
  try {
    dados = { ...dados, ...e.data.json() };
  } catch {}
  e.waitUntil(
    self.registration.showNotification(dados.titulo, {
      body: dados.mensagem,
      icon: "/icone-192.png",
      badge: "/icone-192.png",
      data: { link: dados.link || "/notificacoes" },
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const destino = e.notification.data?.link || "/notificacoes";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((lista) => {
      for (const c of lista) if ("focus" in c) return c.navigate(destino).then((w) => w && w.focus());
      return self.clients.openWindow(destino);
    })
  );
});
