// The site without a network. offline.ts puts FILES, the build's scripts, styles and fonts, in front of this.
// Every chapter is among them, so the books can be read offline after one visit; covers and the map are kept once seen.
const CACHE = 'kaiser'; // other sites of the same github.io address have caches of their own: touch only this one
const at = (path) => new URL(path, location).href;
const SHELL = at('./');

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(async (cache) => {
    const kept = new Set((await cache.keys()).map((r) => r.url));
    await cache.addAll([new Request(SHELL, { cache: 'reload' }), ...FILES.map(at).filter((url) => !kept.has(url))]);
  }));
});

// the code of the release before goes; covers and the map stay
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.open(CACHE).then(async (cache) => {
    const now = new Set(FILES.map(at));
    for (const { url } of await cache.keys()) if (/\/assets\/.*\.(js|css|woff2)$/.test(url) && !now.has(url)) await cache.delete(url);
    await self.clients.claim();
  }));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = request.url.replace(/[?#].*/, ''); // the map's ?v=commit: a new release takes the place of the old one
  const asset = url.startsWith(at('assets/')), map = url.startsWith(at('map/')), page = request.mode === 'navigate';
  if (request.method !== 'GET' || !(asset || map || page && url.startsWith(SHELL))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const kept = asset && await cache.match(url); // its name changes with its content
    if (kept) return kept;
    try {
      const answer = await fetch(request);
      if (answer.ok && (asset || map)) event.waitUntil(cache.put(url, answer.clone()));
      return answer;
    } catch (error) {
      const old = await cache.match(url) ?? (page && await cache.match(SHELL)); // the shell opens any address of the site
      if (old) return old;
      throw error;
    }
  })());
});
