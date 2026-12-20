/* "סביבון נחמן" – a Hanukkah-only dreidel game against the dragon. 8 rounds, one for each candle.
   Loaded only during Hanukkah, and only when someone presses play. */
(function () {
	'use strict';
	if (window.npSevivon) { window.npSevivon.open(); return; }

	var ROUNDS = 8, START = 10;
	var LETTERS = [
		{ l: 'נ', word: "Nes (miracolo)", text: "נ – Nes! Non succede niente." },
		{ l: 'ג', word: "Gadol (grande)", text: "ג – Gadol! Prendi tutto il piatto 🎉" },
		{ l: 'ה', word: "Hayà (avvenne)", text: "ה – Hayà! Prendi metà del piatto." },
		{ l: 'פ', word: "Po (qui)", text: "פ – Po! Metti un bombolone nel piatto." }
	];

	var el = document.createElement('div');
	el.className = 'npg sev';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Gioco di Chanukkà: la trottola di Nachman");
	el.innerHTML =
		'<div class="npg__box sev__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Chiudi il gioco\">✕</button>" +
			'<div class="sev__score">' +
				"<div><span>Voi</span><b class=\"sev__me\">0</b></div>" +
				"<div class=\"sev__pot\"><span>Nel piatto</span><b class=\"sev__potn\">0</b></div>" +
				"<div><span>Il drago 🐉</span><b class=\"sev__dr\">0</b></div>" +
			'</div>' +
			'<p class="sev__round"></p>' +
			"<div class=\"sev__stage\"><div class=\"sev__top\" aria-hidden=\"true\"><span class=\"sev__letter\">נ</span></div></div>" +
			'<p class="sev__msg" aria-live="polite"></p>' +
			"<div class=\"sev__actions\"><button class=\"btn btn--fire sev__spin\" type=\"button\">🎲 Fate girare la trottola!</button></div>" +
			'<div class="npg__screen sev__screen"></div>' +
		'</div>';

	var $ = function (c) { return el.querySelector(c); };
	var screen = $('.sev__screen'), top = $('.sev__top'), letter = $('.sev__letter'), msg = $('.sev__msg'), btn = $('.sev__spin');
	var me, dragon, pot, round, busy, lastFocus = null, timers = [];

	function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
	function clearTimers() { timers.forEach(clearTimeout); timers = []; }
	function paint() {
		$('.sev__me').textContent = me + ' 🍩';
		$('.sev__dr').textContent = dragon + ' 🍩';
		$('.sev__potn').textContent = pot + ' 🍩';
		$('.sev__round').textContent = "Turno " + Math.min(round, ROUNDS) + " su " + ROUNDS + ' 🕯️';
	}
	// Everyone puts one doughnut in when the pot is (almost) empty.
	function ante() {
		if (pot > 1) return '';
		var t = '';
		if (me > 0) { me--; pot++; }
		if (dragon > 0) { dragon--; pot++; }
		t = "Ognuno mette un bombolone nel piatto. ";
		return t;
	}
	function apply(who, r) {
		var have = who === 'me' ? me : dragon, delta = 0;
		if (r.l === 'ג') { delta = pot; pot = 0; }
		else if (r.l === 'ה') { delta = Math.ceil(pot / 2); pot -= delta; }
		else if (r.l === 'פ') { if (have > 0) { delta = -1; pot++; } }
		if (who === 'me') me += delta; else dragon += delta;
	}
	function spin(who, done) {
		var r = LETTERS[Math.floor(Math.random() * 4)];
		top.classList.remove('is-spin'); void top.offsetWidth; top.classList.add('is-spin');
		var k = 0, flick = setInterval(function () { letter.textContent = LETTERS[k++ % 4].l; }, 90);
		timers.push(flick);
		later(function () {
			clearInterval(flick);
			letter.textContent = r.l;
			top.classList.remove('is-spin');
			apply(who, r);
			msg.textContent = (who === 'me' ? "Voi: " : "Il drago: ") + r.text;
			paint();
			done();
		}, 1500);
	}
	function over() { return round > ROUNDS || me <= 0 || dragon <= 0; }
	function play() {
		if (busy || over()) return;
		busy = true; btn.disabled = true;
		msg.textContent = ante() + "La trottola gira…";
		paint();
		spin('me', function () {
			later(function () {
				if (dragon <= 0) { finish(); return; }
				msg.textContent += " Ora tocca al drago…";
				later(function () {
					spin('dragon', function () {
						round++;
						paint();
						busy = false; btn.disabled = false;
						if (over()) later(finish, 1200); else btn.focus();
					});
				}, 700);
			}, 1300);
		});
	}
	function finish() {
		busy = false;
		var t, s;
		if (me > dragon) { t = "Avete battuto il drago! 🏆"; s = "Un grande miracolo è avvenuto qui 🕎"; }
		else if (me < dragon) { t = "Stavolta ha vinto il drago 🐉"; s = "Ma a Chanukkà c'è sempre un'altra candela: riprovate!"; }
		else { t = "Pareggio! 🤝"; s = "Una divisione equa dei bomboloni."; }
		screen.innerHTML =
			'<h3 class="npg__title">' + t + '</h3>' +
			"<p class=\"npg__text\">Voi: " + me + " 🍩 · Il drago: " + dragon + ' 🍩<br>' + s + '</p>' +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Un'altra partita</button></div>" +
			"<p class=\"npg__cta\">Felice Chanukkà da Nachman Productions! 🎬 <a href=\"#contact\" class=\"sev__order\">Un video della festa a 20 ₪</a></p>";
		screen.hidden = false;
		$('.sev__again').focus();
	}
	function intro() {
		screen.innerHTML =
			"<h3 class=\"npg__title\">La trottola di Nachman 🕎</h3>" +
			"<p class=\"npg__text\">Giocate contro il drago! Ognuno ha " + START + " bomboloni, e ci sono " + ROUNDS + " turni, uno per ogni candela.</p>" +
			"<ul class=\"npg__rules\"><li><b>נ</b> – Nes: niente</li><li><b>ג</b> – Gadol: tutto il piatto</li><li><b>ה</b> – Hayà: metà piatto</li><li><b>פ</b> – Po: se ne mette uno</li></ul>" +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Dai, giriamo!</button></div>";
		screen.hidden = false;
	}
	function reset() {
		clearTimers();
		me = START; dragon = START; pot = 0; round = 1; busy = false;
		btn.disabled = false; letter.textContent = 'נ'; top.classList.remove('is-spin');
		msg.textContent = "Premete «Gira» per iniziare.";
		paint();
		screen.hidden = true;
		btn.focus();
	}
	function open() {
		lastFocus = document.activeElement;
		if (!el.parentNode) document.body.appendChild(el);
		el.hidden = false;
		document.documentElement.classList.add('npg-open');
		clearTimers();
		me = START; dragon = START; pot = 0; round = 1; paint();
		intro();
		$('.sev__again').focus();
	}
	function close() {
		clearTimers();
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}
	el.addEventListener('click', function (e) {
		var t = e.target;
		if (t.closest('.sev__spin')) play();
		else if (t.closest('.sev__again')) reset();
		else if (t.closest('.npg__close') || t === el || t.closest('.sev__order')) close();
	});
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el.parentNode && !el.hidden) close(); });

	window.npSevivon = { open: open };
	open();
})();
