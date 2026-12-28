// Kas app shell. Only the start page and icons are cached; your money data
// (fetched from GitHub with your token) is never stored by this worker.
const CACHE = 'kas-shell-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest?v=4', './wallet-32.png?v=4', './wallet-192.png?v=4', './wallet-512.png?v=4', './wallet-apple-180.png?v=4'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // GitHub API etc.: straight to the network
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
