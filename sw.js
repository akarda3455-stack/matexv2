const CACHE = 'matex-shell-v7';
const SHELL = ['./', './index.html', './css/style.css', './js/script.js', './js/renk.js', './js/tepki.js', './js/melodi.js', './js/mayin.js', './js/tetris.js', './js/pwa.js', './js/admin.js', './js/revive.js', './js/ui.js', './site.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('matex-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
    const req = event.request, url = new URL(req.url);
    if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
    if (req.mode === 'navigate') {
        event.respondWith(fetch(req).catch(() => caches.match('./index.html')));
        return;
    }
    event.respondWith(fetch(req).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(req, response.clone()));
        return response;
    }).catch(() => caches.match(req)));
});
