/* "תפוס את הדרקון" – a 30-second tap game. Loaded only when a visitor opens it. */
(function () {
	'use strict';
	if (window.npGame) { window.npGame.open(); return; }

	var SITE = 'https://naftalinahar-maker.github.io/AI-tool-creator/';
	var LENGTH = 30;
	var ITEMS = [
		{ icon: '🐉', pts: 1, label: "Drache", weight: 78 },
		{ icon: '🎬', pts: 3, label: "Goldene Klappe", weight: 10, cls: 'gold' },
		{ icon: '🐞', pts: -2, label: "Schnittfehler", weight: 12, cls: 'bug' }
	];


	var el = document.createElement('div');
	el.className = 'npg';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Spiel: Fang den Drachen");
	el.innerHTML =
		'<div class="npg__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Spiel schließen\">✕</button>" +
			'<div class="npg__hud" aria-live="off">' +
				"<span>Punkte: <b class=\"npg__score\">0</b></span>" +
				"<span>Zeit: <b class=\"npg__time\">" + LENGTH + '</b></span>' +
			'</div>' +
			'<div class="npg__board"></div>' +
			'<div class="npg__screen">' +
				"<h3 class=\"npg__title\">Fang den Drachen! 🐉</h3>" +
				"<p class=\"npg__text\">Du hast 30 Sekunden. Klick so viele Drachen wie möglich an, bevor sie weglaufen.</p>" +
				"<ul class=\"npg__rules\"><li>🐉 Drache = +1</li><li>🎬 Goldene Klappe = +3</li><li>🐞 Schnittfehler = −2</li></ul>" +
				"<div class=\"npg__actions\"><button class=\"btn btn--fire npg__start\" type=\"button\">Los geht's!</button></div>" +
			'</div>' +
		'</div>';

	var board = el.querySelector('.npg__board');
	var screen = el.querySelector('.npg__screen');
	var scoreEl = el.querySelector('.npg__score');
	var timeEl = el.querySelector('.npg__time');
	var score = 0, left = 0, running = false, spawnT = 0, clockT = 0, lastFocus = null;

	function pick() {
		var r = Math.random() * 100, acc = 0;
		for (var i = 0; i < ITEMS.length; i++) { acc += ITEMS[i].weight; if (r < acc) return ITEMS[i]; }
		return ITEMS[0];
	}

	function pop(x, y, text, cls) {
		var p = document.createElement('span');
		p.className = 'npg__pop' + (cls ? ' npg__pop--' + cls : '');
		p.textContent = text;
		p.style.left = x + 'px'; p.style.top = y + 'px';
		board.appendChild(p);
		setTimeout(function () { p.remove(); }, 700);
	}

	function spawn() {
		if (!running) return;
		var it = pick();
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'npg__item' + (it.cls ? ' npg__item--' + it.cls : '');
		b.textContent = it.icon;
		b.setAttribute('aria-label', it.label);
		var w = board.clientWidth, h = board.clientHeight, size = 64;
		var x = Math.random() * Math.max(0, w - size), y = Math.random() * Math.max(0, h - size);
		b.style.left = x + 'px'; b.style.top = y + 'px';
		// The game speeds up as time runs out.
		var progress = 1 - left / LENGTH;
		var life = 1650 - progress * 500;
		var gone = setTimeout(function () { b.remove(); }, life);
		b.addEventListener('pointerdown', function (e) {
			e.preventDefault();
			if (!running) return;
			clearTimeout(gone);
			score = Math.max(0, score + it.pts);
			scoreEl.textContent = score;
			pop(x + size / 2, y, (it.pts > 0 ? '+' : '') + it.pts, it.pts < 0 ? 'bad' : (it.pts > 1 ? 'gold' : ''));
			b.remove();
		});
		board.appendChild(b);
		spawnT = setTimeout(spawn, 640 - progress * 200 + Math.random() * 200);
	}

	function tick() {
		left--;
		timeEl.textContent = left;
		if (left <= 0) end(); else clockT = setTimeout(tick, 1000);
	}

	// the pet dragon (if the visitor has one) catches a dragon with you every few seconds
	var helpT = 0;
	function petName() { var p = window.npPet && window.npPet.get && window.npPet.get(); return p ? p.name : ''; }
	// He is a champion: he grabs every good item fast and his catches count double, about 100 points a game.
	var petPts = 0;
	function helper() {
		if (!running) return;
		var t = board.querySelector('.npg__item:not(.npg__item--bug):not(.is-pet)');
		if (t) {
			t.classList.add('is-pet');
			var pts = t.classList.contains('npg__item--gold') ? 3 : 1;
			var r = t.getBoundingClientRect(), br = board.getBoundingClientRect();
			t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
			score += pts; petPts += pts * 2; scoreEl.textContent = score;
			pop(r.left - br.left + 32, r.top - br.top + 30, '🐲+' + pts * 2, 'gold');
		}
		helpT = setTimeout(helper, 180 + Math.random() * 160);
	}

	function start() {
		petPts = 0;
		if (petName()) helpT = setTimeout(helper, 400);
		score = 0; left = LENGTH; running = true;
		scoreEl.textContent = '0'; timeEl.textContent = LENGTH;
		board.innerHTML = '';
		screen.hidden = true;
		board.focus();
		clockT = setTimeout(tick, 1000);
		spawn();
	}

	function stop() {
		running = false;
		clearTimeout(spawnT); clearTimeout(clockT); clearTimeout(helpT);
	}

	function verdict(s) {
		if (s >= 25) return "Legende! 🔥 Sogar der Drache ist beeindruckt.";
		if (s >= 18) return "Tempo wie ein Profi-Cutter! ✂️";
		if (s >= 10) return "Sehr gut! Noch ein bisschen Übung, und du hast es.";
		return "Diesmal haben die Drachen gewonnen 😅 Versuch's noch mal!";
	}

	function end() {
		stop();
		board.innerHTML = '';
		var share = "Ich habe " + score + " Punkte im Drachenspiel von Nachman Productions gefangen 🐉 Versuch, mich zu schlagen: " + SITE;
		screen.innerHTML =
			'<h3 class="npg__title">' + score + " Punkte</h3>" +
			'<p class="npg__text">' + verdict(score) + '</p>' +
			(petPts ? '<p class="npg__help">🐲 ' + petName() + " hat " + petPts + " Punkte gefangen! Was für ein Champion 🏆</p>" : '') +
			'<div class="npg__actions">' +
				"<button class=\"btn btn--fire npg__start\" type=\"button\">Noch eine Runde</button>" +
				'<a class="btn btn--ghost" href="https://wa.me/?text=' + encodeURIComponent(share) + "\" target=\"_blank\" rel=\"noopener\">Freund auf WhatsApp herausfordern</a>" +
			'</div>' +
			"<p class=\"npg__cta\">Du magst es schnell? Nachmans Schnitt ist auch schnell – <a href=\"#contact\" class=\"npg__order\">ein Video für nur 20 ₪</a></p>";
		screen.hidden = false;
		screen.querySelector('.npg__start').focus();
	}

	function open() {
		lastFocus = document.activeElement;
		var pn = petName(), help = el.querySelector('.npg__help');
		if (pn && !help && !screen.querySelector('.npg__title + .npg__text + .npg__rules + .npg__help')) {
			var rl = screen.querySelector('.npg__rules');
			if (rl) { help = document.createElement('p'); help.className = 'npg__help'; help.textContent = '🐲 ' + pn + " spielt mit dir! Er ist ein Champion und schafft etwa 100 Punkte pro Spiel 🏆"; rl.parentNode.insertBefore(help, rl.nextSibling); }
		}
		if (!el.parentNode) document.body.appendChild(el);
		el.hidden = false;
		document.documentElement.classList.add('npg-open');
		screen.hidden = false;
		el.querySelector('.npg__start').focus();
	}

	function close() {
		stop();
		board.innerHTML = '';
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}

	el.addEventListener('click', function (e) {
		var t = e.target;
		if (t.closest('.npg__start')) start();
		else if (t.closest('.npg__close') || t === el) close();
		else if (t.closest('.npg__order')) close();
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !el.hidden && el.parentNode) close();
	});
	document.addEventListener('visibilitychange', function () {
		if (document.hidden && running) end();
	});
	board.tabIndex = -1;

	window.npGame = { open: open };
	open();
})();
