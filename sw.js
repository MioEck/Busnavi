// Bus-Navi Service Worker: speichert nur die App selbst. Karten und Routing brauchen Internet.
const CACHE = 'busnavi-v27';
const DATEIEN = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.css',
  'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Routing, Suche und Kartenkacheln immer live
  if (/openstreetmap\.(de|org)$/.test(url.hostname) || /openfreemap\.org$/.test(url.hostname) || /tomtom\.com$/.test(url.hostname)) return;
  // App-Dateien: erst Netz (für Updates), sonst Cache
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && (url.origin === location.origin || url.hostname === 'cdnjs.cloudflare.com')) {
        const kopie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie));
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
