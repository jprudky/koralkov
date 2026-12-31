// Offline režim: hned odpoví z paměti a na pozadí stáhne novější verzi pro příští spuštění.
const CACHE = 'koralkov-23';
const FILES = ['./', 'css/style.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png',
  ...['main', 'beads', 'dragon', 'audio', 'antics', 'book', 'glyphs', 'tales/index', 'tales/things', 'tales/cs', 'tales/en', 'tales/es', 'tales/de', 'tales/uk', 'day', 'digits', 'ink', 'judge', 'name', 'pre', 'words', 'purse', 'town', 'folk', 'trial', 'arts', 'art', 'doubt', 'sleuth', 'music', 'studio', 'robot/index', 'robot/cs', 'robot/en', 'robot/es', 'robot/de', 'robot/uk', 'robot/machines', 'robot/plan', 'robot/room', 'guide/index', 'guide/cs', 'guide/en', 'guide/es', 'guide/de', 'guide/uk', 'quest', 'shapes', 'write', 'i18n/index', 'i18n/cs', 'i18n/en', 'i18n/es', 'i18n/de', 'i18n/uk', 'store', 'tasks', 'games/index', 'games/add', 'games/sub', 'games/mul'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('koralkov-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const net = fetch(e.request).then(async r => { if (r.ok) (await caches.open(CACHE)).put(e.request, r.clone()); return r; });
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || net));
  e.waitUntil(net.catch(() => {}));
});
