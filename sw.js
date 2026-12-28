"use strict";

// Cache somente da página (nunca do áudio do stream).
// Rede primeiro com prazo: arquivo novo chega na hora; rede lenta
// ou sem internet cai para o cache. Erro (404/500) nunca é gravado.
// Offline, só navegação recebe o index.html — imagem faltando
// recebe erro honesto, não uma página disfarçada.
const CACHE = "ipueira-fm-v31";
const CACHE_PREFIX = "ipueira-fm-";
const APP_SHELL = [
  ".",
  "index.html",
  "style.css",
  "app.js",
  "config.js",
  "manifest.webmanifest",
  "logo/logo.png",
  "og.png",
  "icons/favicon-64.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "icons/apple-touch-icon.png",
  "slides/exemplo-anuncie.png",
  "slides/exemplo-programacao.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(APP_SHELL.map((path) =>
        // config.js nunca vem do cache HTTP velho, nem no precache.
        cache.add(path === "config.js" ? new Request(path, { cache: "no-store" }) : path)
          .catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.destination === "audio" || req.destination === "video") return;
  // Título da música nunca vai para o cache (velho disfarçado).
  if (url.pathname.endsWith("/status-json.xsl") || url.pathname.endsWith("/7.html")) return;
  // Só arquivos do app entram no cache: título de música da mesma
  // origem (musicaAtualUrl), JSON e afins nunca são cacheados.
  const rel = url.pathname.slice(self.registration.scope ? new URL(self.registration.scope).pathname.length : 0);
  const doApp = /^(?:index\.html|style\.css|app\.js|config\.js|manifest\.webmanifest|og\.png|(?:logo|icons|slides)\/.+\.(?:png|jpe?g|webp|gif|avif|svg|ico)|)$/i.test(rel);
  if (!doApp) return;

  event.respondWith((async () => {
    const controller = "AbortController" in self ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      // config.js: sempre da rede, nunca do cache HTTP velho
      // (offline, o fallback abaixo serve o cache desta estação).
      const init = controller ? { signal: controller.signal } : {};
      if (rel === "config.js") init.cache = "no-store";
      const res = await fetch(req, init);
      if (res.ok && res.type !== "opaque") {
        // cache.put AGUARDADO (waitUntil + await): logo/slide/
        // ícone/og buscado online serve offline depois, sem a
        // gravação se perder se a página fechar na hora.
        const copy = res.clone();
        const gravacao = (async () => {
          const cache = await caches.open(CACHE);
          await cache.put(new Request(url.origin + url.pathname), copy);
        })().catch(() => {});
        event.waitUntil(gravacao);
        await gravacao;
      }
      return res;
    } catch (_) {
      // Só o cache DESTA estação (nunca o de outra no mesmo domínio),
      // ignorando ?v= para não prender variante velha.
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === "navigate") {
        const shell = await cache.match("index.html");
        if (shell) return shell;
      }
      return new Response("", { status: 504, statusText: "Sem internet e sem cache" });
    } finally {
      if (timer) clearTimeout(timer);
    }
  })());
});
