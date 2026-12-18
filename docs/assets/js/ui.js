/* Nachman Productions – light/dark toggle and scroll-in animations. */
(function () {
	'use strict';
	var root = document.documentElement;

	// ---------- Light / dark mode ----------
	var KEY = 'np-theme';
	var btns = document.querySelectorAll('.theme-toggle');
	var meta = document.querySelector('meta[name="theme-color"]');
	var apply = function (t) {
		var light = t === 'light';
		if (light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
		btns.forEach(function (b) {
			b.setAttribute('aria-pressed', light ? 'true' : 'false');
			b.setAttribute('aria-label', light ? ((window.NP_I18N || {})['מעבר למצב כהה'] || 'מעבר למצב כהה') : ((window.NP_I18N || {})['מעבר למצב בהיר'] || 'מעבר למצב בהיר'));
			var l = b.querySelector('.theme-toggle__label');
			if (l) l.textContent = light ? ((window.NP_I18N || {})['מצב כהה'] || 'מצב כהה') : ((window.NP_I18N || {})['מצב בהיר'] || 'מצב בהיר');
		});
		if (meta) meta.setAttribute('content', light ? '#fbf6f0' : '#0b0807');
	};
	apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
	btns.forEach(function (b) {
		b.addEventListener('click', function () {
			var t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
			apply(t);
			try { localStorage.setItem(KEY, t); } catch (e) { /* private mode */ }
		});
	});

	// ---------- Scroll-in animations ----------
	if (!('IntersectionObserver' in window)) return;
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var mark = function (sel, variant) {
		document.querySelectorAll(sel).forEach(function (el) {
			if (el.closest('.hero') || el.classList.contains('is-visible')) return;
			el.classList.add('reveal');
			if (variant) el.classList.add(variant);
		});
	};
	mark('.section__head, .tools__info, .contact__info, .plans__note, .promo__cta');
	mark('.about__body > .eyebrow, .about__body > .section__title, .about__text, .about__facts li, .about__body > .btn');
	mark('.faq__item, .checks li, .strip__inner > div');
	mark('.about__media', 'reveal--side');
	mark('.form, .video', 'reveal--zoom');

	// Items in a row/grid come in one after another.
	['.grid', '.plans', '.steps', '.tools__grid', '.about__facts', '.reels', '.faq', '.checks', '.strip__inner'].forEach(function (s) {
		document.querySelectorAll(s).forEach(function (g) {
			var i = 0;
			Array.prototype.forEach.call(g.children, function (c) {
				if (c.classList.contains('reveal')) { c.style.transitionDelay = (Math.min(i, 8) * 0.08) + 's'; i++; }
			});
		});
	});

	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (!e.isIntersecting) return;
			var el = e.target;
			el.classList.add('is-visible');
			io.unobserve(el);
			// Drop the stagger delay afterwards so hover effects stay instant.
			setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
		});
	}, { rootMargin: '0px 0px -8% 0px' });
	document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) { io.observe(el); });
})();
