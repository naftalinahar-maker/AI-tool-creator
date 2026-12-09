/* Nachman Productions – rotating headline, flipping price cards, confetti after a sent form,
   and an accessibility menu (text size, contrast, links, motion, readable font, statement). */
(function () {
	'use strict';
	var root = document.documentElement;
	var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
	var still = function () { return reduceMQ.matches || root.classList.contains('a11y-still'); };

	// ---------- Accessibility menu ----------
	var KEY = 'np-a11y';
	var state = { size: 0, contrast: false, links: false, still: false, font: false };
	try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) if (k in state) state[k] = saved[k]; } catch (e) { /* ignore */ }
	var SIZES = [1, 1.15, 1.3];
	var applyA11y = function () {
		root.style.setProperty('--a11y-zoom', SIZES[state.size] || 1);
		root.classList.toggle('a11y-zoom', state.size > 0);
		root.classList.toggle('a11y-contrast', !!state.contrast);
		root.classList.toggle('a11y-links', !!state.links);
		root.classList.toggle('a11y-still', !!state.still);
		root.classList.toggle('a11y-font', !!state.font);
		var v = document.querySelector('.hero__video');
		if (v) { if (state.still) v.pause(); else if (!reduceMQ.matches) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
		document.querySelectorAll('[data-a11y]').forEach(function (b) {
			var key = b.getAttribute('data-a11y');
			if (key in state && typeof state[key] === 'boolean') b.setAttribute('aria-pressed', state[key] ? 'true' : 'false');
		});
		var sz = document.querySelector('.a11y__size');
		if (sz) sz.textContent = Math.round((SIZES[state.size] || 1) * 100) + '%';
		try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
	};

	var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2" fill="currentColor"/><path d="M4 8.2c2.7.8 5.3 1.2 8 1.2s5.3-.4 8-1.2M12 9.4v5m0 0l-3.6 7M12 14.4l3.6 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	var wrap = document.createElement('div');
	wrap.className = 'a11y';
	wrap.innerHTML =
		'<button type="button" class="a11y__btn" aria-expanded="false" aria-controls="a11y-panel" aria-label="תפריט נגישות">' + ICON + '</button>' +
		'<div class="a11y__panel" id="a11y-panel" role="dialog" aria-label="תפריט נגישות" hidden>' +
			'<div class="a11y__head"><b>נגישות</b><button type="button" class="a11y__close" aria-label="סגירת תפריט הנגישות">×</button></div>' +
			'<div class="a11y__row"><span>גודל טקסט</span><div class="a11y__stepper">' +
				'<button type="button" data-a11y="smaller" aria-label="הקטנת טקסט">א-</button><span class="a11y__size" aria-live="polite">100%</span>' +
				'<button type="button" data-a11y="bigger" aria-label="הגדלת טקסט">א+</button></div></div>' +
			'<button type="button" class="a11y__opt" data-a11y="contrast" aria-pressed="false">ניגודיות גבוהה</button>' +
			'<button type="button" class="a11y__opt" data-a11y="links" aria-pressed="false">הדגשת קישורים</button>' +
			'<button type="button" class="a11y__opt" data-a11y="still" aria-pressed="false">עצירת אנימציות</button>' +
			'<button type="button" class="a11y__opt" data-a11y="font" aria-pressed="false">גופן קריא</button>' +
			'<button type="button" class="a11y__reset" data-a11y="reset">איפוס הגדרות</button>' +
			'<details class="a11y__statement"><summary>הצהרת נגישות</summary>' +
				'<p>אנחנו בנחמן הפקות רוצים שכל אחד יוכל להשתמש באתר בנוחות. באתר יש תפריט נגישות להגדלת טקסט, ניגודיות גבוהה, הדגשת קישורים, עצירת אנימציות וגופן קריא. האתר מותאם לניווט במקלדת, לקוראי מסך ולמכשירים ניידים, ותומך בהגדרת "הפחתת תנועה" של המכשיר.</p>' +
				'<p>אם נתקלתם בבעיית נגישות, נשמח לשמוע ולתקן: כתבו לנו דרך <a href="#contact">טופס יצירת הקשר</a> או בוואצאפ.</p>' +
				'<p class="a11y__date">עודכן: דצמבר 2026</p>' +
			'</details>' +
		'</div>';
	document.body.appendChild(wrap);
	var abtn = wrap.querySelector('.a11y__btn');
	var panel = wrap.querySelector('.a11y__panel');
	var setOpen = function (o) {
		panel.hidden = !o;
		abtn.setAttribute('aria-expanded', o ? 'true' : 'false');
		if (o) panel.querySelector('button').focus();
	};
	abtn.addEventListener('click', function () { setOpen(panel.hidden); });
	wrap.querySelector('.a11y__close').addEventListener('click', function () { setOpen(false); abtn.focus(); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); abtn.focus(); } });
	document.addEventListener('click', function (e) { if (!panel.hidden && !wrap.contains(e.target)) setOpen(false); });
	panel.querySelector('a[href="#contact"]').addEventListener('click', function () { setOpen(false); });
	panel.addEventListener('click', function (e) {
		var b = e.target.closest('[data-a11y]');
		if (!b) return;
		var a = b.getAttribute('data-a11y');
		if (a === 'bigger') state.size = Math.min(SIZES.length - 1, state.size + 1);
		else if (a === 'smaller') state.size = Math.max(0, state.size - 1);
		else if (a === 'reset') state = { size: 0, contrast: false, links: false, still: false, font: false };
		else state[a] = !state[a];
		applyA11y();
	});
	applyA11y();

	// ---------- Rotating headline ----------
	var h1 = document.querySelector('.hero__title');
	var CFG = window.NP_CONFIG || {};
	var words = (CFG.rotator && CFG.rotator.length) ? CFG.rotator.filter(Boolean) : ['סרטים', 'רילס', 'סרטוני עסקים', 'סרטוני יוטיוב', 'טיולים', 'מזכרות'];
	var WORD = 'סרטים';
	for (var wq = 0; wq < words.length; wq++) if (h1 && h1.textContent.indexOf(words[wq]) > -1) { WORD = words[wq]; break; }
	if (words.indexOf(WORD) < 0) words.unshift(WORD);
	if (h1 && words.length > 1 && h1.textContent.indexOf(WORD) > -1 && !h1.querySelector('.rotator')) {
		var full = h1.textContent.trim();
		h1.setAttribute('aria-label', full);
		var walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
		var node;
		while ((node = walker.nextNode())) {
			var at = node.nodeValue.indexOf(WORD);
			if (at === -1) continue;
			var after = node.splitText(at);
			after.nodeValue = after.nodeValue.slice(WORD.length);
			var span = document.createElement('span');
			span.className = 'rotator';
			span.setAttribute('aria-hidden', 'true');
			span.textContent = WORD;
			after.parentNode.insertBefore(span, after);
			break;
		}
		var rot = h1.querySelector('.rotator');
		var wi = words.indexOf(WORD);
		var typeTo = function (target, done) {
			var cur = rot.textContent;
			var del = function () {
				if (cur.length) { cur = cur.slice(0, -1); rot.textContent = cur; setTimeout(del, 45); }
				else add(0);
			};
			var add = function (i) {
				if (i <= target.length) { rot.textContent = target.slice(0, i); setTimeout(function () { add(i + 1); }, 85); }
				else done();
			};
			del();
		};
		var cycle = function () {
			if (still() || document.hidden) { setTimeout(cycle, 2600); return; }
			wi = (wi + 1) % words.length;
			typeTo(words[wi], function () { setTimeout(cycle, 2200); });
		};
		if (!reduceMQ.matches) { rot.classList.add('is-typing'); setTimeout(cycle, 2600); }
	}

	// ---------- Flipping price cards ----------
	var FIT = [
		'מתאים לסרט אחד – מזכרת, מתנה או רילס בודד.',
		'מתאים למי שמעלה תוכן לרשתות באופן קבוע.',
		'הכי משתלם לעסקים ויוצרים שצריכים הרבה תוכן.'
	];
	var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	document.querySelectorAll('.plan').forEach(function (plan, i) {
		if (plan.querySelector('.plan__inner')) return;
		var list = plan.querySelector('.plan__list');
		var name = plan.querySelector('.plan__name');
		if (!list || !name) return;
		var badge = plan.querySelector('.plan__badge');
		var inner = document.createElement('div');
		inner.className = 'plan__inner';
		var front = document.createElement('div');
		front.className = 'plan__face plan__front';
		var back = document.createElement('div');
		back.className = 'plan__face plan__back';
		Array.prototype.slice.call(plan.childNodes).forEach(function (n) { if (n !== badge) front.appendChild(n); });
		back.innerHTML = '<h3 class="plan__name">' + name.textContent + '</h3><p class="plan__fit">' + (FIT[i] || '') + '</p>';
		back.appendChild(list);
		var cta = front.querySelector('.btn');
		var more = document.createElement('button');
		more.type = 'button';
		more.className = 'plan__flip';
		more.textContent = 'מה כלול? ↻';
		front.insertBefore(more, cta);
		var backBtn = document.createElement('button');
		backBtn.type = 'button';
		backBtn.className = 'plan__flip';
		backBtn.textContent = '↻ חזרה למחיר';
		back.appendChild(backBtn);
		// The back gets its own order button; it hands off to the front one (which carries the package hooks).
		if (cta) {
			var cta2 = cta.cloneNode(true);
			cta2.removeAttribute('data-package');
			cta2.addEventListener('click', function (e) {
				e.preventDefault();
				flip(false);
				setTimeout(function () { cta.click(); }, 0);
			});
			back.insertBefore(cta2, backBtn);
		}
		inner.appendChild(front); inner.appendChild(back);
		plan.appendChild(inner);
		plan.classList.add('plan--flip');
		var flip = function (on) {
			plan.classList.toggle('is-flipped', on);
			if ('inert' in front) { front.inert = on; back.inert = !on; }
			else { front.setAttribute('aria-hidden', on ? 'true' : 'false'); back.setAttribute('aria-hidden', on ? 'false' : 'true'); }
		};
		flip(false);
		more.addEventListener('click', function () { flip(true); backBtn.focus({ preventScroll: true }); });
		backBtn.addEventListener('click', function () { flip(false); more.focus({ preventScroll: true }); });
		if (canHover) {
			plan.addEventListener('mouseenter', function () { flip(true); });
			plan.addEventListener('mouseleave', function () { flip(false); });
		}
	});

	// ---------- Confetti when the form is sent ----------
	var confetti = function () {
		if (still()) return;
		var c = document.createElement('canvas');
		c.className = 'confetti';
		c.setAttribute('aria-hidden', 'true');
		document.body.appendChild(c);
		var ctx = c.getContext('2d');
		var dpr = Math.min(2, window.devicePixelRatio || 1);
		var W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
		var colors = ['#ffcf5a', '#ff8a1f', '#e2410f', '#ffffff', '#25d366'];
		var parts = [];
		for (var i = 0; i < 160; i++) {
			parts.push({
				x: W / 2 + (Math.random() - .5) * W * .3, y: H * .55,
				vx: (Math.random() - .5) * 18 * dpr, vy: (-Math.random() * 18 - 8) * dpr,
				s: (Math.random() * 7 + 5) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
				c: colors[i % colors.length]
			});
		}
		var start = performance.now();
		(function frame(t) {
			var age = t - start;
			ctx.clearRect(0, 0, W, H);
			ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 1800) / 900);
			parts.forEach(function (p) {
				p.vy += .45 * dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
				ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
				ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
			});
			if (age < 2700) requestAnimationFrame(frame); else c.remove();
		})(start);
	};
	var ok = document.querySelector('#form-ok, .form__msg--ok');
	if (ok) {
		if (!ok.hidden) setTimeout(confetti, 300); // WordPress: shown after the redirect
		new MutationObserver(function () { if (!ok.hidden) confetti(); }).observe(ok, { attributes: true, attributeFilter: ['hidden'] });
	}
})();

/* ---------- Dragon on a logo click + install as an app ---------- */
(function () {
	'use strict';
	var toast = function (text) {
		var t = document.createElement('div');
		t.className = 'np-toast';
		t.setAttribute('role', 'status');
		t.textContent = text;
		document.body.appendChild(t);
		requestAnimationFrame(function () { t.classList.add('is-on'); });
		setTimeout(function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 400); }, 3200);
	};
	var root = document.documentElement;
	var still = function () {
		return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || root.classList.contains('a11y-still');
	};
	var dragon = function () {
		if (still()) return;
		var d = document.createElement('div');
		d.className = 'egg-dragon';
		d.setAttribute('aria-hidden', 'true');
		d.innerHTML = '<span class="egg-dragon__fire">🔥</span><span class="egg-dragon__body">🐉</span>';
		document.body.appendChild(d);
		setTimeout(function () { d.remove(); }, 3600);
	};
	var brand = document.querySelector('.brand');
	if (brand && document.querySelector('.hero')) {
		brand.addEventListener('click', function (e) {
			e.preventDefault(); // on the home page the logo scrolls to the top instead of reloading
			window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
			if (!document.querySelector('.egg-dragon')) dragon();
		});
	}
	// Install as an app (only where the site ships a web app manifest).
	if ('serviceWorker' in navigator && document.querySelector('link[rel="manifest"]') && location.protocol === 'https:') {
		window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
	}
	var deferred = null;
	window.addEventListener('beforeinstallprompt', function (e) {
		e.preventDefault();
		deferred = e;
		var bottom = document.querySelector('.site-footer__bottom');
		if (!bottom || bottom.querySelector('.install-btn')) return;
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'install-btn';
		b.textContent = '📲 התקינו את האתר כאפליקציה';
		b.addEventListener('click', function () {
			if (!deferred) return;
			deferred.prompt();
			deferred.userChoice.then(function () { deferred = null; b.remove(); });
		});
		bottom.insertBefore(b, bottom.lastElementChild);
	});
	window.addEventListener('appinstalled', function () {
		var b = document.querySelector('.install-btn');
		if (b) b.remove();
		toast('✅ האתר הותקן כאפליקציה!');
	});
})();

/* np-hero-lazy: the background video starts downloading only after the page has finished loading
   (reduced-motion visitors keep the still poster). If the phone blocks autoplay (e.g. battery saver),
   it starts on the first touch instead. */
(function () {
	'use strict';
	var v = document.querySelector('.hero__video[data-src]');
	if (!v) return;
	if ((window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
		document.documentElement.classList.contains('a11y-still')) return;
	var kick = function () {
		if (!document.documentElement.classList.contains('a11y-still')) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
		window.removeEventListener('pointerdown', kick); window.removeEventListener('scroll', kick);
	};
	var go = function () {
		v.muted = true;
		v.src = v.getAttribute('data-src');
		v.removeAttribute('data-src');
		var p = v.play();
		if (p && p.catch) p.catch(function () {
			window.addEventListener('pointerdown', kick, { passive: true });
			window.addEventListener('scroll', kick, { passive: true });
		});
	};
	if (document.readyState === 'complete') setTimeout(go, 300);
	else window.addEventListener('load', function () { setTimeout(go, 300); });
})();

/* np-game: the "catch the dragon" game is downloaded only when someone presses play. */
(function () {
	'use strict';
	var btn = document.querySelector('[data-np-game]');
	if (!btn) return;
	// Scores are not kept; also clear a record saved by an earlier version of the game.
	try { localStorage.removeItem('np-game-best'); } catch (e) { /* ignore */ }
	btn.addEventListener('click', function () {
		if (window.npGame) { window.npGame.open(); return; }
		btn.disabled = true;
		var s = document.createElement('script');
		s.src = btn.getAttribute('data-np-game');
		s.onload = s.onerror = function () { btn.disabled = false; };
		document.body.appendChild(s);
	});
})();

/* np-hanukkah: a festive strip with a menorah showing tonight's candles, only during Hanukkah
   (dates come from the Hebrew calendar, so it works every year by itself). */
(function () {
	'use strict';
	var fmt;
	try { fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }); } catch (e) { return; }
	var heb = function (d) {
		var o = {};
		fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
		return { m: o.month, d: +o.day };
	};
	var isFirstDay = function (d) { var h = heb(d); return h.m === 'Kislev' && h.d === 25; };
	var today = new Date(), day = 864e5, candles = 0;
	var forced = /[?&]hanukkah=(\d)/.exec(location.search);
	if (forced) candles = Math.min(8, Math.max(1, +forced[1]));
	else if (isFirstDay(new Date(+today + day))) candles = 1;          // the evening before: first candle
	else for (var k = 0; k < 8; k++) {
		if (isFirstDay(new Date(+today - k * day))) { candles = Math.min(8, k + 2); break; }
	}
	if (!candles) return;
	document.documentElement.classList.add('is-hanukkah');

	// Hanukkah-only game: the dreidel. Its code is downloaded only when someone presses play.
	var fx = document.querySelector('script[src*="/fx.js"], script[src^="fx.js"], script[src*="assets/js/fx.js"]');
	var gameSrc = fx ? fx.src.replace(/fx\.js(\?[^#]*)?$/, 'sevivon.js$1') : '';
	function playSevivon(btn) {
		if (window.npSevivon) { window.npSevivon.open(); return; }
		if (!gameSrc) return;
		if (btn) btn.disabled = true;
		var sc = document.createElement('script');
		sc.src = gameSrc;
		sc.onload = sc.onerror = function () { if (btn) btn.disabled = false; };
		document.body.appendChild(sc);
	}
	var gameSec = document.querySelector('#game .container');
	if (gameSec) {
		var gb = document.createElement('div');
		gb.className = 'hnk-game';
		gb.innerHTML = '<p class="hnk-game__tag">🕎 רק בחנוכה!</p><button class="btn btn--ghost" type="button">🎲 משחק חנוכה: סביבון נחמן</button>';
		gb.querySelector('button').addEventListener('click', function () { playSevivon(this); });
		gameSec.appendChild(gb);
	}
	try { if (sessionStorage.getItem('np-hanukkah-off')) return; } catch (e) { /* ignore */ }

	var NAMES = ['', 'הנר הראשון', 'הנר השני', 'הנר השלישי', 'הנר הרביעי', 'הנר החמישי', 'הנר השישי', 'הנר השביעי', 'הנר השמיני'];
	var svg = '<svg class="hnk__menorah" viewBox="0 0 180 96" aria-hidden="true">';
	var slots = [0, 1, 2, 3, 5, 6, 7, 8];
	var lit = slots.slice(8 - candles);                                  // first candle is on the right
	for (var i = 0; i < 9; i++) {
		var x = 10 + i * 20, top = i === 4 ? 14 : 26, on = i === 4 || lit.indexOf(i) > -1;
		svg += '<rect x="' + (x - 3) + '" y="' + top + '" width="6" height="' + (50 - top) + '" rx="2" fill="#f4ede6"/>';
		if (on) svg += '<path class="hnk__flame" style="animation-delay:' + (i * 0.13).toFixed(2) + 's" d="M' + x + ' ' + (top - 14) +
			'c5 6 5 10 0 13c-5-3-5-7 0-13z" fill="url(#hnkf)"/>';
	}
	svg += '<path d="M10 50h160M90 50v30M62 86h56" stroke="#ffcf5a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
		'<defs><linearGradient id="hnkf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e2410f"/><stop offset=".55" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ffcf5a"/></linearGradient></defs></svg>';

	var bar = document.createElement('div');
	bar.className = 'hnk';
	bar.setAttribute('role', 'note');
	bar.innerHTML = svg +
		'<p class="hnk__text"><b>חנוכה שמח! 🕎</b> <span>הערב מדליקים את ' + NAMES[candles] + '. נחמן הפקות מאחלים חג מלא אור 🍩</span></p>' +
		'<button class="hnk__play" type="button">🎲 שחקו בסביבון</button>' +
		'<button class="hnk__close" type="button" aria-label="סגירת ברכת החג">✕</button>';
	bar.querySelector('.hnk__play').addEventListener('click', function () { playSevivon(this); });
	bar.querySelector('.hnk__close').addEventListener('click', function () {
		bar.remove();
		try { sessionStorage.setItem('np-hanukkah-off', '1'); } catch (e) { /* ignore */ }
	});
	var header = document.querySelector('.site-header');
	document.body.insertBefore(bar, header || document.body.firstChild);
})();

/* np-quiz: "which package suits you?" – three quick questions, then a recommendation that
   preselects the package in the contact form. Prices are read from the pricing cards. */
(function () {
	'use strict';
	var box = document.querySelector('[data-quiz]');
	if (!box) return;
	var qs = box.querySelectorAll('.quiz__q');
	var result = box.querySelector('.quiz__result');
	var dots = box.querySelectorAll('.quiz__dot');
	var plans = document.querySelectorAll('#pricing .plan');
	var info = Array.prototype.map.call(plans, function (pl) {
		var a = pl.querySelector('[data-package]'), n = pl.querySelector('.plan__name'), pr = pl.querySelector('.plan__price .num');
		return { pkg: a ? a.getAttribute('data-package') : '', name: n ? n.textContent.trim() : '', price: pr ? +pr.textContent.replace(/[^0-9.]/g, '') : 0 };
	});
	var answers = [];
	var WHY = {
		event: 'מושלם כדי לשמור את הרגעים הכי חשובים – ערוך, מרגש ומוכן לשיתוף עם המשפחה.',
		social: 'לתוכן ברשתות – עריכה קצבית שגורמת לאנשים להישאר עד הסוף.',
		biz: 'סרטון מקצועי לעסק, במחיר שלא פוגע ברווח.'
	};
	function show(i) {
		Array.prototype.forEach.call(qs, function (q, k) { q.hidden = k !== i; });
		result.hidden = i < qs.length;
		Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('is-on', k <= i); });
		var cur = i < qs.length ? qs[i] : result;
		cur.classList.remove('quiz__anim'); void cur.offsetWidth; cur.classList.add('quiz__anim');
	}
	function finish() {
		var idx = answers[1] === '20' ? 2 : answers[1] === '10' ? 1 : 0;
		var p = info[idx] || {}, single = info[0] ? info[0].price : 0;
		var why = WHY[answers[0]] || '';
		if (idx > 0 && single) {
			var count = idx === 1 ? 10 : 20, save = count * single - p.price;
			if (save > 0) why += ' בחבילה הזאת כל סרטון יוצא ₪' + Math.round(p.price / count * 10) / 10 + ', וחוסכים ₪' + save + '.';
		} else if (answers[0] !== 'event' && info[1] && single) {
			why += ' טיפ: אם תעלו תוכן באופן קבוע, חבילת 10 חוסכת ₪' + (10 * single - info[1].price) + '.';
		}
		why += answers[2] === 'xl' ? ' הסרטון ארוך מחצי שעה? כתבו לנו ונמצא פתרון – למשל לחלק אותו לכמה סרטונים.' : ' כל סרטון עד חצי שעה כלול במחיר.';
		result.querySelector('.quiz__name').textContent = p.name || '';
		result.querySelector('.quiz__price').textContent = p.price ? '₪' + p.price : '';
		result.querySelector('.quiz__why').textContent = why;
		result.querySelector('.quiz__cta').setAttribute('data-package', p.pkg || '');
		show(qs.length);
	}
	box.addEventListener('click', function (e) {
		var opt = e.target.closest('.quiz__opt');
		if (opt) {
			var q = opt.closest('.quiz__q'), i = Array.prototype.indexOf.call(qs, q);
			answers[i] = opt.getAttribute('data-v');
			if (i + 1 < qs.length) show(i + 1); else finish();
			var next = box.querySelector('.quiz__q:not([hidden]) .quiz__opt, .quiz__result:not([hidden]) .quiz__cta');
			if (next && e.detail === 0) next.focus();
			return;
		}
		if (e.target.closest('.quiz__again')) { answers = []; show(0); var f = box.querySelector('.quiz__opt'); if (f) f.focus(); }
	});
	show(0);
})();

/* np-offline: tell visitors when they are offline (the site keeps working from the saved copy). */
(function () {
	'use strict';
	var t = null;
	function note(off) {
		if (!t) {
			t = document.createElement('div');
			t.className = 'offline-note';
			t.setAttribute('role', 'status');
			document.body.appendChild(t);
		}
		t.textContent = off ? '📴 אין חיבור לאינטרנט – האתר עובד מהעותק השמור. סרטונים ושליחת טופס יחזרו כשהחיבור יחזור.' : '✅ החיבור חזר!';
		t.classList.add('is-on');
		clearTimeout(t._h);
		if (!off) t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2500);
	}
	window.addEventListener('offline', function () { note(true); });
	window.addEventListener('online', function () { note(false); });
	if (navigator.onLine === false) note(true);
})();

/* np-share: share the site with the phone's share menu (falls back to WhatsApp). */
(function () {
	'use strict';
	var btns = document.querySelectorAll('[data-np-share]');
	if (!btns.length) return;
	var canon = document.querySelector('link[rel="canonical"]');
	var url = canon ? canon.href : location.href.split('#')[0];
	var text = 'נחמן הפקות – עריכת סרטים מקצועית במחיר הכי זול, סרטון מ-₪20 🎬';
	Array.prototype.forEach.call(btns, function (b) {
		b.addEventListener('click', function () {
			if (navigator.share) {
				navigator.share({ title: 'נחמן הפקות', text: text, url: url }).catch(function () { /* closed */ });
			} else {
				window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
			}
		});
	});
})();

/* np-gift: gift card order form with a live card preview. The order goes to Nachman by email
   (or WhatsApp when the site has no email service); the personal code is sent after payment. */
(function () {
	'use strict';
	var form = document.querySelector('[data-gift]');
	if (!form) return;
	var sel = form.querySelector('[data-gift-pkg]');
	var card = document.querySelector('.gcard');
	var ok = form.querySelector('.gift__ok'), err = form.querySelector('.gift__err');
	// Packages come from the pricing cards, so prices stay in one place.
	Array.prototype.forEach.call(document.querySelectorAll('#pricing .plan'), function (pl) {
		var n = pl.querySelector('.plan__name'), pr = pl.querySelector('.plan__price .num');
		if (!n) return;
		var o = document.createElement('option');
		o.textContent = o.value = n.textContent.trim() + (pr ? ' – ₪' + pr.textContent.trim() : '');
		sel.appendChild(o);
	});
	var DEF = { to: 'מי שמקבל/ת', msg: 'כאן תופיע ההקדשה שלכם', from: '…' };
	function val(n) { return (form.elements[n].value || '').trim(); }
	// Plain text only for the email (no emoji or special symbols), exactly like the regular contact form.
	function plain(t) { return t.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\r/g, ''); }
	function paint() {
		card.querySelector('[data-g="to"]').textContent = val('gift_to') || DEF.to;
		card.querySelector('[data-g="from"]').textContent = val('gift_from') || DEF.from;
		card.querySelector('[data-g="msg"]').textContent = val('gift_msg') || DEF.msg;
		card.querySelector('[data-g="pkg"]').textContent = 'עריכה מקצועית במתנה: ' + (sel.value || '');
	}
	form.addEventListener('input', paint);
	form.addEventListener('change', paint);
	paint();

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		ok.hidden = true; err.hidden = true;
		var bad = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (f) { return !f.checkValidity(); });
		if (bad.length) { bad[0].focus(); bad[0].reportValidity && bad[0].reportValidity(); return; }
		var msg = 'הזמנת כרטיס מתנה\nלמי: ' + val('gift_to') + '\nממי: ' + val('gift_from') +
			'\nמה: ' + sel.value + '\nהקדשה: ' + (val('gift_msg') || '—') + '\nמייל של המזמין: ' + val('gift_email');
		var contact = document.querySelector('form[name="contact"][data-service]');
		var btn = form.querySelector('button[type="submit"]');
		if (!contact || !window.fetch) {
			window.open('https://wa.me/972584488148?text=' + encodeURIComponent(msg), '_blank', 'noopener');
			ok.hidden = false;
			return;
		}
		btn.disabled = true;
		fetch('https://api.emailjs.com/api/v1.0/email/send', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				service_id: contact.getAttribute('data-service'),
				template_id: contact.getAttribute('data-template'),
				user_id: contact.getAttribute('data-key'),
				template_params: { name: val('gift_from'), email: val('gift_email'), film_type: 'כרטיס מתנה', 'package': sel.value, message: plain(msg) }
			})
		}).then(function (r) {
			if (r.ok) { form.reset(); paint(); ok.hidden = false; return; }
			return r.text().then(function (t) { throw new Error(r.status + ' ' + t); });
		}).catch(function (x) {
			// Show the technical reason (helps fixing it) and a WhatsApp button so the order still gets through.
			var why = err.querySelector('.gift__why');
			if (!why) {
				why = document.createElement('small'); why.className = 'gift__why'; err.appendChild(why);
				var wa = document.createElement('a'); wa.className = 'btn btn--ghost btn--sm gift__wa'; wa.target = '_blank'; wa.rel = 'noopener';
				wa.textContent = '💬 שלחו את ההזמנה בוואטסאפ'; err.appendChild(wa);
			}
			why.textContent = String(x && x.message || x);
			err.querySelector('.gift__wa').href = 'https://wa.me/972584488148?text=' + encodeURIComponent(msg);
			err.hidden = false;
		}).then(function () {
			btn.disabled = false;
			(ok.hidden ? err : ok).scrollIntoView({ block: 'center', behavior: 'smooth' });
		});
	});
})();

/* np-easter: secret dragon rain. Type "נחמן" / "nachman" / "dragon" on the keyboard,
   or tap the © line at the bottom of the page 5 times quickly. */
(function () {
	'use strict';
	var busy = false;
	function rain() {
		if (busy) return;
		busy = true;
		var still = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('a11y-still');
		var box = document.createElement('div');
		box.className = 'dragon-rain';
		box.setAttribute('aria-hidden', 'true');
		var ICONS = ['🐉', '🐉', '🐉', '🔥', '🐲', '✨'];
		var n = still ? 0 : (window.innerWidth < 600 ? 28 : 46);
		for (var i = 0; i < n; i++) {
			var d = document.createElement('span');
			d.textContent = ICONS[Math.floor(Math.random() * ICONS.length)];
			d.style.left = (Math.random() * 100) + '%';
			d.style.fontSize = (22 + Math.random() * 34) + 'px';
			d.style.animationDuration = (2.2 + Math.random() * 2.2) + 's';
			d.style.animationDelay = (Math.random() * 1.6) + 's';
			box.appendChild(d);
		}
		var msg = document.createElement('div');
		msg.className = 'dragon-rain__msg';
		msg.setAttribute('role', 'status');
		msg.textContent = '🐉 מצאתם את הסוד של נחמן הפקות!';
		document.body.appendChild(box);
		document.body.appendChild(msg);
		setTimeout(function () { box.remove(); msg.remove(); busy = false; }, 5200);
	}
	var typed = '';
	document.addEventListener('keydown', function (e) {
		var t = e.target;
		if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
		if (!e.key || e.key.length !== 1) return;
		typed = (typed + e.key.toLowerCase()).slice(-8);
		if (/(נחמן|nachman|dragon)$/.test(typed)) { typed = ''; rain(); }
	});
	var copy = document.querySelector('.site-footer__bottom > span:first-child');
	if (copy) {
		var taps = [];
		copy.addEventListener('click', function () {
			var now = Date.now();
			taps = taps.filter(function (x) { return now - x < 2500; });
			taps.push(now);
			if (taps.length >= 5) { taps = []; rain(); }
		});
	}
	window.npDragonRain = rain;
})();

/* np-night: between 22:00 and 6:00 the site gets a starry night look with a moon,
   and the contact form says replies come in the morning. */
(function () {
	'use strict';
	var forced = /[?&]night=1/.test(location.search);
	var h = new Date().getHours();
	if (!forced && !(h >= 22 || h < 6)) return;
	var root = document.documentElement;
	root.classList.add('is-night');
	var sky = document.createElement('div');
	sky.className = 'night-sky';
	sky.setAttribute('aria-hidden', 'true');
	var n = window.innerWidth < 600 ? 40 : 80, html = '';
	for (var i = 0; i < n; i++) {
		var size = Math.random() < 0.15 ? 3 : (Math.random() < 0.5 ? 2 : 1);
		html += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;width:' + size + 'px;height:' + size +
			'px;animation-delay:' + (Math.random() * 4).toFixed(2) + 's"></i>';
	}
	sky.innerHTML = html;
	document.body.appendChild(sky);
	var hero = document.querySelector('.hero');
	if (hero) {
		var moon = document.createElement('div');
		moon.className = 'night-moon';
		moon.setAttribute('aria-hidden', 'true');
		hero.appendChild(moon);
	}
	var form = document.querySelector('#contact form');
	if (form) {
		var note = document.createElement('p');
		note.className = 'night-note';
		note.textContent = '🌙 לילה טוב! אפשר לשלוח עכשיו – נחמן יענה מחר בבוקר.';
		form.parentNode.insertBefore(note, form);
	}
})();

/* np-ba: before/after slider */
(function(){
	var box=document.querySelector('[data-ba]'); if(!box) return;
	var wrap=box.parentNode;
	var range=box.querySelector('.ba__range'), vA=box.querySelector('.ba__after'), vB=box.querySelector('.ba__before');
	var bPlay=wrap.querySelector('[data-ba-play]'), bSnd=wrap.querySelector('[data-ba-sound]'), seek=wrap.querySelector('.ba__seek'), tm=wrap.querySelector('.ba__time');
	var soundOn=false;
	function snd(){ var b4=range.value>50; vA.muted=!soundOn||b4; vB.muted=!soundOn||!b4; }
	function set(v){ box.style.setProperty('--pos', v+'%'); snd(); }
	range.addEventListener('input', function(){ set(range.value); });
	var still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
	var started=false, seeking=false;
	function fmt(t){ t=Math.floor(t||0); return Math.floor(t/60)+':'+('0'+t%60).slice(-2); }
	function both(fn){ [vA,vB].forEach(fn); }
	function play(){ both(function(v){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }); }
	function ui(){ if(bPlay) bPlay.textContent = vA.paused ? '▶' : '⏸'; }
	function start(autoplay){
		if(started) return; started=true;
		both(function(v){ v.preload='auto'; v.src=v.getAttribute('data-src'); v.load(); });
		if(autoplay) play();
		vA.addEventListener('play',ui); vA.addEventListener('pause',ui);
		vA.addEventListener('timeupdate', function(){
			if(!seeking && vA.duration) seek.value=Math.round(vA.currentTime/vA.duration*1000);
			tm.textContent=fmt(vA.currentTime)+' / '+fmt(vA.duration);
		});
		setInterval(function(){
			if(vB.readyState<2) return;
			if(Math.abs(vB.currentTime-vA.currentTime)>0.2) vB.currentTime=vA.currentTime;
			if(vA.paused && !vB.paused) vB.pause();
			if(!vA.paused && vB.paused) vB.play().catch(function(){});
		}, 400);
	}
	if(bPlay) bPlay.addEventListener('click', function(){ if(!started){ start(true); return; } if(vA.paused) play(); else both(function(v){ v.pause(); }); });
	if(bSnd) bSnd.addEventListener('click', function(){ if(!started) start(true); soundOn=!soundOn; snd(); if(soundOn && vA.paused) play(); bSnd.textContent = soundOn ? '🔊' : '🔇'; bSnd.setAttribute('aria-label', soundOn?'השתקה':'הפעלת קול'); });
	seek.addEventListener('input', function(){ seeking=true; if(!started) start(false); if(vA.duration){ var t=seek.value/1000*vA.duration; vA.currentTime=t; vB.currentTime=t; } });
	seek.addEventListener('change', function(){ seeking=false; });
	if(still){ if(bPlay) bPlay.textContent='▶'; return; }
	if('IntersectionObserver' in window){
		var io=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ start(true); io.disconnect(); } }, {rootMargin:'200px'});
		io.observe(box);
	} else start(true);
})();

/* np-sound: a soft camera "click" on buttons and links, with an on/off switch next to the theme button. */
(function () {
	'use strict';
	var KEY = 'np-sound', on = true, ctx = null;
	try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* ignore */ }
	var AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return;
	function shutter() {
		if (!on) return;
		try {
			ctx = ctx || new AC();
			if (ctx.state === 'suspended') ctx.resume();
			var t = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.09);
			var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
			for (var i = 0; i < len; i++) {
				var env = i < len * 0.35 ? Math.exp(-i / (len * 0.05)) : 0.55 * Math.exp(-(i - len * 0.35) / (len * 0.06));
				d[i] = (Math.random() * 2 - 1) * env;
			}
			var src = ctx.createBufferSource(); src.buffer = buf;
			var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.8;
			var g = ctx.createGain(); g.gain.value = 0.35;
			src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
		} catch (e) { /* ignore */ }
	}
	window.npClick = shutter;
	document.addEventListener('click', function (e) {
		var el = e.target.closest && e.target.closest('a, button, summary, [role="button"], input[type="submit"]');
		if (el && !el.classList.contains('sound-toggle')) shutter();
	}, true);
	function label(b) {
		b.setAttribute('aria-pressed', on ? 'true' : 'false');
		b.setAttribute('aria-label', on ? 'השתקת צלילי לחיצה' : 'הפעלת צלילי לחיצה');
		b.querySelector('.sound-toggle__icon').textContent = on ? '🔊' : '🔇';
		b.querySelector('.theme-toggle__label').textContent = on ? 'צלילים: פועלים' : 'צלילים: כבויים';
	}
	Array.prototype.forEach.call(document.querySelectorAll('.theme-toggle:not(.sound-toggle)'), function (t) {
		var b = document.createElement('button');
		b.type = 'button'; b.className = 'theme-toggle sound-toggle';
		b.innerHTML = '<span class="sound-toggle__icon" aria-hidden="true"></span><span class="theme-toggle__label"></span>';
		label(b);
		b.addEventListener('click', function () {
			on = !on;
			try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ }
			Array.prototype.forEach.call(document.querySelectorAll('.sound-toggle'), label);
			shutter();
		});
		t.parentNode.insertBefore(b, t.nextSibling);
	});
})();

/* np-bday: Nachman's birthday (7 Tevet, Hebrew calendar) - balloons, a banner and 25% off that day.
   ?bday=1 forces it (for testing). */
(function () {
	'use strict';
	var B = (window.NP_CONFIG && window.NP_CONFIG.birthday) || {};
	var MONTHS = { 'תשרי': ['Tishri'], 'חשוון': ['Heshvan'], 'חשון': ['Heshvan'], 'כסלו': ['Kislev'], 'טבת': ['Tevet'], 'שבט': ['Shevat'],
		'אדר': ['Adar', 'Adar II'], 'אדר א': ['Adar I'], 'אדר ב': ['Adar II'], 'ניסן': ['Nisan'], 'אייר': ['Iyar'], 'סיוון': ['Sivan'], 'סיון': ['Sivan'],
		'תמוז': ['Tamuz'], 'אב': ['Av'], 'אלול': ['Elul'] };
	var bMonth = MONTHS[String(B.month || 'טבת').replace(/['׳"״]/g, '').trim()] || ['Tevet'], bDay = +B.day || 7;
	var pct = Math.max(0, Math.min(90, +(B.discount != null ? B.discount : 25))), factor = 1 - pct / 100;
	var forced = /[?&]bday=1/.test(location.search), is = forced;
	if (!is) {
		try {
			var o = {};
			new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
			is = bMonth.indexOf(o.month) > -1 && +o.day === bDay;
		} catch (e) { return; }
	}
	if (!is) return;
	window.npBirthday = true;
	document.documentElement.classList.add('is-bday');
	// birthday look: a round, fun font, flags under the header and slow balloons in the background
	var fl = document.createElement('link'); fl.rel = 'stylesheet';
	fl.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&display=swap';
	document.head.appendChild(fl);
	var hdr = document.querySelector('.site-header');
	if (hdr) {
		var bun = document.createElement('div'); bun.className = 'bday-bunting'; bun.setAttribute('aria-hidden', 'true');
		for (var bi = 0; bi < 40; bi++) bun.appendChild(document.createElement('i'));
		hdr.appendChild(bun);
	}
	var fl2 = document.createElement('div'); fl2.className = 'bday-float'; fl2.setAttribute('aria-hidden', 'true');
	['🎈', '🎈', '🎁', '🎈', '🎉', '🎈'].forEach(function (e, k) {
		var sp = document.createElement('span'); sp.textContent = e;
		sp.style.left = (5 + k * 16 + Math.random() * 8) + '%';
		sp.style.animationDuration = (18 + Math.random() * 14) + 's';
		sp.style.animationDelay = (-Math.random() * 25) + 's';
		fl2.appendChild(sp);
	});
	document.body.insertBefore(fl2, document.body.firstChild);
	// "About me": today I'm celebrating!
	var ab = document.querySelector('#about .about__body');
	if (ab && !ab.querySelector('.about__bday')) {
		// the age he turns today = this Hebrew year - the Hebrew year he was born (site settings)
		var age = null, tp = ab.querySelector('.about__text p');
		try {
			var hy = 0;
			new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' }).formatToParts(new Date()).forEach(function (p) { if (p.type === 'year') hy = +p.value; });
			if (hy && +B.year) age = hy - +B.year;
		} catch (e) { /* ignore */ }
		if (!(age > 0 && age < 120)) { age = null; if (tp) { var am = /בן (\d{1,2})/.exec(tp.textContent); if (am) age = +am[1]; } }
		if (tp && age) tp.innerHTML = tp.innerHTML.replace(/בן \d{1,2}/, 'בן ' + age);
		var badge = document.createElement('p'); badge.className = 'about__bday';
		badge.innerHTML = '🎂 <strong>היום אני חוגג יום הולדת' + (age ? ' ' + age : '') + '!</strong> 🎉<br><span>תודה שבאתם לחגוג איתי – ולכבוד זה, כל הזמנה היום' + (pct ? ' ב-' + pct + '% הנחה' : ' מקבלת יחס של יום הולדת') + ' 🎈</span>';
		var h2 = ab.querySelector('.section__title');
		(h2 || ab.firstChild).insertAdjacentElement(h2 ? 'afterend' : 'beforebegin', badge);
	}
	var still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('a11y-still');
	var nis = function (n) { return '₪' + (Math.round(n * 100) / 100); };

	// Banner
	var bar = document.createElement('div');
	bar.className = 'bday-bar'; bar.setAttribute('role', 'status');
	bar.innerHTML = '<span class="bday-bar__cake" aria-hidden="true">🎂</span><span class="bday-bar__txt"><strong>היום יום ההולדת של נחמן!</strong> ' + (pct ? 'לכבוד זה: <b>' + pct + '% הנחה</b> על כל הזמנה שנשלחת היום 🎉' : 'תודה שאתם כאן 🎉') + '</span>';
	var main = document.querySelector('main') || document.body.firstChild;
	main.parentNode.insertBefore(bar, main);

	window.npBirthdayPct = pct;
	// Prices
	if (pct) {
	Array.prototype.forEach.call(document.querySelectorAll('#pricing .plan'), function (p) {
		var num = p.querySelector('.plan__price .num'); if (!num) return;
		var price = parseFloat(num.getAttribute('data-to') || num.textContent.replace(/[^\d.]/g, ''));
		if (!price) return;
		var b = document.createElement('p'); b.className = 'plan__bday';
		b.textContent = '🎂 היום רק ' + nis(price * factor);
		p.querySelector('.plan__price').classList.add('is-old');
		p.querySelector('.plan__price').insertAdjacentElement('afterend', b);
	});
	var pk = document.getElementById('form-package');
	if (pk) Array.prototype.forEach.call(pk.options, function (op) {
		var m = /₪\s?(\d+(?:\.\d+)?)/.exec(op.value); if (!m) return;
		var t = op.value + ' -> ' + nis(+m[1] * factor) + ' (הנחת יום הולדת ' + pct + '%)';
		op.textContent = op.value.replace(/₪\s?\d+(\.\d+)?/, nis(+m[1] * factor)) + ' 🎂 (במקום ₪' + m[1] + ')';
		op.value = t;
	});
	}

	// Balloons, once per visit
	if (still) return;
	try { if (sessionStorage.getItem('np-bday')) return; sessionStorage.setItem('np-bday', '1'); } catch (e) { /* ignore */ }
	var box = document.createElement('div'); box.className = 'bday-sky'; box.setAttribute('aria-hidden', 'true');
	var ICONS = ['🎈', '🎈', '🎈', '🎉', '🎊', '🎂', '🐲'];
	for (var i = 0; i < (innerWidth < 600 ? 22 : 36); i++) {
		var s = document.createElement('span');
		s.textContent = ICONS[Math.floor(Math.random() * ICONS.length)];
		s.style.left = (Math.random() * 96) + '%';
		s.style.fontSize = (24 + Math.random() * 30) + 'px';
		s.style.animationDuration = (3.5 + Math.random() * 3) + 's';
		s.style.animationDelay = (Math.random() * 2) + 's';
		box.appendChild(s);
	}
	setTimeout(function () { document.body.appendChild(box); setTimeout(function () { box.remove(); }, 9000); }, 1200);
})();

/* np-hunt: 5 little dragons hide in random places on every visit. Find them all! */
(function () {
	'use strict';
	var spots = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
	var info = document.querySelector('.hunt-info__count');
	if (spots.length < 1) return;
	for (var i = spots.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = spots[i]; spots[i] = spots[j]; spots[j] = t; }
	var TOTAL = Math.max(0, Math.min(10, Math.round(+((window.NP_CONFIG || {}).huntDragons != null ? window.NP_CONFIG.huntDragons : 5)))), found = 0, badge = null;
	var hi = document.querySelector('.hunt-info');
	if (!TOTAL) { if (hi) hi.hidden = true; return; }
	TOTAL = Math.min(TOTAL, spots.length);
	if (hi) { var hp = hi.querySelector('p'); if (hp) hp.innerHTML = hp.innerHTML.replace(/\d+ דרקונים/, TOTAL + ' דרקונים'); }
	if (info) info.textContent = 'מצאתם 0 מתוך ' + TOTAL;
	function say() {
		var txt = 'מצאתם ' + found + ' מתוך ' + TOTAL;
		if (info) info.textContent = txt;
		if (!badge) {
			badge = document.createElement('div'); badge.className = 'hunt-badge'; badge.setAttribute('role', 'status');
			document.body.appendChild(badge);
		}
		badge.textContent = '🐲 ' + found + '/' + TOTAL;
		badge.classList.remove('is-pop'); void badge.offsetWidth; badge.classList.add('is-pop');
	}
	spots.slice(0, TOTAL).forEach(function (sec, n) {
		if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
		var d = document.createElement('button');
		d.type = 'button'; d.className = 'hunt-dragon';
		d.setAttribute('aria-label', 'דרקון מוסתר ' + (n + 1));
		d.textContent = '🐲';
		d.style.top = (8 + Math.random() * 80) + '%';
		d.style.insetInlineStart = (3 + Math.random() * 88) + '%';
		d.style.transform = 'rotate(' + Math.round(Math.random() * 50 - 25) + 'deg)' + (Math.random() < .5 ? ' scaleX(-1)' : '');
		d.addEventListener('click', function () {
			found++;
			d.classList.add('is-found'); d.disabled = true;
			setTimeout(function () { d.remove(); }, 700);
			say();
			if (found === TOTAL) {
				if (window.npDragonRain) window.npDragonRain();
				setTimeout(function () {
					var m = document.querySelector('.dragon-rain__msg');
					if (m) m.textContent = '🏆 כל הכבוד! מצאתם את כל ' + TOTAL + ' הדרקונים!';
				}, 30);
				if (info) info.textContent = '🏆 מצאתם את כולם! תרעננו את הדף – והם יתחבאו מחדש.';
			}
		});
		sec.appendChild(d);
	});
})();

/* np-ideas: "no idea for a video?" - a random idea on every click. */
(function () {
	'use strict';
	var box = document.querySelector('[data-ideas]'); if (!box) return;
	var out = box.querySelector('.ideas__text'), btn = box.querySelector('.ideas__btn'), use = box.querySelector('.ideas__use');
	var IDEAS = ((window.NP_CONFIG || {}).ideas || []).filter(Boolean);
	if (!IDEAS.length) IDEAS = ["🐶 יום בחיים של הכלב (או החתול) שלכם – מהבוקר עד הלילה", "🎂 סרטון הפתעה ליום הולדת עם ברכות מכל המשפחה", "🍳 מתכון אהוב של סבתא – מצולם צעד אחרי צעד", "🧳 סיכום הטיול האחרון שלכם בדקה אחת", "📸 \"אז והיום\" – תמונות ישנות מול תמונות חדשות", "🏠 סיור בחדר שלכם, כמו בתוכנית טלוויזיה", "⚽ הרגעים הכי טובים מהמשחק או מהאימון", "🎨 ציור או יצירה מההתחלה ועד הסוף – בהילוך מהיר", "🌱 צמח שגדל – צילום כל יום במשך שבוע", "🎤 ראיון קצר עם סבא או סבתא על הילדות שלהם", "🛍️ סרטון שמציג מוצר של העסק שלכם ב־30 שניות", "😂 בלופרים – כל הטעויות המצחיקות מהצילומים", "🎒 יום ראשון בבית הספר – לפני ואחרי", "🏖️ קיץ במשפחה – כל הרגעים הכי שמחים", "🧩 אתגר משפחתי מצחיק – מי מנצח?", "📚 המלצה על הספר האהוב עליכם בדקה", "🎁 פתיחת מתנות – עם מוזיקה וכתוביות", "🚲 רכיבה באופניים עם מצלמה על הקסדה", "🕯️ הדלקת נרות חנוכה עם כל המשפחה", "🍰 הכנת עוגה – ועכשיו טועמים!", "🏫 סיכום שנה של הכיתה או של החוג", "🌅 שקיעה יפה בהילוך מהיר – עם מוזיקה רגועה", "🐾 טיול בגן החיות – החיות הכי מצחיקות", "🎮 הסבר על המשחק האהוב עליכם", "💪 אימון כושר קצר שכולם יכולים לעשות בבית", "🎶 קליפ לשיר שאתם אוהבים – עם כל החברים", "🧹 \"לפני ואחרי\" של סידור החדר", "✈️ איך אורזים מזוודה בדקה", "🌧️ יום גשום בבית – מה עושים?", "🎬 סרט קצר עם עלילה – אתם הבמאים!"];
	var last = -1;
	btn.addEventListener('click', function () {
		var i; do { i = Math.floor(Math.random() * IDEAS.length); } while (i === last && IDEAS.length > 1);
		last = i;
		out.textContent = IDEAS[i];
		out.classList.remove('is-new'); void out.offsetWidth; out.classList.add('is-new');
		btn.textContent = '🎲 רעיון אחר';
		use.hidden = false;
	});
	use.addEventListener('click', function () {
		var ta = document.querySelector('form[name="contact"] textarea[name="message"]');
		if (ta) ta.value = 'רעיון לסרטון: ' + out.textContent.replace(/^\S+\s/, '') + (ta.value ? '\n' + ta.value : '');
	});
})();

/* np-avail: the "free / busy" light in the hero, from the site settings. */
(function () {
	'use strict';
	var C = window.NP_CONFIG; if (!C) return;
	Array.prototype.forEach.call(document.querySelectorAll('.avail'), function (a) {
		a.classList.toggle('avail--busy', !!C.busy); a.classList.toggle('avail--free', !C.busy);
		var t = a.querySelector('.avail__txt'), txt = C.busy ? C.busyText : C.freeText;
		if (t && txt) t.textContent = txt;
	});
})();

/* np-accent: pick the site's main color (orange / blue / green / red). Saved in this browser.
   Works by copying every CSS rule that uses an orange color and shifting the hue. */
(function () {
	'use strict';
	var KEY = 'np-accent', root = document.documentElement;
	var LIST = [
		{ id: 'fire', name: 'כתום', dot: '#ff8a1f', shift: 0 },
		{ id: 'blue', name: 'כחול', dot: '#1fa2ff', shift: 175 },
		{ id: 'green', name: 'ירוק', dot: '#2fd15a', shift: 105 },
		{ id: 'red', name: 'אדום', dot: '#ff3b3b', shift: -28 }
	];
	var cur = 'fire';
	try { cur = localStorage.getItem(KEY) || 'fire'; } catch (e) { /* ignore */ }
	function find(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return LIST[0]; }
	function hsl(r, g, b) {
		r /= 255; g /= 255; b /= 255;
		var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
		if (d) {
			s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
			h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
			h *= 60;
		}
		return [h, s, l];
	}
	function rgb(h, s, l) {
		h = ((h % 360) + 360) % 360 / 360;
		function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
		if (!s) return [l * 255, l * 255, l * 255];
		var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
		return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
	}
	function shiftColor(r, g, b, a, sh) {
		var x = hsl(r, g, b);
		if (x[1] < .35 || !(x[0] <= 62 || x[0] >= 345)) return null; // only warm, colorful tones
		var y = rgb(x[0] + sh, x[1], x[2]);
		return 'rgba(' + Math.round(y[0]) + ',' + Math.round(y[1]) + ',' + Math.round(y[2]) + ',' + a + ')';
	}
	var RE = /#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi;
	function shiftValue(v, sh) {
		var changed = false;
		var out = v.replace(RE, function (m, hex, r, g, b, a) {
			if (hex) {
				if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
				r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16); a = 1;
			}
			var n = shiftColor(+r, +g, +b, a == null ? 1 : +a, sh);
			if (!n) return m;
			changed = true; return n;
		});
		return changed ? out : null;
	}
	function scope(sel, id) {
		var pre = 'html[data-accent="' + id + '"]:not(.is-bday)';
		return sel.split(',').map(function (s) {
			s = s.trim();
			if (/^:root\b/.test(s)) return s.replace(/^:root/, pre);
			if (/^html\b/.test(s)) return s.replace(/^html/, pre);
			return pre + ' ' + s;
		}).join(', ');
	}
	function build(rules, id, sh) {
		var css = '';
		Array.prototype.forEach.call(rules, function (r) {
			if (r.type === 4 && r.cssRules) { var inner = build(r.cssRules, id, sh); if (inner) css += '@media ' + r.media.mediaText + '{' + inner + '}'; return; }
			if (r.type !== 1 || !r.style || /is-bday|\[data-accent/.test(r.selectorText)) return;
			var decl = '';
			for (var i = 0; i < r.style.length; i++) {
				var p = r.style[i], v = r.style.getPropertyValue(p), n = v && shiftValue(v, sh);
				if (n) decl += p + ':' + n + (r.style.getPropertyPriority(p) ? ' !important' : '') + ';';
			}
			if (decl) css += scope(r.selectorText, id) + '{' + decl + '}';
		});
		return css;
	}
	var made = {};
	function apply(id) {
		var it = find(id);
		if (it.shift && !made[id]) {
			var css = '';
			Array.prototype.forEach.call(document.styleSheets, function (ss) {
				var rules; try { rules = ss.cssRules; } catch (e) { return; }
				if (!rules || !ss.href || ss.href.indexOf('main.css') < 0) return;
				css += build(rules, id, it.shift);
			});
			var st = document.createElement('style'); st.id = 'np-accent-' + id; st.textContent = css;
			document.head.appendChild(st); made[id] = 1;
		}
		if (it.shift) root.setAttribute('data-accent', id); else root.removeAttribute('data-accent');
		cur = it.id;
		Array.prototype.forEach.call(document.querySelectorAll('.accent-toggle'), label);
	}
	function label(b) {
		var it = find(cur), nx = LIST[(LIST.indexOf(it) + 1) % LIST.length];
		b.querySelector('.accent-toggle__dot').style.background = it.dot;
		b.querySelector('.theme-toggle__label').textContent = 'צבע האתר: ' + it.name;
		b.setAttribute('aria-label', 'צבע האתר: ' + it.name + '. לחיצה תחליף ל' + nx.name);
		b.title = 'צבע האתר: ' + it.name + ' (לחצו להחלפה)';
	}
	var spots = document.querySelectorAll('.sound-toggle');
	if (!spots.length) spots = document.querySelectorAll('.theme-toggle');
	Array.prototype.forEach.call(spots, function (after) {
		var b = document.createElement('button');
		b.type = 'button'; b.className = 'theme-toggle accent-toggle';
		b.innerHTML = '<span class="accent-toggle__dot" aria-hidden="true"></span><span class="theme-toggle__label"></span>';
		b.addEventListener('click', function () {
			var nx = LIST[(LIST.indexOf(find(cur)) + 1) % LIST.length];
			try { localStorage.setItem(KEY, nx.id); } catch (e) { /* ignore */ }
			apply(nx.id);
		});
		after.parentNode.insertBefore(b, after.nextSibling);
		label(b);
	});
	apply(cur);
})();

/* np-countdown: "Nachman's birthday in X days" (shows up to 30 days before, with the discount). */
(function () {
	'use strict';
	var B = (window.NP_CONFIG && window.NP_CONFIG.birthday) || {};
	if (window.npBirthday) return;
	var MONTHS = { 'תשרי': ['Tishri'], 'חשוון': ['Heshvan'], 'חשון': ['Heshvan'], 'כסלו': ['Kislev'], 'טבת': ['Tevet'], 'שבט': ['Shevat'],
		'אדר': ['Adar', 'Adar II'], 'אדר א': ['Adar I'], 'אדר ב': ['Adar II'], 'ניסן': ['Nisan'], 'אייר': ['Iyar'], 'סיוון': ['Sivan'], 'סיון': ['Sivan'],
		'תמוז': ['Tamuz'], 'אב': ['Av'], 'אלול': ['Elul'] };
	var bMonth = MONTHS[String(B.month || 'טבת').replace(/['׳"״]/g, '').trim()] || ['Tevet'], bDay = +B.day || 7;
	var pct = Math.max(0, Math.min(90, +(B.discount != null ? B.discount : 25)));
	var fmt; try { fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }); } catch (e) { return; }
	var now = new Date(), target = null, days = 0;
	for (var d = 1; d <= 30; d++) {
		var t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d), o = {};
		fmt.formatToParts(t).forEach(function (p) { o[p.type] = p.value; });
		if (bMonth.indexOf(o.month) > -1 && +o.day === bDay) { target = t; days = d; break; }
	}
	if (!target) return;
	var plans = document.querySelector('#pricing .plans');
	if (!plans) return;
	function heb(n) { var t = n >= 30 ? 'ל' : n >= 20 ? 'כ' : n >= 10 ? 'י' : '', u = 'אבגדהוזחט'.charAt(n % 10 - 1); if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז'; t += u; return t.length > 1 ? t.slice(0, -1) + '״' + t.slice(-1) : t + '׳'; }
	var box = document.createElement('div');
	box.className = 'bday-count'; box.setAttribute('role', 'status');
	box.innerHTML = '<span class="bday-count__icon" aria-hidden="true">⏳🎂</span>' +
		'<span class="bday-count__txt"><strong>' + (days === 1 ? 'מחר יום ההולדת של נחמן!' : 'יום ההולדת של נחמן מתקרב! (' + heb(bDay) + ' ' + (B.month || 'טבת') + ')') + '</strong>' +
		(pct ? '<span>ביום הזה כל הזמנה ב-<b>' + pct + '% הנחה</b> 🎉</span>' : '<span>מוזמנים לחגוג איתי 🎉</span>') + '</span>' +
		'<span class="bday-count__clock" dir="ltr" aria-hidden="true"></span>';
	plans.parentNode.insertBefore(box, plans);
	var clock = box.querySelector('.bday-count__clock');
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function tick() {
		var ms = target - new Date();
		if (ms <= 0) { clock.textContent = '🎉'; return; }
		var s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
		clock.innerHTML = '<i><b>' + dd + '</b>ימים</i><i><b>' + pad(hh) + '</b>שעות</i><i><b>' + pad(mm) + '</b>דקות</i><i><b>' + pad(ss) + '</b>שניות</i>';
	}
	tick(); setInterval(tick, 1000);
})();

/* np-faq-search: a search box above the FAQ. */
(function () {
	'use strict';
	var faq = document.querySelector('#faq .faq');
	if (!faq) return;
	var items = Array.prototype.slice.call(faq.querySelectorAll('.faq__item'));
	if (!items.length) return;
	items.forEach(function (it) { it.setAttribute('data-was-open', it.open ? '1' : ''); });
	var wrap = document.createElement('div'); wrap.className = 'faq-search';
	wrap.innerHTML = '<label class="screen-reader-text" for="faq-q">חיפוש בשאלות</label>' +
		'<span class="faq-search__icon" aria-hidden="true">🔍</span>' +
		'<input id="faq-q" type="search" placeholder="חפשו שאלה… למשל: מחיר, זמן, איכות" autocomplete="off">' +
		'<p class="faq-search__none" hidden>לא מצאתי תשובה 🤔 <a href="#contact">שאלו אותי ישירות</a> ואענה בשמחה!</p>';
	faq.parentNode.insertBefore(wrap, faq);
	var q = wrap.querySelector('input'), none = wrap.querySelector('.faq-search__none');
	function norm(s) { return s.toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[״"׳'.,?!:–-]/g, ' '); }
	items.forEach(function (it) {
		var sm = it.querySelector('summary');
		if (sm && !sm.querySelector('.faq__q')) { var sp = document.createElement('span'); sp.className = 'faq__q'; while (sm.firstChild) sp.appendChild(sm.firstChild); sm.appendChild(sp); }
		Array.prototype.forEach.call(it.querySelectorAll('.faq__q, p'), function (el) { el.setAttribute('data-orig', el.innerHTML); });
	});
	function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
	function mark(el, words) {
		var html = el.getAttribute('data-orig');
		if (!words.length) { el.innerHTML = html; return; }
		var re = new RegExp('(' + words.map(esc).join('|') + ')', 'gi');
		// only mark text, not inside tags
		el.innerHTML = html.replace(/(<[^>]+>)|([^<]+)/g, function (m, tag, txt) { return tag || txt.replace(re, '<mark>$1</mark>'); });
	}
	q.addEventListener('input', function () {
		var words = norm(q.value).split(/\s+/).filter(function (w) { return w.length > 1; });
		var shown = 0;
		items.forEach(function (it) {
			var txt = norm(it.textContent);
			var ok = words.every(function (w) { return txt.indexOf(w) > -1; });
			it.hidden = !ok;
			if (ok) shown++;
			it.open = words.length ? ok : !!it.getAttribute('data-was-open');
			Array.prototype.forEach.call(it.querySelectorAll('[data-orig]'), function (el) { mark(el, words); });
		});
		none.hidden = shown > 0;
	});
})();
