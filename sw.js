// build.py refreshes the revision whenever a bundled file or the worker changes.
const REVISION = 'e115abaf325a6e54';
const SCOPE = self.registration.scope;
const PREFIX = 'star-atlas:' + SCOPE + ':';
const CACHE = PREFIX + REVISION;
const FILES = [
  'vendor/data23.js','work23.js','planet23.js','field23.js','life23.js','archive23.js',
  'photo-meta.js','explore.js','vault.js','cycles.js','companion.js','spatial.js',
  'decor.js','harmonies.js','exports.js','report.js','studio.js',
  'ancient.js', 'fengshui.js', 'dwelling.js', 'residence.js', 'traditions.js', 'readings.js', 'heritage22.js','heritage.js', 'heritage.css',
  'vendor/asterisms.js', 'vendor/lunar.js', 'vendor/changes.js',
  'index.html', 'style.css', 'i18n.js', 'sky.js', 'guide.js', 'planner.js', 'pointing.js', 'vendor/satellite.min.js', 'vendor/ephemeris.js', 'passes.js', 'inspector.js', 'vendor/sky-extension.js','vendor/neighborhood.js','depth.js','homecheck.js','tour.js','events.js','album.js','vendor/observatory.js','vendor/bayer.js','vendor/planet-maps.js','atlas22.js','cosmos.js', 'mythology.js', 'outlook.js', 'skytools.js', 'motion.js', 'orientation.js', 'starvision.js', 'vision-session.js', 'finder.js', 'finder.css', 'app.js', 'pwa.js',
  'vendor/astronomy.browser.min.js', 'vendor/catalog.js', 'manifest.webmanifest',
  'icons/atlas-180.png', 'icons/atlas-192.png', 'icons/atlas-512.png', 'dist/StarAtlas.html'
];
const urls = new Set(FILES.map(file => new URL(file, SCOPE).href));
const home = new URL('index.html', SCOPE).href;
self.addEventListener('install', event => {
  // All or nothing. A failed upgrade must leave the current cache usable.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, {cache:'reload'})))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if(event.data === 'activate') event.waitUntil(self.skipWaiting());
  if(event.data === 'check' && event.ports[0]){
    event.waitUntil(caches.open(CACHE).then(async cache => {
      const saved = new Set((await cache.keys()).map(request => request.url));
      event.ports[0].postMessage([...urls].every(url => saved.has(url)));
    }));
  }
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const url = new URL(req.url);
  url.search = '';
  const key = url.href === SCOPE ? home : url.href;
  if(!urls.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    if(cached) return cached;
    const res = await fetch(key);
    if(res.ok) await cache.put(key, res.clone()).catch(()=>{});
    return res;
  })());
});
