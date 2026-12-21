/* Nachman Productions – service worker: lets the site install as an app and work offline.
   On the first visit it saves every page and every file the pages use (CSS, JS, images, fonts),
   so the whole site opens without internet afterwards.
   Pages: network first (always fresh), but after 4 seconds on a weak connection, or offline,
   the saved copy is shown. Files: served from the saved copy and refreshed in the background.
   Videos are not saved (too large); they stream when there is a connection. */
var CACHE = 'np-v9';
var PAGES = ['./', 'order.html', 'tips.html', 'legal.html', 'thanks.html', 'thumb.html'];
var CORE = PAGES.concat(['manifest.webmanifest']);
var FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

function assetsOf(html) {
	var out = [], re = /(?:src|href|poster|data-np-game|data-np-memory|data-src)=["']((?:assets|videos)\/[^"'#]+)["']/g, m;
	while ((m = re.exec(html))) if (!/\.(mp4|webm|mov)(\?|$)/i.test(m[1])) out.push(m[1]);
	return out;
}

self.addEventListener('install', function (e) {
	e.waitUntil(caches.open(CACHE).then(function (c) {
		return c.addAll(CORE).then(function () {
			// Read the saved pages and save every file they use.
			return Promise.all(PAGES.map(function (p) {
				return c.match(p).then(function (res) { return res ? res.text() : ''; });
			}));
		}).then(function (htmls) {
			var seen = {};
			htmls.forEach(function (h) { assetsOf(h).forEach(function (u) { seen[u] = 1; }); });
			return Promise.all(Object.keys(seen).map(function (u) {
				return c.add(u).catch(function () { /* one missing file must not stop the rest */ });
			}));
		});
	}).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
	e.waitUntil(caches.keys().then(function (keys) {
		return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
	}).then(function () { return self.clients.claim(); }));
});

function save(req, res) {
	if (res && (res.ok || res.type === 'opaque')) {
		var copy = res.clone();
		caches.open(CACHE).then(function (c) { c.put(req, copy); });
	}
	return res;
}

self.addEventListener('fetch', function (e) {
	var req = e.request;
	if (req.method !== 'GET') return;
	var url = new URL(req.url);
	var font = FONT_HOSTS.indexOf(url.hostname) > -1;
	if (url.origin !== location.origin && !font) return;
	if (/\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has('range')) return;
	if (/\/editor\.html$/.test(url.pathname)) return; // the editor always loads fresh from the internet

	if (req.mode === 'navigate') {
		e.respondWith(new Promise(function (resolve) {
			var done = false;
			var fallback = function () {
				return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('./'); });
			};
			var timer = setTimeout(function () {
				fallback().then(function (hit) { if (hit && !done) { done = true; resolve(hit); } });
			}, 4000);
			fetch(req).then(function (res) {
				save(req, res);
				if (!done) { done = true; clearTimeout(timer); resolve(res); }
			}).catch(function () {
				clearTimeout(timer);
				fallback().then(function (hit) { if (!done) { done = true; resolve(hit || Response.error()); } });
			});
		}));
		return;
	}

	// site settings change from the editor: always try the network first
	if (/site-config\.js$/.test(url.pathname)) {
		e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(function (res) { return save(req, res); }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
		return;
	}

	e.respondWith(caches.match(req).then(function (hit) {
		var net = fetch(req).then(function (res) { return save(req, res); }).catch(function () { return hit; });
		return hit || net;
	}));
});
