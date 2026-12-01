// Bitácora de Obra — funciona sin internet.
// Al publicar una versión nueva, cambia VERSION para que los teléfonos la descarguen.
const VERSION = 'bitacora-v10';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'lib/jspdf.umd.min.js', 'lib/xlsx.mini.min.js',
  'fonts/archivo-latin-400-normal.woff2', 'fonts/archivo-latin-600-normal.woff2', 'fonts/archivo-latin-800-normal.woff2',
  'fonts/archivo-narrow-latin-500-normal.woff2', 'fonts/archivo-narrow-latin-700-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Página: intenta red (para recibir actualizaciones) y si no hay señal usa la copia guardada.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(k => k.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // Demás archivos: primero la copia guardada.
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
