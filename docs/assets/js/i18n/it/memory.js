/* "זיכרון הדרקונים" – a memory card game: flip two cards, find all the pairs. Loaded only when a visitor opens it. */
(function () {
	'use strict';
	if (window.npMemory) { window.npMemory.open(); return; }

	var SITE = 'https://naftalinahar-maker.github.io/AI-tool-creator/';
	var ICONS = ['🐉', '🎬', '🎥', '✂️', '🎞️', '🍿', '🐲', '🎧'];
	var LEVELS = { easy: 6, hard: 8 };

	var el = document.createElement('div');
	el.className = 'npg npm';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Gioco: Memoria dei draghi");
	el.innerHTML =
		'<div class="npg__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Chiudi il gioco\">✕</button>" +
			'<div class="npg__hud" aria-live="polite">' +
				"<span>Coppie: <b class=\"npm__pairs\">0</b></span>" +
				"<span>Tentativi: <b class=\"npm__moves\">0</b></span>" +
				"<span>Tempo: <b class=\"npm__time\">0</b></span>" +
				"<button class=\"npm__hint\" type=\"button\" hidden>🐲 Suggerimento (<b>3</b>)</button>" +
			'</div>' +
			'<div class="npm__board"></div>' +
			'<div class="npg__screen">' +
				"<h3 class=\"npg__title\">Memoria dei draghi 🃏</h3>" +
				"<p class=\"npg__text\">Girate due carte alla volta e trovate tutte le coppie. Meno tentativi, meglio è!</p>" +
				'<div class="npg__actions">' +
					"<button class=\"btn btn--fire npm__go\" type=\"button\" data-level=\"easy\">Facile (6 coppie)</button>" +
					"<button class=\"btn btn--ghost npm__go\" type=\"button\" data-level=\"hard\">Difficile (8 coppie)</button>" +
				'</div>' +
			'</div>' +
		'</div>';

	var board = el.querySelector('.npm__board');
	var screen = el.querySelector('.npg__screen');
	var pairsEl = el.querySelector('.npm__pairs');
	var movesEl = el.querySelector('.npm__moves');
	var timeEl = el.querySelector('.npm__time');
	var hintBtn = el.querySelector('.npm__hint'), hints = 3;
	function petName() { var p = window.npPet && window.npPet.get && window.npPet.get(); return p ? p.name : ''; }
	var first = null, lock = false, pairs = 0, total = 0, moves = 0, secs = 0, clock = 0, lastFocus = null, level = 'easy';

	function shuffle(a) {
		for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
		return a;
	}

	function start(lv) {
		level = lv || level;
		total = LEVELS[level];
		var deck = shuffle(ICONS.slice()).slice(0, total);
		deck = shuffle(deck.concat(deck));
		first = null; lock = false; pairs = 0; moves = 0; secs = 0;
		pairsEl.textContent = '0/' + total; movesEl.textContent = '0'; timeEl.textContent = '0';
		board.className = 'npm__board npm__board--' + level;
		board.innerHTML = deck.map(function (ic, i) {
			return '<button class="npm__card" type="button" data-ic="' + ic + "\" aria-label=\"Carta " + (i + 1) + '">' +
				'<span class="npm__in"><span class="npm__back">🐾</span><span class="npm__face">' + ic + '</span></span></button>';
		}).join('');
		hints = 3; hintBtn.querySelector('b').textContent = hints;
		hintBtn.hidden = !petName(); hintBtn.disabled = false;
		if (petName()) hintBtn.setAttribute('aria-label', petName() + " dà un suggerimento");
		screen.hidden = true;
		clearInterval(clock);
		clock = 0;
		var c = board.querySelector('.npm__card'); if (c) c.focus();
	}

	function tick() { secs++; timeEl.textContent = secs; }

	function flip(card) {
		if (lock || card === first || card.classList.contains('is-open')) return;
		if (!clock) clock = setInterval(tick, 1000);
		card.classList.add('is-open');
		card.setAttribute('aria-label', card.getAttribute('data-ic'));
		if (!first) { first = card; return; }
		moves++; movesEl.textContent = moves;
		if (first.getAttribute('data-ic') === card.getAttribute('data-ic')) {
			first.classList.add('is-match'); card.classList.add('is-match');
			first.disabled = true; card.disabled = true;
			first = null; pairs++;
			pairsEl.textContent = pairs + '/' + total;
			if (pairs === total) setTimeout(win, 600);
			return;
		}
		lock = true;
		var a = first; first = null;
		setTimeout(function () {
			a.classList.remove('is-open'); card.classList.remove('is-open');
			a.setAttribute('aria-label', "Carta"); card.setAttribute('aria-label', "Carta");
			lock = false;
		}, 850);
	}

	// the pet dragon peeks and shows one pair for a moment
	function hint() {
		if (hints <= 0 || lock) return;
		var closed = Array.prototype.filter.call(board.querySelectorAll('.npm__card'), function (c) { return !c.classList.contains('is-open'); });
		var pick = first ? first.getAttribute('data-ic') : (closed[0] && closed[0].getAttribute('data-ic'));
		var pair = closed.filter(function (c) { return c.getAttribute('data-ic') === pick; });
		if (!pair.length) return;
		hints--; hintBtn.querySelector('b').textContent = hints; if (!hints) hintBtn.disabled = true;
		pair.forEach(function (c) { c.classList.add('is-hint'); setTimeout(function () { c.classList.remove('is-hint'); }, 1300); });
		if (window.npPet) window.npPet.say('🐲 ' + petName() + ': ' + (first ? "La sua coppia luccica! ✨" : "Ecco una coppia, ssst 🤫"), 2500);
	}

	function verdict() {
		var extra = moves - total;
		if (extra <= 2) return "Memoria da elefante! 🐘 Quasi senza errori.";
		if (extra <= 6) return "Ottimo! L'occhio attento di un montatore ✂️";
		if (extra <= 12) return "Molto bene! Ancora un giro e sarete campioni.";
		return "Ce l'avete fatta! 🎉 Riprovate e vedrete che andrà più veloce.";
	}

	function win() {
		clearInterval(clock); clock = 0;
		if (window.npDragonRain) window.npDragonRain();
		var share = "Ho trovato tutte le coppie nel gioco di memoria di Nachman Productions in" + moves + " tentativi 🃏🐉 Prova a battermi: " + SITE;
		screen.innerHTML =
			'<h3 class="npg__title">🏆 ' + moves + " tentativi</h3>" +
			'<p class="npg__text">' + verdict() + ' (' + secs + " secondi)</p>" +
			'<div class="npg__actions">' +
				"<button class=\"btn btn--fire npm__go\" type=\"button\" data-level=\"easy\">Ancora, facile</button>" +
				"<button class=\"btn btn--ghost npm__go\" type=\"button\" data-level=\"hard\">Ancora, difficile</button>" +
				'<a class="btn btn--ghost" href="https://wa.me/?text=' + encodeURIComponent(share) + "\" target=\"_blank\" rel=\"noopener\">Sfida un amico su WhatsApp</a>" +
			'</div>' +
			"<p class=\"npg__cta\">Ricordate ogni dettaglio? Anche Nachman: <a href=\"#contact\" class=\"npg__order\">un video a soli 20 ₪</a></p>";
		screen.hidden = false;
		var b = screen.querySelector('.npm__go'); if (b) b.focus();
	}

	function open() {
		lastFocus = document.activeElement;
		if (!el.parentNode) document.body.appendChild(el);
		el.hidden = false;
		document.documentElement.classList.add('npg-open');
		screen.hidden = false;
		var b = screen.querySelector('.npm__go'); if (b) b.focus();
	}

	function close() {
		clearInterval(clock); clock = 0;
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}

	el.addEventListener('click', function (e) {
		var t = e.target;
		var go = t.closest('.npm__go');
		if (go) { start(go.getAttribute('data-level')); return; }
		if (t.closest('.npm__hint')) { hint(); return; }
		var card = t.closest('.npm__card');
		if (card) { flip(card); return; }
		if (t.closest('.npg__close') || t === el || t.closest('.npg__order')) close();
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !el.hidden && el.parentNode) close();
	});

	window.npMemory = { open: open };
	open();
})();
