/* "סביבון נחמן" – a Hanukkah-only dreidel game against the dragon. 8 rounds, one for each candle.
   Loaded only during Hanukkah, and only when someone presses play. */
(function () {
	'use strict';
	if (window.npSevivon) { window.npSevivon.open(); return; }

	var ROUNDS = 8, START = 10;
	var LETTERS = [
		{ l: 'נ', word: "Nes (miracle)", text: "נ – Nes ! Il ne se passe rien." },
		{ l: 'ג', word: "Gadol (grand)", text: "ג – Gadol ! On prend tout le pot 🎉" },
		{ l: 'ה', word: "Haya (a eu lieu)", text: "ה – Haya ! On prend la moitié du pot." },
		{ l: 'פ', word: "Po (ici)", text: "פ – Po ! On met un beignet dans le pot." }
	];

	var el = document.createElement('div');
	el.className = 'npg sev';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Jeu de Hanouka : la toupie de Nachman");
	el.innerHTML =
		'<div class="npg__box sev__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Fermer le jeu\">✕</button>" +
			'<div class="sev__score">' +
				"<div><span>Vous</span><b class=\"sev__me\">0</b></div>" +
				"<div class=\"sev__pot\"><span>Dans le pot</span><b class=\"sev__potn\">0</b></div>" +
				"<div><span>Le dragon 🐉</span><b class=\"sev__dr\">0</b></div>" +
			'</div>' +
			'<p class="sev__round"></p>' +
			"<div class=\"sev__stage\"><div class=\"sev__top\" aria-hidden=\"true\"><span class=\"sev__letter\">נ</span></div></div>" +
			'<p class="sev__msg" aria-live="polite"></p>' +
			"<div class=\"sev__actions\"><button class=\"btn btn--fire sev__spin\" type=\"button\">🎲 Faites tourner la toupie !</button></div>" +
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
		$('.sev__round').textContent = "Tour " + Math.min(round, ROUNDS) + " sur " + ROUNDS + ' 🕯️';
	}
	// Everyone puts one doughnut in when the pot is (almost) empty.
	function ante() {
		if (pot > 1) return '';
		var t = '';
		if (me > 0) { me--; pot++; }
		if (dragon > 0) { dragon--; pot++; }
		t = "Chacun met un beignet dans le pot. ";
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
			msg.textContent = (who === 'me' ? "Vous : " : "Le dragon : ") + r.text;
			paint();
			done();
		}, 1500);
	}
	function over() { return round > ROUNDS || me <= 0 || dragon <= 0; }
	function play() {
		if (busy || over()) return;
		busy = true; btn.disabled = true;
		msg.textContent = ante() + "La toupie tourne…";
		paint();
		spin('me', function () {
			later(function () {
				if (dragon <= 0) { finish(); return; }
				msg.textContent += " Maintenant, c'est au tour du dragon…";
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
		if (me > dragon) { t = "Vous avez battu le dragon ! 🏆"; s = "Un grand miracle a eu lieu ici 🕎"; }
		else if (me < dragon) { t = "Le dragon a gagné cette fois 🐉"; s = "Mais à Hanouka, il y a toujours une autre bougie – réessayez !"; }
		else { t = "Égalité ! 🤝"; s = "Un partage équitable des beignets."; }
		screen.innerHTML =
			'<h3 class="npg__title">' + t + '</h3>' +
			"<p class=\"npg__text\">Vous : " + me + " 🍩 · Le dragon : " + dragon + ' 🍩<br>' + s + '</p>' +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Encore une partie</button></div>" +
			"<p class=\"npg__cta\">Joyeux Hanouka de la part de Nachman Productions ! 🎬 <a href=\"#contact\" class=\"sev__order\">Une vidéo de la fête pour 20 ₪</a></p>";
		screen.hidden = false;
		$('.sev__again').focus();
	}
	function intro() {
		screen.innerHTML =
			"<h3 class=\"npg__title\">La toupie de Nachman 🕎</h3>" +
			"<p class=\"npg__text\">Jouez contre le dragon ! Chacun a " + START + " beignets, et il y a " + ROUNDS + " tours – un par bougie.</p>" +
			"<ul class=\"npg__rules\"><li><b>נ</b> – Nes : rien</li><li><b>ג</b> – Gadol : tout le pot</li><li><b>ה</b> – Haya : la moitié du pot</li><li><b>פ</b> – Po : on en met un</li></ul>" +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Allez, on tourne !</button></div>";
		screen.hidden = false;
	}
	function reset() {
		clearTimers();
		me = START; dragon = START; pot = 0; round = 1; busy = false;
		btn.disabled = false; letter.textContent = 'נ'; top.classList.remove('is-spin');
		msg.textContent = "Appuyez sur « Tourner » pour commencer.";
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
