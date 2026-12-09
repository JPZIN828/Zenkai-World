/* Anime Fighters Simulator 3D — service worker
 *
 * PARA PUBLICAR UMA ATUALIZAÇÃO: altere os arquivos do jogo e aumente VERSION abaixo.
 * Quando o navegador encontra este arquivo diferente, baixa todos os arquivos da nova
 * versão em segundo plano, o jogo mostra o aviso "Reiniciar agora" e, ao reiniciar,
 * o cache da versão antiga é apagado.
 */
const VERSION = '1.0.0';
const CACHE_PREFIX = 'afs-pwa-';
const CACHE = CACHE_PREFIX + VERSION;

// Todos os arquivos que o jogo precisa para funcionar, inclusive sem internet.
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/fonts.css",
  "./css/style.css",
  "./js/game.js",
  "./js/pwa.js",
  "./vendor/three.min.js",
  "./fonts/dela-gothic-one-400.woff2",
  "./fonts/nunito-600.woff2",
  "./fonts/nunito-800.woff2",
  "./icons/icon-192.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache: 'reload' ignora o cache HTTP do navegador, garantindo arquivos novos do servidor.
    await cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })));
    // Primeira instalação: não há versão antiga rodando, então ativa na hora.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Apaga todos os caches de versões anteriores do jogo.
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/service-worker.js')) return;

  // Abrir o jogo: sempre a página da versão instalada (funciona offline).
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const page = await cache.match('./index.html');
      if (page) return page;
      return fetch(req);
    })().catch(() => fetch(req)));
    return;
  }

  // Demais arquivos: da versão em cache; o que não estiver lá vem da rede.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});
