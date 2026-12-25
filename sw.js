// Service worker DompetKu. Naikkan VERSION jika daftar APP_SHELL berubah.
var VERSION = 'v1';
var SHELL_CACHE = 'dompetku-shell-' + VERSION;
var CDN_CACHE = 'dompetku-cdn-' + VERSION;
var APP_SHELL = ['./', './index.html', './style.css', './app.js', './manifest.json', './icon.svg'];
// API Gemini sengaja tidak ada di daftar ini, jadi tidak pernah disimpan.
var CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'tessdata.projectnaptha.com'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(SHELL_CACHE).then(function (cache) {
    return cache.addAll(APP_SHELL.map(function (url) { return new Request(url, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      // Hanya hapus cache milik DompetKu; domain ini bisa dipakai aplikasi lain.
      return k.indexOf('dompetku-') === 0 && k !== SHELL_CACHE && k !== CDN_CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function store(cacheName, request, response) {
  if (!response.ok) return Promise.resolve(response);
  var copy = response.clone();
  return caches.open(cacheName)
    .then(function (cache) { return cache.put(request, copy); })
    .catch(function () {})
    .then(function () { return response; });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.href.indexOf(self.registration.scope) !== 0) return;
    // Jaringan dulu supaya pembaruan langsung terpakai; cache saat offline.
    event.respondWith(
      fetch(req).then(function (res) { return store(SHELL_CACHE, req, res); }).catch(function () {
        return caches.open(SHELL_CACHE).then(function (cache) {
          return cache.match(req, { ignoreSearch: true }).then(function (hit) {
            if (hit) return hit;
            return req.mode === 'navigate' ? cache.match('./index.html') : Response.error();
          });
        });
      })
    );
  } else if (CDN_HOSTS.indexOf(url.hostname) !== -1) {
    // Cache dulu. Mode cors agar hanya respons sukses yang tersimpan.
    event.respondWith(
      caches.open(CDN_CACHE).then(function (cache) {
        return cache.match(req.url).then(function (hit) {
          return hit || fetch(req.url, { mode: 'cors', credentials: 'omit' })
            .then(function (res) { return store(CDN_CACHE, req.url, res); });
        });
      })
    );
  }
});
