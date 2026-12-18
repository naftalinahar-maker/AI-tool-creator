/* Nachman Productions – count numbers up from 0 when they scroll into view.
   Any element with data-count="N" animates; data-prefix / data-suffix keep "+", "₪", "K" etc. */
(function () {
	'use strict';
	var els = document.querySelectorAll('[data-count]');
	if (!els.length) return;

	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var DURATION = 1600;

	var render = function (el, n) {
		el.textContent = (el.getAttribute('data-prefix') || '') + n + (el.getAttribute('data-suffix') || '');
	};

	var run = function (el) {
		var target = parseInt(el.getAttribute('data-count'), 10) || 0;
		if (reduce) { render(el, target); return; }
		var start = null;
		var step = function (t) {
			if (start === null) start = t;
			var p = Math.min(1, (t - start) / DURATION);
			var eased = 1 - Math.pow(1 - p, 3); // ease-out
			render(el, Math.round(eased * target));
			if (p < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};

	if (!('IntersectionObserver' in window)) { els.forEach(function (el) { run(el); }); return; }

	// Start from 0 only once the script runs, so the real number shows if JS is off.
	els.forEach(function (el) { render(el, 0); });
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
		});
	}, { threshold: 0.4 });
	els.forEach(function (el) { io.observe(el); });
})();
