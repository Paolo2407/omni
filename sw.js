/* Funzionamento offline: i file dell'app restano salvati sul telefono.
   Con la rete si scarica sempre la versione più recente; senza rete si usa quella salvata.
   Versione della cache ed elenco dei file li scrive web/pubblica.py a ogni pubblicazione. */
const CACHE = 'omni-f62fd08371';
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/Archivo-400-900-latin-ext.woff2", "fonts/Archivo-400-900-latin.woff2", "fonts/IBMPlexMono-400-latin-ext.woff2", "fonts/IBMPlexMono-400-latin.woff2", "fonts/IBMPlexMono-500-latin-ext.woff2", "fonts/IBMPlexMono-500-latin.woff2", "fonts/IBMPlexMono-600-latin-ext.woff2", "fonts/IBMPlexMono-600-latin.woff2", "fonts/fonts.css", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function salva(req, res) {
  if (res && res.ok) {
    const copia = res.clone();
    caches.open(CACHE).then(c => c.put(req, copia));
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const dallaCache = () => caches.match(req, { ignoreSearch: true })
    .then(m => m || (req.mode === 'navigate' ? caches.match('./') : undefined));
  const rete = fetch(req).then(res => salva(req, res));
  const attesa = new Promise((_, no) => setTimeout(no, 4000));
  e.respondWith(Promise.race([rete, attesa]).catch(() => dallaCache().then(m => m || rete)));
});
