/* Nachman Productions – smart price calculator, step-by-step contact form, scroll progress bar,
   back-to-top button, cursor glow (desktop) and a warning before leaving a half-filled form. */
(function () {
	'use strict';
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var $ = function (s, r) { return (r || document).querySelector(s); };

	// ---------- Scroll progress bar + back-to-top ----------
	var bar = document.createElement('div');
	bar.className = 'scroll-progress';
	bar.setAttribute('aria-hidden', 'true');
	document.body.appendChild(bar);

	var top = document.createElement('button');
	top.type = 'button';
	top.className = 'to-top';
	top.setAttribute('aria-label', ((window.NP_I18N || {})["Retour en haut de la page"] || "Retour en haut de la page"));
	top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
	document.body.appendChild(top);

	var ticking = false;
	var onScroll = function () {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(function () {
			var h = document.documentElement.scrollHeight - window.innerHeight;
			var p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
			bar.style.transform = 'scaleX(' + p + ')';
			top.classList.toggle('is-shown', window.scrollY > 700);
			ticking = false;
		});
	};
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	// ---------- Cursor glow (mouse only) ----------
	if (!reduce && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
		var ring = document.createElement('div');
		ring.className = 'cursor-ring';
		ring.setAttribute('aria-hidden', 'true');
		document.body.appendChild(ring);
		var mx = -100, my = -100, rx = -100, ry = -100, shown = false;
		document.addEventListener('mousemove', function (e) {
			mx = e.clientX; my = e.clientY;
			if (!shown) { shown = true; rx = mx; ry = my; ring.classList.add('is-on'); }
			var hot = e.target.closest && e.target.closest('a, button, summary, select, input, textarea, label, video');
			ring.classList.toggle('is-hot', !!hot);
		});
		document.addEventListener('mouseleave', function () { ring.classList.remove('is-on'); shown = false; });
		(function loop() {
			rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
			ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
			requestAnimationFrame(loop);
		})();
	}

	// ---------- Smart price calculator ----------
	var calc = $('.smartcalc');
	if (calc) {
		var packs = JSON.parse(calc.getAttribute('data-packs')); // [[videos, price, name], …]
		var input = $('.smartcalc__input', calc);
		var range = $('.smartcalc__range', calc);
		var out = $('.smartcalc__result', calc);
		var cta = $('.smartcalc__cta', calc);
		var single = packs[0][1];
		var money = function (n) { return '₪' + (Math.round(n * 100) / 100).toLocaleString('he-IL'); };

		// Cheapest way to get at least n videos (buying a little extra is allowed).
		var best = function (n) {
			var max = n + packs[packs.length - 1][0];
			var cost = [0], pick = [null];
			for (var v = 1; v <= max; v++) {
				cost[v] = Infinity;
				for (var i = 0; i < packs.length; i++) {
					var prev = Math.max(0, v - packs[i][0]);
					if (cost[prev] + packs[i][1] < cost[v]) { cost[v] = cost[prev] + packs[i][1]; pick[v] = i; }
				}
			}
			var bestV = n;
			for (var w = n; w <= max; w++) if (cost[w] < cost[bestV]) bestV = w;
			var counts = packs.map(function () { return 0; }), got = 0, at = bestV;
			while (at > 0) { var k = pick[at]; counts[k]++; got += packs[k][0]; at = Math.max(0, at - packs[k][0]); }
			return { price: cost[bestV], counts: counts, videos: got };
		};
		var describe = function (r) {
			var parts = [];
			for (var i = packs.length - 1; i >= 0; i--) {
				var c = r.counts[i];
				if (!c) continue;
				if (packs[i][0] === 1) parts.push(c === 1 ? "une vidéo à l'unité" : c + " vidéos à l'unité");
				else parts.push(c === 1 ? packs[i][2] : c + ' × ' + packs[i][2]);
			}
			return parts.join(' + ');
		};
		var update = function (from) {
			var n = parseInt(from.value, 10);
			if (!n || n < 1) n = 1;
			if (n > 60) n = 60;
			if (from !== input) input.value = n;
			if (from !== range) range.value = Math.min(n, range.max);
			var r = best(n);
			var save = n * single - r.price;
			var html = "<div class=\"smartcalc__best\"><span class=\"smartcalc__label\">Le plus avantageux pour vous :</span> <b>" + describe(r) + '</b></div>' +
				'<div class="smartcalc__price">' + money(r.price) + '</div>' +
				'<div class="smartcalc__meta">' + money(r.price / r.videos) + " par vidéo" +
				(save > 0 ? " · <span class=\"smartcalc__save\">Vous économisez " + money(save) + '</span>' : '') + '</div>';
			if (r.videos > n) html += "<p class=\"smartcalc__tip\">💡 À ce prix, vous obtenez " + r.videos + " vidéos – " + (r.videos - n) + " en bonus !</p>";
			else {
				// Upsell: is the next package only a little more expensive?
				for (var i = 1; i < packs.length; i++) {
					if (packs[i][0] > n) {
						var diff = packs[i][1] - r.price;
						if (diff > 0 && diff <= r.price * 0.25) html += "<p class=\"smartcalc__tip\">💡 Pour seulement " + money(diff) + " de plus, vous obtenez " + packs[i][2] + '!</p>';
						break;
					}
				}
			}
			out.innerHTML = html;
			cta.setAttribute('data-plan', describe(r) + ' – ' + money(r.price));
		};
		input.addEventListener('input', function () { update(input); });
		range.addEventListener('input', function () { update(range); });
		update(input);

		// Pass the choice to the contact form.
		cta.addEventListener('click', function () {
			var form = $('#contact form');
			if (!form) return;
			var pkg = form.querySelector('select[name$="package"]');
			var r = best(parseInt(input.value, 10) || 1);
			if (pkg) {
				var biggest = -1;
				for (var i = packs.length - 1; i >= 0; i--) if (r.counts[i]) { biggest = i; break; }
				if (biggest >= 0 && pkg.options[biggest]) pkg.selectedIndex = biggest;
			}
			var msg = form.querySelector('textarea');
			if (msg && !msg.value) msg.value = "Il me faut " + input.value + " vidéos : " + cta.getAttribute('data-plan');
		});
	}

	// ---------- Step-by-step contact form ----------
	var form = $('#contact form.form');
	if (form && !form.querySelector('.fstep')) {
		var fieldOf = function (sel) { var el = form.querySelector(sel); return el ? el.closest('.field') : null; };
		var groups = [
			{ title: "De quel film avez-vous besoin ?", fields: [fieldOf('select[name$="type"]'), fieldOf('select[name$="package"]')] },
			{ title: "Parlez-nous un peu du film", fields: [fieldOf('textarea')] },
			{ title: "Où vous envoyer les détails ?", fields: [fieldOf('input[autocomplete="name"]'), fieldOf('input[type="email"]')] }
		].filter(function (g) { return g.fields.every(Boolean); });

		if (groups.length === 3) {
			var submit = form.querySelector('button[type="submit"]');
			var steps = groups.map(function (g, i) {
				var s = document.createElement('div');
				s.className = 'fstep';
				s.innerHTML = '<p class="fstep__title">' + g.title + '</p>';
				g.fields.forEach(function (f) { s.appendChild(f); });
				var nav = document.createElement('div');
				nav.className = 'fstep__nav';
				if (i > 0) nav.innerHTML += "<button type=\"button\" class=\"btn btn--ghost fstep__back\">← Retour</button>";
				if (i < groups.length - 1) nav.innerHTML += "<button type=\"button\" class=\"btn btn--fire fstep__next\">Suivant →</button>";
				s.appendChild(nav);
				return s;
			});
			var progress = document.createElement('div');
			progress.className = 'fsteps';
			progress.innerHTML = '<div class="fsteps__bar"><span></span></div><p class="fsteps__label"></p>';
			submit.parentNode.insertBefore(progress, submit);
			steps.forEach(function (s) { submit.parentNode.insertBefore(s, submit); });
			steps[steps.length - 1].querySelector('.fstep__nav').appendChild(submit);
			// Remove rows left empty after moving the fields.
			form.querySelectorAll('.form__row').forEach(function (r) { if (!r.querySelector('.field')) r.remove(); });

			var current = 0;
			var show = function (i, focus) {
				current = i;
				steps.forEach(function (s, k) { s.hidden = k !== i; });
				progress.querySelector('span').style.width = ((i + 1) / steps.length * 100) + '%';
				progress.querySelector('.fsteps__label').textContent = "Étape " + (i + 1) + " sur " + steps.length;
				if (focus) { var f = steps[i].querySelector('select, textarea, input'); if (f) f.focus({ preventScroll: true }); }
			};
			form.addEventListener('click', function (e) {
				if (e.target.closest('.fstep__next')) { e.preventDefault(); show(Math.min(current + 1, steps.length - 1), true); }
				if (e.target.closest('.fstep__back')) { e.preventDefault(); show(Math.max(current - 1, 0), true); }
			});
			// Enter in a field of an earlier step moves on instead of submitting.
			form.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' && current < steps.length - 1 && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); show(current + 1, true); }
			});
			form.addEventListener('reset', function () { setTimeout(function () { show(0, false); }, 0); });
			// The calculator / package buttons jump straight to the last step if a package was chosen.
			document.querySelectorAll('[data-package], .smartcalc__cta').forEach(function (b) {
				b.addEventListener('click', function () { show(1, false); });
			});
			show(0, false);
		}
	}

	// ---------- Warn before leaving a half-filled form ----------
	if (form) {
		var dirty = false;
		form.addEventListener('input', function () { dirty = true; });
		form.addEventListener('submit', function () { dirty = false; });
		form.addEventListener('reset', function () { dirty = false; });
		window.addEventListener('beforeunload', function (e) {
			if (!dirty) return;
			e.preventDefault();
			e.returnValue = "Vous n'avez pas fini de vous inscrire – voulez-vous vraiment quitter ?";
			return e.returnValue;
		});
	}
})();
