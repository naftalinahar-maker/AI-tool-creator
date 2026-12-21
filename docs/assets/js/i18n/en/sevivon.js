/* "סביבון נחמן" – a Hanukkah-only dreidel game against the dragon. 8 rounds, one for each candle.
   Loaded only during Hanukkah, and only when someone presses play. */
(function () {
	'use strict';
	if (window.npSevivon) { window.npSevivon.open(); return; }

	var ROUNDS = 8, START = 10;
	var LETTERS = [
		{ l: 'נ', word: "Nes (miracle)", text: "נ – Nes! Nothing happens." },
		{ l: 'ג', word: "Gadol (great)", text: "ג – Gadol! Take the whole pot 🎉" },
		{ l: 'ה', word: "Haya (happened)", text: "ה – Haya! Take half the pot." },
		{ l: 'פ', word: "Po (here)", text: "פ – Po! Put one doughnut in the pot." }
	];

	var el = document.createElement('div');
	el.className = 'npg sev';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', "Hanukkah game: Nachman's dreidel");
	el.innerHTML =
		'<div class="npg__box sev__box">' +
			"<button class=\"npg__close\" type=\"button\" aria-label=\"Close the game\">✕</button>" +
			'<div class="sev__score">' +
				"<div><span>You</span><b class=\"sev__me\">0</b></div>" +
				"<div class=\"sev__pot\"><span>In the pot</span><b class=\"sev__potn\">0</b></div>" +
				"<div><span>The dragon 🐉</span><b class=\"sev__dr\">0</b></div>" +
			'</div>' +
			'<p class="sev__round"></p>' +
			"<div class=\"sev__stage\"><div class=\"sev__top\" aria-hidden=\"true\"><span class=\"sev__letter\">נ</span></div></div>" +
			'<p class="sev__msg" aria-live="polite"></p>' +
			"<div class=\"sev__actions\"><button class=\"btn btn--fire sev__spin\" type=\"button\">🎲 Spin the dreidel!</button></div>" +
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
		$('.sev__round').textContent = "Round " + Math.min(round, ROUNDS) + " of " + ROUNDS + ' 🕯️';
	}
	// Everyone puts one doughnut in when the pot is (almost) empty.
	function ante() {
		if (pot > 1) return '';
		var t = '';
		if (me > 0) { me--; pot++; }
		if (dragon > 0) { dragon--; pot++; }
		t = "Everyone puts a doughnut in the pot. ";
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
			msg.textContent = (who === 'me' ? "You: " : "The dragon: ") + r.text;
			paint();
			done();
		}, 1500);
	}
	function over() { return round > ROUNDS || me <= 0 || dragon <= 0; }
	function play() {
		if (busy || over()) return;
		busy = true; btn.disabled = true;
		msg.textContent = ante() + "The dreidel is spinning…";
		paint();
		spin('me', function () {
			later(function () {
				if (dragon <= 0) { finish(); return; }
				msg.textContent += " Now it's the dragon's turn…";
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
		if (me > dragon) { t = "You beat the dragon! 🏆"; s = "A great miracle happened here 🕎"; }
		else if (me < dragon) { t = "The dragon won this time 🐉"; s = "But on Hanukkah there's always another candle – try again!"; }
		else { t = "A tie! 🤝"; s = "A fair split of the doughnuts."; }
		screen.innerHTML =
			'<h3 class="npg__title">' + t + '</h3>' +
			"<p class=\"npg__text\">You: " + me + " 🍩 · The dragon: " + dragon + ' 🍩<br>' + s + '</p>' +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Another game</button></div>" +
			"<p class=\"npg__cta\">Happy Hanukkah from Nachman Productions! 🎬 <a href=\"#contact\" class=\"sev__order\">A holiday video for ₪20</a></p>";
		screen.hidden = false;
		$('.sev__again').focus();
	}
	function intro() {
		screen.innerHTML =
			"<h3 class=\"npg__title\">Nachman's dreidel 🕎</h3>" +
			"<p class=\"npg__text\">Play against the dragon! Each of you has " + START + " doughnuts, and there are " + ROUNDS + " rounds – one for each candle.</p>" +
			"<ul class=\"npg__rules\"><li><b>נ</b> – Nes: nothing</li><li><b>ג</b> – Gadol: the whole pot</li><li><b>ה</b> – Haya: half the pot</li><li><b>פ</b> – Po: put one in</li></ul>" +
			"<div class=\"npg__actions\"><button class=\"btn btn--fire sev__again\" type=\"button\">Let's spin!</button></div>";
		screen.hidden = false;
	}
	function reset() {
		clearTimers();
		me = START; dragon = START; pot = 0; round = 1; busy = false;
		btn.disabled = false; letter.textContent = 'נ'; top.classList.remove('is-spin');
		msg.textContent = "Press \"Spin\" to start.";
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
