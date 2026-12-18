/* המלצות ומונה סרטונים – מגיע ממערכת ההזמנות (NP_CONFIG.videoBackend). Testimonials + paid-videos counter. */
(function () {
	'use strict';
	var API = window.NP_CONFIG && window.NP_CONFIG.videoBackend, sec = document.getElementById('reviews');
	if (!API || !sec) return;
	function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
	fetch(API + '?action=public').then(function (r) { return r.json(); }).then(function (d) {
		if (!d || !d.ok) return;
		var list = d.testimonials || [];
		if (!list.length && !d.videos) return;
		document.getElementById('rv-count').textContent = d.videos || 0;
		if (!d.videos) sec.querySelector('.section__title').innerHTML = 'מה <span class="text-fire">הלקוחות</span> אומרים';
		document.getElementById('rv-list').innerHTML = list.map(function (t) {
			return '<figure class="rv__card"><div class="rv__stars" aria-label="' + t.stars + ' כוכבים">' + '⭐'.repeat(Math.max(1, Math.min(5, t.stars || 5))) +
				'</div><blockquote>' + esc(t.text) + '</blockquote><figcaption>' + esc(t.name) + ' <small>' + esc(t.date) + '</small></figcaption></figure>';
		}).join('');
		sec.hidden = false;
	}).catch(function () { });
})();
