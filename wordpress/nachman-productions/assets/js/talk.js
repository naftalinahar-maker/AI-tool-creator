/* "לדבר עם דרקי" – a chat with the pet dragon, powered by an AI model that runs inside the browser (WebLLM + WebGPU).
   No account and no sign-in anywhere. The model is downloaded once and kept on the device, so afterwards it works without internet. */
(function () {
	'use strict';
	if (window.npTalk) { window.npTalk.open(); return; }

	var BASE = (document.currentScript && document.currentScript.src || '').replace(/talk\.js.*$/, '') || 'assets/js/';
	var MODELS = {
		fast: { name: '⚡ קל ומהיר', id: 'Qwen3.5-0.8B-q4f16_1-MLC', id32: 'Qwen3.5-0.8B-q4f32_1-MLC', size: 'בערך 0.5 GB' },
		smart: { name: '🧠 חכם יותר', id: 'Qwen3.5-2B-q4f16_1-MLC', id32: 'Qwen3.5-2B-q4f32_1-MLC', size: 'בערך 1 GB' }
	};
	var KEY = 'np-talk-model2';
	// while the brain loads or the chat is open, the site's decorations rest so the computer has all its power
	function calm(on) { document.documentElement.classList.toggle('np-calm', !!on); Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) { if (on) { v.dataset.npWasPlaying = v.paused ? '' : '1'; v.pause(); } else if (v.dataset.npWasPlaying) { v.play().catch(function () {}); } }); }
	function pet() { return window.npPet && window.npPet.get ? window.npPet.get() : null; }
	function name() { var p = pet(); return p ? p.name : 'דרקי'; }
	function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
	function system() {
		return 'You are ' + name() + ', a friendly, funny little pet dragon who lives on the website of "נחמן הפקות" (Nachman Productions), ' +
			'a video editing service run by Nachman: any kind of video up to 30 minutes, one video costs 20 shekels, 10 videos 180, 20 videos 350. ' +
			'You are talking with a child. ALWAYS answer in simple, correct Hebrew, in 1 to 3 short sentences, warm and playful, with an emoji sometimes. ' +
			'You love pizza, matkot (beach paddles), and helping in the site games. ' +
			'Be kind and safe: never use bad words, never talk about violence, scary or adult things; if asked, gently change the subject. ' +
			'Never ask for or keep personal details (full name, address, phone, school, passwords). If the child seems sad or in danger, tell them kindly to talk to a parent or a trusted adult. ' +
			'If you do not know something, say so honestly. Stay in character as a dragon, but if someone sincerely asks whether you are a real person, say honestly that you are not a human, you are a computer dragon.';
	}

	var el = document.createElement('div');
	el.className = 'npg tlk';
	el.setAttribute('role', 'dialog');
	el.setAttribute('aria-modal', 'true');
	el.setAttribute('aria-label', 'צ׳אט עם הדרקון');
	el.innerHTML =
		'<div class="npg__box">' +
			'<button class="npg__close" type="button" aria-label="סגירה">✕</button>' +
			'<div class="npg__hud tlk__head"><span class="tlk__me">🐲</span><b class="tlk__name"></b><span class="tlk__state"></span></div>' +
			'<div class="tlk__log" aria-live="polite"></div>' +
			'<form class="tlk__form"><input class="tlk__in" maxlength="300" autocomplete="off" placeholder="כתבו לדרקון..." aria-label="ההודעה שלך" disabled>' +
				'<button class="btn btn--fire tlk__send" type="submit" disabled>שלח</button></form>' +
			'<div class="npg__screen tlk__screen"></div>' +
		'</div>';
	var log = el.querySelector('.tlk__log'), form = el.querySelector('.tlk__form'), input = el.querySelector('.tlk__in'), send = el.querySelector('.tlk__send');
	var screen = el.querySelector('.tlk__screen'), stateEl = el.querySelector('.tlk__state');
	var engine = null, loading = false, busy = false, history = [], lastFocus = null, f16 = true, gpuOk = null;

	function bubble(who, html) {
		var b = document.createElement('div');
		b.className = 'tlk__msg tlk__msg--' + who;
		b.innerHTML = html;
		log.appendChild(b); log.scrollTop = log.scrollHeight;
		return b;
	}
	function ready() {
		screen.hidden = true;
		input.disabled = false; send.disabled = false;
		stateEl.textContent = '🟢 עובד גם בלי אינטרנט';
		if (simple) { simple = false; bubble('bot', '🧠 המוח החכם מוכן! עכשיו אפשר לדבר איתי על הכל 🐲'); }
		if (!log.children.length) bubble('bot', 'היי! אני ' + esc(name()) + ' 🐲 על מה בא לך לדבר?');
		input.focus();
	}

	function checkGPU() {
		if (gpuOk !== null) return Promise.resolve(gpuOk);
		if (!navigator.gpu) return Promise.resolve(gpuOk = false);
		return navigator.gpu.requestAdapter().then(function (a) {
			if (!a) return (gpuOk = false);
			f16 = a.features && a.features.has('shader-f16');
			return (gpuOk = true);
		}).catch(function () { return (gpuOk = false); });
	}
	function modelId(key) { var m = MODELS[key] || MODELS.fast; return f16 ? m.id : m.id32; }
	function savedKey() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

	var watch = 0, lastProg = 0;
	function load(key) {
		if (loading) return;
		loading = true;
		calm(true);
		try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
		var id = modelId(key), t0 = Date.now();
		screen.innerHTML = '<h3 class="npg__title">🧠 מעיר את ' + esc(name()) + '...</h3>' +
			'<div class="tlk__bar"><i></i></div><p class="npg__text tlk__prog">מתחבר...</p>' +
			'<p class="npg__text" style="font-size:14px;opacity:.75">בפעם הראשונה זה לוקח כמה דקות (תלוי באינטרנט). אל תסגרו את הדף. אחר כך זה נשמר במחשב ועובד מהר, גם בלי אינטרנט.</p>';
		screen.hidden = false;
		var bar = screen.querySelector('.tlk__bar i'), prog = screen.querySelector('.tlk__prog');
		lastProg = Date.now();
		clearInterval(watch);
		watch = setInterval(function () {
			if (!loading) { clearInterval(watch); return; }
			var still = Math.round((Date.now() - lastProg) / 1000);
			if (still > 75 && !screen.querySelector('.tlk__stuck')) {
				var p = document.createElement('div'); p.className = 'tlk__stuck';
				p.innerHTML = '<p class="npg__text" style="font-size:14px">🐢 זה לוקח הרבה זמן... אפשר לחכות עוד, או לדבר במצב פשוט בינתיים.</p>' +
					'<div class="npg__actions"><button class="btn btn--ghost" type="button" data-tlk="simple">💬 מצב פשוט</button></div>';
				screen.appendChild(p);
			}
		}, 5000);
		import(BASE.replace(/js\/$/, '') + 'vendor/web-llm.js').then(function (webllm) {
			return webllm.CreateMLCEngine(id, { initProgressCallback: function (r) {
				lastProg = Date.now();
				var p = Math.round((r.progress || 0) * 100), mb = /(\d+)MB/.exec(r.text || ''), secs = Math.round((Date.now() - t0) / 1000);
				bar.style.width = p + '%';
				prog.textContent = /cache\[/i.test(r.text || '') && /Loading/i.test(r.text || '') ? '📦 טוען מהמחשב... ' + p + '%' :
					/Fetching param/i.test(r.text || '') ? '⬇️ מוריד את המוח של הדרקון... ' + p + '%' + (mb ? ' (' + mb[1] + ' MB)' : '') :
					/shader|GPU|compil/i.test(r.text || '') ? '⚙️ מכין את המוח... ' + secs + ' שניות' : '⏳ מתחיל... ' + secs + ' שניות';
			} });
		}).then(function (e) {
			engine = e; loading = false; clearInterval(watch);
			try { localStorage.setItem(KEY, key); } catch (er) { /* ignore */ }
			ready();
		}).catch(function (err) {
			loading = false; clearInterval(watch); calm(false);
			var m = String(err && err.message || err);
			var offline = !navigator.onLine || /fetch|network/i.test(m);
			screen.innerHTML = '<h3 class="npg__title">😕 לא הצלחתי להעיר את ' + esc(name()) + '</h3>' +
				'<p class="npg__text">' + (offline ? 'בפעם הראשונה צריך אינטרנט כדי להוריד את המוח של הדרקון. אחרי זה – בלי אינטרנט.' :
					/memory|device|lost|OOM|quota/i.test(m) ? 'אין מספיק מקום או זיכרון במחשב הזה. נסו את הקל והמהיר.' : 'משהו השתבש. נסו שוב.') + '</p>' +
				'<p class="npg__text" style="font-size:12px;opacity:.6;direction:ltr">' + esc(m.slice(0, 160)) + '</p>' +
				'<div class="npg__actions"><button class="btn btn--fire" type="button" data-tlk="fast">⚡ לנסות שוב (קל ומהיר)</button><button class="btn btn--ghost" type="button" data-tlk="simple">💬 מצב פשוט</button></div>';
		});
	}

	function intro() {
		checkGPU().then(function (ok) {
			if (!ok) {
				screen.innerHTML = '<h3 class="npg__title">🐲 ' + esc(name()) + ' רוצה לדבר!</h3>' +
					'<p class="npg__text">הצ׳אט החכם עובד בתוך המחשב עצמו, ולכן הוא צריך דפדפן Chrome או Edge חדש במחשב (בטלפון זה עוד לא עובד ברוב המכשירים).</p>' +
					'<p class="npg__text">💬 בינתיים אפשר לדבר איתו ככה:</p>' +
					'<div class="npg__actions"><button class="btn btn--fire" type="button" data-tlk="simple">💬 לדבר במצב פשוט</button></div>';
				screen.hidden = false;
				return;
			}
			var k = savedKey();
			if (k && MODELS[k]) {
				// already downloaded before? then wake him straight away (works offline)
				return import(BASE.replace(/js\/$/, '') + 'vendor/web-llm.js').then(function (w) { return w.hasModelInCache(modelId(k)); }).then(function (has) {
					if (has) load(k); else choose();
				}).catch(choose);
			}
			choose();
		});
	}
	function choose() {
		screen.innerHTML = '<h3 class="npg__title">💬 לדבר עם ' + esc(name()) + '</h3>' +
			'<p class="npg__text">' + esc(name()) + ' מקבל מוח מיוחד שעובד <b>בתוך המחשב שלך</b>: בלי התחברות לשום אתר, ואחרי ההורדה הראשונה – גם בלי אינטרנט.</p>' +
			'<p class="npg__text" style="font-size:15px">⬇️ בפעם הראשונה בלבד צריך להוריד אותו. עדיף ב-WiFi.</p>' +
			'<div class="npg__actions">' +
				'<button class="btn btn--fire" type="button" data-tlk="fast">' + MODELS.fast.name + ' · ' + MODELS.fast.size + '</button>' +
				'<button class="btn btn--ghost" type="button" data-tlk="smart">' + MODELS.smart.name + ' · ' + MODELS.smart.size + '</button>' +
			'</div>';
		screen.hidden = false;
	}

	// a simple mode for devices that can't run the AI
	var SIMPLE = [
		[/מה שלומך|מה נשמע|מה קורה/, 'מצוין! אכלתי פיצה ואני מלא אנרגיה 🍕'], [/שלום|היי|הי|אהלן/, 'היי! כיף שבאת 🐲'],
		[/אוכל|רעב|פיצה/, 'אני הכי אוהב פיצה! אפשר להאכיל אותי בתפריט 🍽️'], [/משחק|לשחק|מטקות/, 'בוא נשחק מטקות! 🏓 לחץ עליי ובחר מטקות.'],
		[/מחיר|עולה|כמה/, 'סרטון אחד אצל נחמן עולה רק ₪20 🎬'], [/נחמן|סרט|סרטון|עריכה/, 'נחמן עורך כל סוג של סרטון, עד חצי שעה 🎥'],
		[/שם|קוראים/, 'קוראים לי ' + name() + ' 🐲']
	];
	var simple = false;
	function simpleReply(t) {
		for (var i = 0; i < SIMPLE.length; i++) if (SIMPLE[i][0].test(t)) return SIMPLE[i][1];
		return ['מעניין! ספר לי עוד 😊', 'וואו! 🐲', 'חחח, אתה מצחיק 😄', 'אני רק דרקון קטן, אבל אני אוהב לשמוע אותך 💛'][Math.floor(Math.random() * 4)];
	}

	function ask(text) {
		if (busy) return;
		bubble('me', esc(text));
		if (simple) { setTimeout(function () { bubble('bot', esc(simpleReply(text))); }, 400); return; }
		if (!engine) return;
		busy = true; send.disabled = true;
		var out = bubble('bot', '<span class="tlk__dots">...</span>'), acc = '';
		history.push({ role: 'user', content: text });
		var msgs = [{ role: 'system', content: system() }].concat(history.slice(-8));
		engine.chat.completions.create({ messages: msgs, stream: true, temperature: 0.7, max_tokens: 220, extra_body: { enable_thinking: false } }).then(function (chunks) {
			var it = chunks[Symbol.asyncIterator]();
			function next() {
				return it.next().then(function (r) {
					if (r.done) return;
					var d = r.value.choices[0] && r.value.choices[0].delta && r.value.choices[0].delta.content;
					if (d) { acc += d; out.textContent = acc.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim() || '...'; log.scrollTop = log.scrollHeight; }
					return next();
				});
			}
			return next();
		}).then(function () {
			var clean = acc.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
			history.push({ role: 'assistant', content: clean });
			if (window.npPet) window.npPet.hop('is-hop');
		}).catch(function (e) {
			out.textContent = '😵 אופס, נתקעתי. נסו שוב.';
			history.pop();
		}).then(function () { busy = false; send.disabled = false; input.focus(); });
	}

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var t = input.value.trim(); if (!t) return;
		input.value = ''; ask(t);
	});
	el.addEventListener('click', function (e) {
		var b = e.target.closest('[data-tlk]');
		if (b) {
			var k = b.getAttribute('data-tlk');
			if (k === 'simple') { simple = true; screen.hidden = true; calm(false); input.disabled = false; send.disabled = false; stateEl.textContent = '💬 מצב פשוט'; bubble('bot', 'היי! אני ' + esc(name()) + ' 🐲'); input.focus(); }
			else load(k);
			return;
		}
		if (e.target.closest('.npg__close') || e.target === el) close();
	});
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.hidden && el.parentNode) close(); });

	function open() {
		lastFocus = document.activeElement;
		if (!el.parentNode) document.body.appendChild(el);
		el.querySelector('.tlk__name').textContent = name();
		el.hidden = false;
		document.documentElement.classList.add('npg-open');
		if (engine || loading) calm(true);
		if (!engine && !simple && !loading) intro();
	}
	function close() {
		if (!loading) calm(false);
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}
	window.npTalk = { open: open };
	open();
})();
