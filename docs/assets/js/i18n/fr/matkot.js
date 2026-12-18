/* "מטקות עם הדרקון" – a beach paddle game with your pet dragon. You and the dragon keep the ball in the air together:
   every hit counts, and the best rally is saved. Loaded only when someone opens it from the pet. */
(function () {
	'use strict';
	if (window.npMatkot) { window.npMatkot.open(); return; }

	var SITE = 'https://naftalinahar-maker.github.io/AI-tool-creator/';
	function pet() { return window.npPet && window.npPet.get ? window.npPet.get() : null; }
	function name() { var p = pet(); return p ? p.name : "le dragon"; }
	function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

	var el = document.createElement('div');
	el.className = 'npg mtk';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Jeu de raquettes avec le dragon");
	el.innerHTML =
		'<div class="npg__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Fermer le jeu\">✕</button>" +
			"<div class=\"npg__hud\" aria-live=\"off\"><span>Échanges : <b class=\"mtk__hits\">0</b></span><span>Record : <b class=\"mtk__best\">0</b></span></div>" +
			'<canvas class="mtk__cv"></canvas>' +
			'<div class="npg__screen"></div>' +
		'</div>';
	var cv = el.querySelector('.mtk__cv'), ctx = cv.getContext('2d'), screen = el.querySelector('.npg__screen');
	var hitsEl = el.querySelector('.mtk__hits'), bestEl = el.querySelector('.mtk__best');
	var W = 0, H = 0, DPR = 1, raf = 0, last = 0, running = false, lastFocus = null;
	var me = { x: 0, w: 92 }, dr = { x: 0, w: 92, aim: 0 }, ball = { x: 0, y: 0, vx: 0, vy: 0, r: 9 }, hits = 0, keys = {}, said = '', saidT = 0;

	function best() { var p = pet(); return p && p.rally ? p.rally : 0; }
	function resize() {
		var r = cv.getBoundingClientRect();
		DPR = Math.min(2, window.devicePixelRatio || 1);
		W = r.width; H = r.height;
		cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
		ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
		me.w = dr.w = Math.max(70, Math.min(110, W * .2));
	}
	function talk(t) { said = t; saidT = 1.8; }

	function serve() {
		ball.x = W / 2; ball.y = H * .62; ball.r = Math.max(7, Math.min(10, W / 50));
		var sp = H * .55;
		ball.vx = (Math.random() - .5) * sp * .7; ball.vy = -sp;
		dr.aim = (Math.random() - .5) * dr.w * .6;
	}

	function start() {
		resize();
		hits = 0; hitsEl.textContent = '0'; bestEl.textContent = best();
		me.x = dr.x = W / 2;
		serve();
		screen.hidden = true; running = true;
		talk("C'est parti ! 🏓");
		last = performance.now();
		cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
		cv.focus();
	}

	function skill() { var p = pet(), m = p ? p.meals || 0 : 0; return m >= 30 ? 3 : m >= 10 ? 2 : 1; }

	function hit(paddleX, up) {
		var off = (ball.x - paddleX) / (me.w / 2);
		var sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.045, H * 1.6);
		var ang = off * .9;
		ball.vx = Math.sin(ang) * sp;
		ball.vy = (up ? -1 : 1) * Math.max(Math.cos(ang) * sp, sp * .55);
		hits++; hitsEl.textContent = hits;
		if (hits === 10) talk("10 ! On forme une équipe gagnante 💪");
		else if (hits === 25) talk("25 !!! Les champions de la plage 🏆");
		else if (hits % 50 === 0) talk(hits + "! C'est un record du monde 🤯");
	}

	function loop(now) {
		var dt = Math.min(.033, (now - last) / 1000); last = now;
		if (running) step(dt);
		draw();
		if (running || saidT > 0) raf = requestAnimationFrame(loop);
	}

	function step(dt) {
		if (saidT > 0) saidT -= dt;
		// your paddle: arrows / A-D keys (mouse and finger move it directly)
		var kv = (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
		if (kv) me.x += kv * W * 1.3 * dt;
		me.x = Math.max(me.w / 2, Math.min(W - me.w / 2, me.x));
		// the dragon follows the ball (gets better as he grows), with a small mistake each time
		var target = ball.vy < 0 ? ball.x + dr.aim : W / 2;
		var maxV = W * (0.55 + skill() * .17) * (ball.vy < 0 ? 1 : .4);
		var d = target - dr.x;
		dr.x += Math.max(-maxV * dt, Math.min(maxV * dt, d));
		dr.x = Math.max(dr.w / 2, Math.min(W - dr.w / 2, dr.x));

		ball.x += ball.vx * dt; ball.y += ball.vy * dt;
		if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
		if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }

		var myY = H - 46, drY = 62;
		if (ball.vy > 0 && ball.y + ball.r >= myY - 8 && ball.y < myY + 10 && Math.abs(ball.x - me.x) <= me.w / 2 + ball.r) {
			ball.y = myY - 8 - ball.r; hit(me.x, true);
			// the dragon picks how well he will aim this time
			dr.aim = (Math.random() - .5) * dr.w * (1.25 - skill() * .15) * (1 + hits / 40);
		}
		if (ball.vy < 0 && ball.y - ball.r <= drY + 8 && ball.y > drY - 10 && Math.abs(ball.x - dr.x) <= dr.w / 2 + ball.r) {
			ball.y = drY + 8 + ball.r; hit(dr.x, false);
		}
		if (ball.y > H + 30) end(false);
		else if (ball.y < -30) end(true);
	}

	function paddle(x, y, w, color) {
		ctx.save();
		ctx.fillStyle = 'rgba(0,0,0,.18)';
		ctx.beginPath(); ctx.ellipse(x + 4, y + 6, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
		var g = ctx.createLinearGradient(0, y - 10, 0, y + 10);
		g.addColorStop(0, color); g.addColorStop(1, '#7a3f12');
		ctx.fillStyle = g;
		ctx.beginPath(); ctx.ellipse(x, y, w / 2, 10, 0, 0, Math.PI * 2); ctx.fill();
		ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.stroke();
		ctx.restore();
	}

	function draw() {
		ctx.clearRect(0, 0, W, H);
		// sea, foam and sand
		var sea = ctx.createLinearGradient(0, 0, 0, H * .2);
		sea.addColorStop(0, '#1d6fa5'); sea.addColorStop(1, '#3fb2d8');
		ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H * .2);
		ctx.fillStyle = 'rgba(255,255,255,.7)';
		for (var i = 0; i < W; i += 26) { ctx.beginPath(); ctx.arc(i + (performance.now() / 60 % 26), H * .2, 8, Math.PI, 0); ctx.fill(); }
		var sand = ctx.createLinearGradient(0, H * .2, 0, H);
		sand.addColorStop(0, '#f2d39b'); sand.addColorStop(1, '#e2b56c');
		ctx.fillStyle = sand; ctx.fillRect(0, H * .2, W, H * .8);
		ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		ctx.globalAlpha = .55; ctx.fillText('🐚', W * .12, H * .8); ctx.fillText('⛱️', W * .88, H * .55); ctx.fillText('🦀', W * .2, H * .45); ctx.globalAlpha = 1;

		// the dragon and his paddle
		var p = pet(), size = 38 + skill() * 6;
		ctx.font = size + 'px serif';
		ctx.fillText('🐲', dr.x, 62 - size * .55);
		paddle(dr.x, 62, dr.w, '#d48a3a');
		// you
		paddle(me.x, H - 46, me.w, '#ff8a1f');
		ctx.font = '700 13px Heebo, Arial, sans-serif'; ctx.fillStyle = '#5a3210';
		ctx.direction = 'rtl'; ctx.fillText("Toi", me.x, H - 22);

		// ball and its shadow
		if (running) {
			ctx.fillStyle = 'rgba(0,0,0,.2)';
			ctx.beginPath(); ctx.ellipse(ball.x + 6, ball.y + 10, ball.r, ball.r * .5, 0, 0, Math.PI * 2); ctx.fill();
			var bg = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, ball.r);
			bg.addColorStop(0, '#666'); bg.addColorStop(1, '#111');
			ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
		}
		// the dragon talks
		if (saidT > 0 && said) {
			ctx.font = '700 15px Heebo, Arial, sans-serif';
			var tw = ctx.measureText(said).width + 22, bx = Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, dr.x)), by = 112;
			ctx.fillStyle = 'rgba(255,255,255,.95)';
			ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx - tw / 2, by - 15, tw, 30, 15); else ctx.rect(bx - tw / 2, by - 15, tw, 30); ctx.fill();
			ctx.fillStyle = '#24150e'; ctx.fillText(said, bx, by + 1);
		}
	}

	function end(dragonMissed) {
		running = false;
		var p = pet(), rec = false;
		if (p && hits > (p.rally || 0)) { p.rally = hits; rec = true; if (window.npPet) window.npPet.save(); }
		bestEl.textContent = best();
		var nm = esc(name());
		var why = dragonMissed ? "😅 Oups ! " + nm + " a raté la balle." : "🙈 Tu as laissé tomber la balle.";
		var share = "J'ai joué aux raquettes avec mon dragon sur le site de Nachman Productions et on est arrivés à" + hits + " échanges 🏓🐲 " + SITE;
		screen.innerHTML =
			'<h3 class="npg__title">' + (rec && hits > 0 ? "🏆 Nouveau record : " : '') + hits + " échanges</h3>" +
			'<p class="npg__text">' + why + ' ' + (hits >= 25 ? "Vous êtes un duo de champions !" : hits >= 10 ? "Belle partie !" : "Encore une partie ?") + '</p>' +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire mtk__go\" type=\"button\">🏓 Encore une partie</button>" +
			'<a class="btn btn--ghost" href="https://wa.me/?text=' + encodeURIComponent(share) + "\" target=\"_blank\" rel=\"noopener\">Le raconter à un ami sur WhatsApp</a></div>";
		screen.hidden = false;
		screen.querySelector('.mtk__go').focus();
		if (window.npPet) window.npPet.say(dragonMissed ? "Désolé, je l'ai ratée 🙏 Encore une partie ?" : (hits >= 10 ? "Superbe partie ! 🏓" : "Pas grave, encore une partie ! 🏓"), 3000);
	}

	function intro() {
		screen.innerHTML =
			"<h3 class=\"npg__title\">🏓 Raquettes avec " + esc(name()) + '</h3>' +
			"<p class=\"npg__text\">Tu es en bas, " + esc(name()) + " en haut. Ensemble – on ne laisse pas tomber la balle ! Chaque échange compte.</p>" +
			"<ul class=\"npg__rules\"><li>🖱️ Souris / 👆 doigt – déplace la raquette</li><li>⌨️ ou les flèches gauche et droite</li></ul>" +
			"<p class=\"npg__text\" style=\"font-size:15px\">💡 Plus le dragon mange et grandit, mieux il joue !</p>" +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire mtk__go\" type=\"button\">C'est parti !</button></div>";
		screen.hidden = false;
	}

	function open() {
		lastFocus = document.activeElement;
		if (!el.parentNode) document.body.appendChild(el);
		el.hidden = false;
		document.documentElement.classList.add('npg-open');
		resize(); me.x = dr.x = W / 2;
		bestEl.textContent = best();
		intro(); draw();
		el.querySelector('.mtk__go').focus();
	}
	function close() {
		running = false; cancelAnimationFrame(raf);
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}

	function pointer(e) {
		var r = cv.getBoundingClientRect();
		me.x = e.clientX - r.left;
	}
	cv.addEventListener('pointermove', pointer);
	cv.addEventListener('pointerdown', function (e) { pointer(e); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
	cv.style.touchAction = 'none';
	cv.tabIndex = -1;
	el.addEventListener('click', function (e) {
		var t = e.target;
		if (t.closest('.mtk__go')) start();
		else if (t.closest('.npg__close') || t === el) close();
	});
	document.addEventListener('keydown', function (e) {
		if (el.hidden || !el.parentNode) return;
		if (e.key === 'Escape') close();
		var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
		if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'd') { keys[k] = true; e.preventDefault(); }
	});
	document.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
	window.addEventListener('resize', function () { if (!el.hidden && el.parentNode) { resize(); if (!running) draw(); } });
	document.addEventListener('visibilitychange', function () { if (document.hidden && running) end(false); });

	window.npMatkot = { open: open, state: function () { return { ball: ball, me: me, hits: hits, running: running }; } };
	open();
})();
