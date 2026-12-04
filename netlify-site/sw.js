/* Nachman Productions – service worker: lets the site install as an app and open offline.
   Pages: network first (always fresh), fall back to the cached copy when offline.
   Files (CSS/JS/images): served from cache, refreshed in the background.
   Videos are never cached (too large; they stream from the network). */
var CACHE = 'np-v1';
var CORE = ['./', 'index.html', 'tips.html', 'legal.html', 'manifest.webmanifest', 'assets/img/logo.webp', 'assets/img/icon-192.png'];

self.addEventListener('install', function (e) {
	e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
	e.waitUntil(caches.keys().then(function (keys) {
		return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
	}).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
	var req = e.request;
	if (req.method !== 'GET') return;
	var url = new URL(req.url);
	if (url.origin !== location.origin) return;
	if (/\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has('range')) return;

	if (req.mode === 'navigate') {
		e.respondWith(fetch(req).then(function (res) {
			var copy = res.clone();
			caches.open(CACHE).then(function (c) { c.put(req, copy); });
			return res;
		}).catch(function () {
			return caches.match(req).then(function (hit) { return hit || caches.match('./'); });
		}));
		return;
	}

	e.respondWith(caches.match(req).then(function (hit) {
		var net = fetch(req).then(function (res) {
			if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
			return res;
		}).catch(function () { return hit; });
		return hit || net;
	}));
});
