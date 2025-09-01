
const CACHE_NAME = "pwa-cache-v1.3"; // Versão do cache

// Lista de arquivos essenciais para o funcionamento offline do app
const ASSETS = [
  "/",
  "/manifest.json",
  // Adicionar outros assets estáticos importantes aqui se necessário
  // Ex: "/fonts/roboto/Roboto-Regular.woff2"
];

// Instala o Service Worker e armazena os arquivos no cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Service Worker: Armazenando assets no cache...");
      return cache.addAll(ASSETS);
    }).catch(err => {
      console.error("Service Worker: Falha ao armazenar cache na instalação", err);
    })
  );
  self.skipWaiting(); // Garante que o novo SW ative imediatamente
});

// Ativa o Service Worker e limpa caches antigos
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => {
          console.log(`Service Worker: Removendo cache antigo: ${key}`);
          return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim(); // Faz o SW controlar todas as abas abertas imediatamente
});

// Intercepta as requisições de rede
self.addEventListener("fetch", (event) => {
  // Ignora requisições que não são GET
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Se o recurso estiver no cache, retorna ele
      if (cachedResponse) {
        return cachedResponse;
      }

      // Se não estiver no cache, busca na rede
      return fetch(event.request).then(networkResponse => {
        // Opcional: Adicionar a nova resposta ao cache dinamicamente
        // let cacheCopy = networkResponse.clone();
        // caches.open(CACHE_NAME).then(cache => cache.put(event.request, cacheCopy));
        return networkResponse;
      }).catch(() => {
        // Fallback para navegação offline
        if (event.request.mode === "navigate") {
          return caches.match("/") || new Response("Você está offline.", { headers: { "Content-Type": "text/plain" } });
        }
      });
    })
  );
});
