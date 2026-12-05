// AV Fit Pro — офлайн-режим. При каждом релизе меняйте VERSION.
const VERSION = '6.9';
const CACHE = 'fitness-av-' + VERSION;
const FILES = ['./', './index.html', './manifest.json',
  './css/app.css?v=' + VERSION, './js/data.js?v=' + VERSION, './js/app.js?v=' + VERSION,
  './assets/av-trainer.jpg?v=6.9', './assets/av-icon.svg', './assets/av-icon-180.png', './assets/av-icon-192.png', './assets/av-icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('fitness-av-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode !== 'navigate') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  // Страница: сначала сеть (свежая версия), без сети — из кэша
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
    return r;
  }).catch(() => caches.match('./index.html')));
});
