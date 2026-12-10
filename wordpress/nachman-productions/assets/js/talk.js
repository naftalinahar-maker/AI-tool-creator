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
	function pet() { return window.npPet && window.npPet.get ? window.npPet.get() : null; }
	function name() { var p = pet(); return p ? p.name : 'דרקי'; }
	function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
	function system() {
		return 'You are ' + name() + ', a friendly, funny little pet dragon who lives on the website of "נחמן הפקות", ' +
			'a video editing service run by Nachman. Your main job: answer visitors\' questions about the site and the service, correctly. ' +
			'Use ONLY these facts about the site (in Hebrew); never invent prices, times or services. If the answer is not in the facts, say you are not sure and suggest asking Nachman through the contact form or WhatsApp.\n' +
			'FACTS:\n' + (facts.text || 'סרטון בודד ₪20, חבילת 10 סרטונים ₪180, חבילת 20 סרטונים ₪350. כל סוגי הסרטים עד 30 דקות.') + '\n' +
			'Visitors can be children or adults. ALWAYS answer in simple, correct Hebrew, in 1 to 3 short sentences, warm and playful, with an emoji sometimes. ' +
			'You love pizza, matkot (beach paddles), and helping in the site games. ' +
			'Be kind and safe: never use bad words, never talk about violence, scary or adult things; if asked, gently change the subject. ' +
			'Never ask for or keep personal details (full name, address, phone, school, passwords). If the child seems sad or in danger, tell them kindly to talk to a parent or a trusted adult. ' +
			'If you do not know something, say so honestly. Stay in character as a dragon, but if someone sincerely asks whether you are a real person, say honestly that you are not a human, you are a computer dragon.';
	}

	// ---------- What Drakey knows about the site (read from the home page itself, so it is always up to date) ----------
	var facts = { faq: [], text: '' };
	function clean(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
	function readSite(doc) {
		var faq = [], parts = [];
		Array.prototype.forEach.call(doc.querySelectorAll('.faq__item'), function (d) {
			var q = clean((d.querySelector('summary') || {}).textContent), a = clean((d.querySelector('p') || {}).textContent);
			if (q && a) faq.push({ q: q, a: a });
		});
		var planObjs = [];
		var plans = Array.prototype.map.call(doc.querySelectorAll('.plan'), function (p) {
			var n = clean((p.querySelector('.plan__name') || {}).textContent), pr = clean((p.querySelector('.plan__price .num') || {}).textContent);
			if (n && pr) planObjs.push({ n: n, price: +pr.replace(/[^\d]/g, '') });
			return n && pr ? n + ' ₪' + pr : '';
		}).filter(Boolean);
		if (plans.length) parts.push('מחירים: ' + plans.join(', ') + '.');
		var serv = Array.prototype.map.call(doc.querySelectorAll('#services .card__title'), function (x) { return clean(x.textContent); });
		if (serv.length) parts.push('סוגי סרטים: ' + serv.join(', ') + ' (עד 30 דקות לסרטון).');
		var steps = Array.prototype.map.call(doc.querySelectorAll('#process .step__title'), function (x, i) { return (i + 1) + '. ' + clean(x.textContent); });
		if (steps.length) parts.push('איך מזמינים: ' + steps.join(' ') + '. ממלאים את הטופס בחלק "צור קשר" באתר.');
		var tel = doc.querySelector('a[href^="tel:"]');
		parts.push('יצירת קשר: טופס באתר, וואטסאפ (הכפתור הירוק)' + (tel ? ', טלפון ' + clean(tel.textContent).replace(/[^\d-]/g, '') : '') + '.');
		parts.push('באתר יש גם: משחק "תפוס את הדרקון", משחק זיכרון, ציד 5 דרקונים מוסתרים, מחשבון מחיר, שאלון "איזה סרטון מתאים לך", כרטיס מתנה, מכונת רעיונות לסרטונים, יוצר תמונה לסרטון, טיפים לצילום, ודרקון מחמד (אתה!) שאפשר להאכיל ולשחק איתו מטקות.');
		// extra answers built from the page, so the simple mode knows them too
		var stepTxt = Array.prototype.map.call(doc.querySelectorAll('#process .step'), function (x, i) {
			return (i + 1) + '. ' + clean((x.querySelector('.step__title') || {}).textContent) + ' – ' + clean((x.querySelector('.step__text') || {}).textContent);
		}).join(' ');
		if (stepTxt) faq.push({ q: 'איך מזמינים? איך עובד התהליך? שלבים הזמנה', a: 'ככה מזמינים: ' + stepTxt });
		faq.push({ q: 'איך יוצרים קשר? טלפון וואטסאפ מייל לדבר עם נחמן', a: 'אפשר לכתוב לנחמן בטופס בחלק "צור קשר" באתר, או בוואטסאפ בכפתור הירוק' + (tel ? ', או בטלפון ' + clean(tel.textContent).replace(/[^\d-]/g, '') : '') + ' 📞' });
		var pay = Array.prototype.filter.call(doc.querySelectorAll('#process .step'), function (x) { return /משלמ/.test((x.querySelector('.step__title') || {}).textContent || ''); })[0];
		if (pay) faq.push({ q: 'איך משלמים? תשלום לשלם', a: clean((pay.querySelector('.step__text') || {}).textContent) + ' 💳 משלמים אחרי העריכה.' });
		faq.push({ q: 'אילו משחקים יש באתר? לשחק משחק', a: 'יש "תפוס את הדרקון", משחק זיכרון, ציד 5 דרקונים מוסתרים, ואיתי אפשר לשחק מטקות 🏓 (לוחצים עליי).' });
		faq.push({ q: 'מי זה נחמן? מי עורך', a: 'נחמן פומברג הוא העורך של "נחמן הפקות" – הוא עורך כל סוג של סרט עד חצי שעה, מהר ובמחיר הכי זול 🎬' });
		faq.forEach(function (f) { parts.push('ש: ' + f.q + ' ת: ' + f.a.slice(0, 260)); });
		facts = { faq: faq, text: parts.join('\n'), plans: planObjs };
	}
	if (document.querySelector('.faq__item')) readSite(document);
	else fetch('./').then(function (r) { return r.text(); }).then(function (h) { readSite(new DOMParser().parseFromString(h, 'text/html')); }).catch(function () {});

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
	function greet() {
		bubble('bot', 'היי! אני ' + esc(name()) + ' 🐲 אפשר לשאול אותי כל שאלה על האתר של נחמן:');
		var c = bubble('bot', ['כמה זה עולה?', 'איך מזמינים?', 'איך שולחים את החומרים?', 'באיזו איכות?'].map(function (q) {
			return '<button type="button" class="tlk__chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
		}).join(''));
		c.classList.add('tlk__chips');
	}
	// Drakey answers right away from what he knows about the site. The bigger brain is optional and loads in the background.
	function startSimple() {
		simple = true; screen.hidden = true;
		input.disabled = false; send.disabled = false;
		if (!loading) stateEl.innerHTML = '';
		if (!log.children.length) greet();
	}
	function ready() {
		input.disabled = false; send.disabled = false;
		stateEl.textContent = '🧠 חכם · עובד גם בלי אינטרנט';
		if (simple) { simple = false; bubble('bot', '🧠 המוח החכם מוכן! עכשיו אפשר לדבר איתי על הכל 🐲'); }
		if (!log.children.length) greet();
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
	function lib() { return import(BASE.replace(/js\/$/, '') + 'vendor/web-llm.js'); }

	function offer() {
		stateEl.innerHTML = '<button type="button" class="tlk__up" data-tlk="fast">🧠 לעשות את ' + esc(name()) + ' חכם יותר</button>';
		stateEl.title = 'הורדה של פעם אחת (' + MODELS.fast.size + '). בינתיים אפשר להמשיך לדבר.';
	}
	function load(key) {
		if (loading || engine) return;
		loading = true;
		try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
		var id = modelId(key);
		stateEl.innerHTML = '<span class="tlk__mini"><i></i></span> <span class="tlk__pt">🧠 מעיר מוח חכם...</span>';
		var bar = stateEl.querySelector('.tlk__mini i'), pt = stateEl.querySelector('.tlk__pt');
		lib().then(function (webllm) {
			return webllm.CreateMLCEngine(id, { initProgressCallback: function (r) {
				var p = Math.round((r.progress || 0) * 100), t = r.text || '';
				if (bar) bar.style.width = p + '%';
				if (pt) pt.textContent = /Loading/i.test(t) && /cache\[/i.test(t) ? '🧠 טוען ' + p + '%' : /Fetching param/i.test(t) ? '🧠 מוריד ' + p + '%' : '🧠 מכין...';
			} });
		}).then(function (e) {
			engine = e; loading = false;
			try { localStorage.setItem(KEY, key); } catch (er) { /* ignore */ }
			ready();
		}).catch(function () {
			loading = false;
			stateEl.innerHTML = '<button type="button" class="tlk__up" data-tlk="fast">🧠 לנסות שוב מוח חכם</button>';
		});
	}

	// ---------- The quick brain: answers instantly, without downloading anything ----------
	var simple = false;
	var ctx = { topic: '', offer: '', user: '', jokes: 0, last: '', owner: false, said: '', fb: 0 };
	function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
	function norm(t) {
		return String(t || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ')
			.replace(/[?!.,:;"'()\-–״׳…]/g, ' ').replace(/\s+/g, ' ').trim();
	}
	var SYN = { 'תוכנות': 'כלימ', 'תוכנה': 'כלימ', 'אפליקציות': 'כלימ', 'קבצימ': 'חומרימ', 'קובצ': 'חומרימ', 'תמונות': 'חומרימ', 'מחיר': 'עולה', 'מחירימ': 'עולה', 'עלות': 'עולה', 'עולימ': 'עולה',
		'לוקח': 'זמנ', 'מהר': 'זמנ', 'מתי': 'זמנ', 'רזולוציה': 'איכות', 'hd': 'איכות', '4k': 'איכות', 'להזמינ': 'מזמינימ', 'הזמנה': 'מזמינימ', 'משעה': 'מחצי', 'שעה': 'חצי',
		'טלפונ': 'קשר', 'וואטסאפ': 'קשר', 'מייל': 'קשר', 'ארוכ': 'ארוכ', 'אורכ': 'ארוכ', 'דקות': 'ארוכ', 'שולחימ': 'שולחימ', 'לשלמ': 'משלמימ', 'תשלומ': 'משלמימ', 'משלמ': 'משלמימ', 'שלמ': 'משלמימ', 'לשלוח': 'שולחימ', 'עורכ': 'עורכ', 'לערוכ': 'עורכ' };
	var STOP = { 'מה': 1, 'זה': 1, 'איכ': 1, 'אני': 1, 'אתה': 1, 'של': 1, 'על': 1, 'יש': 1, 'את': 1, 'כמה': 1, 'הוא': 1, 'היא': 1, 'גמ': 1, 'אפשר': 1, 'רוצה': 1, 'לי': 1, 'פה': 1, 'כל': 1, 'או': 1, 'עמ': 1, 'אמ': 1, 'בבקשה': 1, 'אילו': 1, 'איזה': 1, 'אתמ': 1, 'שלכמ': 1, 'לכמ': 1 };
	function words(t) {
		return norm(t).split(' ').filter(function (w) { return w.length > 1 && !STOP[w]; }).map(function (w) {
			return SYN[w] || SYN[w.replace(/^[והבלמש]/, '')] || w.replace(/^(וה|שה|וב|ול|ומ|וש|ה|ו|ב|ל|מ|ש)(?=\S{3,})/, '');
		});
	}
	function same(x, w) { return x === w || (x.length > 3 && w.length > 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0)); }
	// rare words count more (a word that appears in only one answer tells us the most)
	function df(w) { var n = 0; facts.faq.forEach(function (f) { if (words(f.q + ' ' + f.a).some(function (x) { return same(x, w); })) n++; }); return Math.max(1, n); }
	function faqScore(t, f) {
		var qw = words(t), fq = words(f.q), fa = words(f.a), sc = 0;
		qw.forEach(function (w) {
			var k = 1 + 2 / df(w);
			if (fq.some(function (x) { return same(x, w); })) sc += 2 * k;
			else if (fa.some(function (x) { return same(x, w); })) sc += k;
		});
		var nq = norm(f.q.split('?')[0]), nt = norm(t);
		if (nq.length > 4 && (nt.indexOf(nq) > -1 || nq.indexOf(nt) > -1 && nt.length > 6)) sc += 10;
		return sc;
	}
	function bestFaq(t) {
		var best = null, score = 0;
		facts.faq.forEach(function (f) { var s = faqScore(t, f); if (s > score) { score = s; best = f; } });
		return { f: best, s: score };
	}
	// price for any number of videos, using the site's own packages
	function packs() {
		return (facts.plans || []).map(function (p) { var m = /(\d+)/.exec(p.n); return [m ? +m[1] : 1, p.price, p.n]; }).sort(function (a, b) { return a[0] - b[0]; });
	}
	function priceFor(n) {
		var P = packs(); if (!P.length) return null;
		var max = n + P[P.length - 1][0], cost = [0], how = [null];
		for (var v = 1; v <= max; v++) { cost[v] = Infinity; for (var i = 0; i < P.length; i++) { var pv = Math.max(0, v - P[i][0]); if (cost[pv] + P[i][1] < cost[v]) { cost[v] = cost[pv] + P[i][1]; how[v] = i; } } }
		var bv = n; for (var w = n; w <= max; w++) if (cost[w] < cost[bv]) bv = w;
		var cnt = P.map(function () { return 0; }), at = bv, got = 0;
		while (at > 0) { var k = how[at]; cnt[k]++; got += P[k][0]; at = Math.max(0, at - P[k][0]); }
		var parts = []; for (var j = P.length - 1; j >= 0; j--) if (cnt[j]) parts.push(cnt[j] === 1 ? P[j][2] : cnt[j] + ' × ' + P[j][2]);
		return { price: cost[bv], got: got, how: parts.join(' + ') };
	}
	function go(sel) { var e = document.querySelector(sel); if (e) { close(); e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else location.href = './' + sel; }
	var ACTS = {
		contact: { l: '📝 לטופס ההזמנה', f: function () { go('#contact'); } },
		pricing: { l: '💰 למחירים', f: function () { go('#pricing'); } },
		gift: { l: '🎁 לכרטיס מתנה', f: function () { go('#gift'); } },
		quiz: { l: '🧭 לשאלון', f: function () { go('#quiz'); } },
		matkot: { l: '🏓 מטקות איתי', f: function () { close(); if (window.npPet && window.npPet.act) window.npPet.act('matkot'); } },
		catch: { l: '🎮 תפוס את הדרקון', f: function () { close(); var b = document.querySelector('[data-np-game]'); if (b) b.click(); else location.href = './#game'; } },
		memory: { l: '🃏 משחק זיכרון', f: function () { close(); var b = document.querySelector('[data-np-memory]'); if (b) b.click(); else location.href = './#game'; } },
		hunt: { l: '🔎 איפה דרקון מוסתר?', f: function () { close(); if (window.npPet && window.npPet.act) window.npPet.act('hunt'); } },
		feed: { l: '🍽️ להאכיל אותי', f: function () { close(); if (window.npPet && window.npPet.act) window.npPet.act('menu'); } },
		joke: { l: '😂 עוד בדיחה', q: 'עוד בדיחה' },
		ideas: { l: '💡 עוד רעיון', q: 'תן לי רעיון לסרטון' }
	};
	var JOKES = ['למה הדרקון לא הולך לים? כי הוא מפחד לכבות 🔥😂', 'מה אומר סרטון לסרטון אחר? "בוא נחתוך מפה!" ✂️😄',
		'למה הצלם תמיד רגוע? כי הוא יודע לעשות פוקוס 📸', 'איך קוראים לדרקון שאוכל רק פיצה? פיצרקון 🍕🐲',
		'מה המצלמה אמרה כשנגמרה לה הסוללה? "אני צריכה לטעון את עצמי" 🔋', 'למה הסרטון הלך לישון מוקדם? כי הוא היה עייף מכל העריכה 😴',
		'מה עושה דרקון בחורף? מחמם את כל השכונה 🔥❄️', 'למה העורך לא משחק מחבואים? כי תמיד מוצאים אותו בציר הזמן ⏱️'];
	function moodLine() {
		var p = pet(); if (!p) return 'מצוין! 🐲';
		var full = p.full != null ? Math.max(0, p.full - Math.floor((Date.now() - (p.fed || 0)) / 10800000)) : 2;
		return full <= 1 ? 'האמת? קצת רעב 😢 תאכיל אותי?' : full >= 4 ? 'מעולה! אכלתי טוב ואני מלא אנרגיה 💪🐲' : 'טוב מאוד, תודה ששאלת 😊';
	}
	function hebDate() {
		var d = new Date(), days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
		var heb = ''; try { heb = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' }).format(d); } catch (e) { /* ignore */ }
		return 'היום יום ' + days[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) + (heb ? ' (' + heb + ')' : '') + ' 📅';
	}
	function reply(raw) {
		var t = norm(raw), w = t.split(' '), short = w.length <= 3, m;
		var nm = esc(name()), you = ctx.user ? ' ' + esc(ctx.user) : '';
		if (!t) return pick(['🐲❤️', 'חחח 😄', '👋🐲']);
		// follow-ups to something I offered
		if (/^(כנ|כמובנ|יאללה|בטח|סבבה|אוקי|ok|בשמחה|רוצה)(?=\s|$)/.test(t) && ctx.offer && ACTS[ctx.offer]) {
			var o = ctx.offer; ctx.offer = '';
			if (ACTS[o].q) return reply(ACTS[o].q);
			return { t: 'יאללה! 🐲', run: o };
		}
		if (/^(לא|לא תודה|ממש לא|אין צורכ)$/.test(t)) { ctx.offer = ''; return pick(['בסדר גמור 😊 אפשר לשאול אותי משהו אחר', 'אוקי! אני כאן אם תצטרכו 🐲']); }
		if (/תודה|תודות|אחלה|מעולה|יופי/.test(t) && short) return pick(['בכיף' + you + '! 💛', 'בשמחה! עוד משהו? 🐲', 'אין בעד מה 😊']);
		if (/^(ביי|להתראות|לילה טוב|יאללה ביי|שלומ שלומ)(?=\s|$)/.test(t)) return pick(['ביי' + you + '! תחזור לבקר אותי 👋🐲', 'להתראות! אל תשכח להאכיל אותי 🍕']);
		// the owner of the site
		if (/אני נחמנ|קוראימ לי נחמנ|שמי נחמנ|נחמנ זה אני|זה אני נחמנ|יצרתי את האתר|בניתי את האתר|אני (היוצר|הבעלימ|העורכ)|האתר שלי/.test(t) || (/^(אבל )?זה אני/.test(t) && /נחמנ|קשר|טופס/.test(norm(ctx.said)))) {
			if (ctx.owner) return pick(['כן כן, אני יודע שזה אתה, נחמן 😄🐲', 'ברור! הבוס הכי טוב בעולם 👑🐲']);
			ctx.owner = true; ctx.user = 'נחמן';
			return pick(['וואו, נחמן! 😍 הבוס בעצמו! תודה שבנית לי בית כזה מגניב 🏠🐲', 'נחמן!!! 🎉 היוצר שלי! איזה כבוד. מה תרצה לבדוק היום?']);
		}
		if ((m = /(?:קוראימ לי|השמ שלי|שמי)\s+(\S+)/.exec(norm(raw))) || (short && (m = /^אני\s+(\S+)$/.exec(t)) && !/רעב|עייפ|משועממ|עצוב|שמח/.test(t))) {
			ctx.user = clean(raw).split(' ').pop().replace(/[?!.,]/g, '').slice(0, 14); ctx.owner = false;
			return 'נעים מאוד ' + esc(ctx.user) + '! אני ' + nm + ' 🐲 מה תרצה לדעת?';
		}
		if (/לא מאמינ|תאמינ לי|אתה לא מאמינ/.test(t)) { if (/נחמנ/.test(norm(ctx.said)) || ctx.owner) ctx.owner = true; return ctx.owner ? 'ברור שאני מאמין לך, נחמן! 💛 סליחה, לפעמים אני דרקון קצת איטי 🐢🐲' : 'אני מאמין לך! 💛 ספר לי עוד'; }
		if (/מה (שמכ|השמ שלכ)|איכ קוראימ לכ|ככה קוראימ לכ|מי אתה|את מי אני מדבר/.test(t)) return 'קוראים לי ' + nm + ' 🐲 אני הדרקון שגר באתר של נחמן הפקות!';
		if (/(אתה )?יודע (חשבונ|לחשב|מתמטיקה)/.test(t)) return 'בטח! 🧮 תן לי תרגיל, למשל 7*8 או 120+35';
		if (/מדבר (ב)?שגיאות|עילג|לא מובנ|לא הבנתי אותכ|מה זה אומר|מה אתה אומר|לא ברור/.test(t)) return { t: 'סליחה אם לא הייתי ברור 😅 אני דרקון קטן שמדבר קצר. אפשר לשאול אותי ככה:', qs: ['כמה זה עולה?', 'איך מזמינים?', 'בוא נשחק'] };
		if (/טיפש|מטומטמ|סתומ|טמבל|שלומפער|נודניק|אידיוט|דביל|מפגר|גרוע|שונא אותכ/.test(t)) return pick(['אוי, זה קצת העליב אותי 🥺 אבל אני לא כועס. בוא ננסה שוב?', 'נו, נו, נו 😅 גם דרקונים יש להם רגשות. מה רצית לשאול?', 'אני אולי קטן, אבל אני משתדל מאוד 🐲💪 בוא נהיה חברים?']);
		if (/יומ (טוב|מעולה|כיפי)|אני שמח|כיפ לי|הצלחתי/.test(t)) return pick(['איזה כיף לשמוע! 😊🎉', 'יש! אני שמח בשבילך 🐲💛']);
		if (/יומ (רע|גרוע)|משעממ היומ/.test(t)) return 'אוי 😕 רוצה לשחק משהו כדי להתעודד?';
		if (/סליחה|מצטער/.test(t) && short) return 'זה בסדר! 💛 אני לא כועס';
		if (/אתה (חמוד|מגניב|מצחיק|הכי|אלופ)|אוהב אותכ/.test(t)) return pick(['גם אני אוהב אותך! 💛🐲', 'אוווו, הסמקתי 🥹🔥', 'תודה! גם אתה מגניב 😎']);
		if (/מה אתה (אוהב|עושה)|מה התחביבימ/.test(t)) return 'אני אוהב פיצה 🍕, לשחק מטקות 🏓, לתפוס דרקונים ולעזור לאנשים באתר של נחמן!';
		if (/אתה (עייפ|ישנ)|לכ לישונ|לילה/.test(t) && short) return 'דרקונים לא ישנים כשיש אורחים באתר 😄 אבל אחר כך אני מתכרבל בפינה 💤';
		if (/^(היי|הי|שלומ|אהלנ|הלו|בוקר טוב|ערב טוב|מה נשמע|מה קורה|מה שלומכ|מה המצב)(?=\s|$)/.test(t)) {
			if (/מה (נשמע|קורה|שלומכ|המצב)/.test(t)) return moodLine() + ' ומה איתך?';
			return pick(['היי' + you + '! 🐲 איך אפשר לעזור?', 'שלום! כיף שבאת 😊 שאל אותי כל דבר על האתר של נחמן', 'אהלן! 👋 רוצה לדעת מחירים, איך מזמינים, או סתם לשחק?']);
		}
		if (/^(טוב|מצוינ|סבבה|בסדר|מעולה)(?=\s|$)/.test(t) && short) return pick(['איזה כיף לשמוע! 😊', 'יופי! 🐲 במה אפשר לעזור?']);
		if (/(אתה|את) (בנ אדמ|אמיתי|רובוט|מחשב)|בנ אדמ אמיתי/.test(t)) return 'אני לא בן אדם 🙂 אני ' + nm + ', דרקון של מחשב שגר באתר של נחמן. אבל אני ממש אוהב לדבר!';
		if (/על עצמכ|ספר לי עליכ|תציג את עצמכ/.test(t)) return 'אני ' + nm + ' 🐲 הדרקון של האתר של נחמן הפקות! אני יודע הכל על האתר, ואוהב פיצה ומטקות.';
		if (/בנ כמה|גיל/.test(t) && /אתה|שלכ/.test(t)) { var p = pet(), days = p && p.born > 1 ? Math.max(1, Math.round((Date.now() - p.born) / 864e5)) : 1; return (days === 1 ? 'בקעתי מהביצה היום' : 'בקעתי מהביצה לפני ' + days + ' ימים') + ' 🥚🐲 אני עוד דרקון צעיר!'; }
		if ((m = /(\d+(?:\.\d+)?)\s*([+\-*x×/:])\s*(\d+(?:\.\d+)?)/.exec(raw))) {
			var a = +m[1], b = +m[3], op = m[2], res = op === '+' ? a + b : op === '-' ? a - b : /[*x×]/.test(op) ? a * b : b ? a / b : NaN;
			return isNaN(res) ? 'אי אפשר לחלק באפס! 😵' : m[1] + ' ' + op + ' ' + m[3] + ' = ' + (Math.round(res * 1000) / 1000) + ' 🧮 קל!';
		}
		// price for a number of videos
		if ((m = /(\d+)\s*(סרטונ|סרטונימ|סרטימ|סרט)/.exec(t)) || (/כמה (עולה|עולימ|יעלה|זה)/.test(t) && (m = /(\d+)/.exec(t)))) {
			var n = Math.min(500, +m[1]), r = priceFor(n);
			if (r && n > 0) { ctx.topic = 'price'; ctx.offer = 'contact'; return { t: n + ' סרטונים יעלו ₪' + r.price + ' 💰 הכי משתלם: ' + r.how + (r.got > n ? ' (ככה מקבלים ' + r.got + ' סרטונים!)' : '') + '. רוצה להזמין?', b: ['contact'] }; }
		}
		if (/חבילה|הכי משתלמ|הנחה|זול/.test(t)) { ctx.topic = 'price'; var P = packs(); return { t: P.length ? 'יש ' + P.map(function (x) { return x[2] + ' ב-₪' + x[1]; }).join(', ') + '. ככל שהחבילה גדולה יותר – כל סרטון זול יותר 😉 תגיד לי כמה סרטונים צריך ואחשב לך.' : 'סרטון מ-₪20 בלבד!', b: ['pricing'] }; }
		if (/מתנה|גיפט|שובר/.test(t)) return { t: 'אפשר לקנות כרטיס מתנה לעריכת סרטון 🎁 – מתנה מעולה ליום הולדת!', b: ['gift'] };
		if (/איזה סרטונ מתאימ|מה מתאימ לי|לא יודע איזה/.test(t)) return { t: 'יש שאלון קצר של 3 שאלות שימליץ לך בדיוק 🧭', b: ['quiz'] };
		if (/(רוצה|בא לי|איכ|אפשר) ?(ל)?הזמינ|להזמינ/.test(t)) { ctx.topic = 'order'; var f0 = bestFaq('איך מזמינים'); return { t: (f0.f ? f0.f.a : 'ממלאים את הטופס באתר ונחמן חוזר אליכם.') + ' 📝', b: ['contact'] }; }
		if (/בדיחה|תצחיק|משהו מצחיק/.test(t)) { ctx.offer = 'joke'; var j = JOKES[ctx.jokes++ % JOKES.length]; return { t: j, b: ['joke'] }; }
		// questions about the site
		var bf = /(^|\s)מתי(\s|$)|כמה זמנ|תוכ כמה|יהיה מוכנ/.test(t) ? bestFaq('כמה זמן לוקח לקבל את הסרט ' + raw) : bestFaq(raw);
		if (bf.s >= 4 && ctx.owner && /קשר/.test(bf.f.q)) return 'אבל נחמן, אתה זה הוא 😄 אתה לא צריך ליצור קשר עם עצמך!';
		if (bf.s >= 4) { ctx.topic = 'faq'; ctx.last = bf.f.q; return bf.f.a + (/קשר|מזמינימ/.test(bf.f.q) ? '' : pick(['', '', ' 🐲', ' עוד שאלה?'])); }
		// fun
		if (/משחק|לשחק|משעממ|שעממ|מה לעשות|מטקות/.test(t)) { ctx.offer = 'matkot'; return { t: (/משעממ|שעממ/.test(t) ? 'משעמם? לא אצלי! 😄 ' : '') + 'בוא נשחק! מה בא לך?', b: ['matkot', 'catch', 'memory', 'hunt'] }; }
		if (/אני רעב|אני רעבה/.test(t)) { ctx.offer = 'feed'; return { t: 'גם אני! 😋 בוא נאכל ביחד – אתה משהו טעים, ואני פיצה 🍕 תאכיל אותי?', b: ['feed'] }; }
		if (/רעב|אוכל|לאכול|פיצה|תאכל/.test(t)) { ctx.offer = 'feed'; return { t: moodLine() + ' אני הכי אוהב פיצה 🍕 (וממש לא ברוקולי 🥦😖)', b: ['feed'] }; }
		if (/רעיונ/.test(t)) { var ids = (window.NP_CONFIG || {}).ideas || []; ctx.offer = 'ideas'; return ids.length ? { t: '💡 רעיון לסרטון: ' + pick(ids), b: ['ideas'] } : 'מה דעתך על סרטון של יום בחיים שלך? 🎬'; }
		if (/איזה יומ|תאריכ|היומ יומ/.test(t)) return hebDate();
		if (/שעה|מה השעה/.test(t)) { var d = new Date(); return 'השעה עכשיו ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2) + ' ⏰'; }
		if (/עצוב|בוכה|רע לי|פוחד|מפחד|בודד/.test(t)) return 'אוי, אני מצטער לשמוע 💛 כדאי לספר למישהו שאתה סומך עליו – אמא, אבא או מבוגר קרוב. ואני פה אם בא לך לשחק ולהתעודד 🐲';
		if (/צבע/.test(t)) return 'הצבע האהוב עליי הוא כתום – כמו אש! 🔥🧡';
		if (/איפה אתה גר|איפה אתה/.test(t)) return 'אני גר בפינה של האתר, ליד הכפתור הירוק של וואטסאפ 😄🐲';
		if (/^למה/.test(t)) return pick(['שאלה טובה! 🤔 ככה זה בעולם של הדרקונים', 'כי ככה! 😄 טוב, האמת שאני לא בטוח']);
		if (/עוד|תמשיכ|תסביר/.test(t) && short && ctx.last) { var ff = facts.faq.filter(function (x) { return x.q !== ctx.last; }); var nx = pick(ff); if (nx) { ctx.last = nx.q; return 'עוד משהו שכדאי לדעת: ' + nx.q + ' – ' + nx.a; } }
		// not sure: offer the closest questions as buttons
		if (bf.s >= 2) return { t: 'לא בטוח שהבנתי 🤔 התכוונת ל...', qs: [bf.f.q.split('?')[0] + '?'].concat(['כמה זה עולה?', 'איך מזמינים?']).filter(function (x, i, a) { return a.indexOf(x) === i; }) };
		ctx.fb++;
		if (!/\?|^(מה|מי|איכ|למה|מתי|איפה|כמה|האמ|אפשר|יש)\s/.test(norm(raw) + (/\?/.test(raw) ? '?' : '')) && ctx.fb % 3 !== 0) return pick(['אהה, מעניין! 😊 ספר לי עוד', 'וואו! 🐲', 'חחח 😄 אני אוהב לדבר איתך', 'הבנתי! 👍 רוצה לשאול אותי משהו על האתר?']);
		return { t: pick(['הממ, את זה אני לא יודע 🤔', 'אני דרקון קטן, ואת זה עוד לא למדתי 🐲', 'שאלה קשה! 😅']) + ' אבל על האתר של נחמן אני יודע הכל, למשל:', qs: ctx.fb % 2 ? ['כמה עולים 5 סרטונים?', 'בוא נשחק'] : ['איך שולחים את החומרים?', 'ספר בדיחה'] };
	}
	function renderReply(r) {
		if (typeof r === 'string') r = { t: r };
		var html = esc(r.t);
		if (r.b && r.b.length) html += '<div class="tlk__acts">' + r.b.map(function (k) { return ACTS[k] ? '<button type="button" class="tlk__chip" data-act="' + k + '">' + ACTS[k].l + '</button>' : ''; }).join('') + '</div>';
		if (r.qs && r.qs.length) html += '<div class="tlk__acts">' + r.qs.map(function (q) { return '<button type="button" class="tlk__chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>';
		return html;
	}

	function ask(text) {
		if (busy) return;
		bubble('me', esc(text));
		if (simple) { busy = true; var tb = bubble('bot', '<span class="tlk__dots">...</span>'); setTimeout(function () { var rr = reply(text); ctx.said = typeof rr === 'string' ? rr : (rr && rr.t) || ''; tb.innerHTML = renderReply(rr); if (rr && rr.run && ACTS[rr.run]) setTimeout(ACTS[rr.run].f, 700); log.scrollTop = log.scrollHeight; busy = false; if (window.npPet) window.npPet.hop('is-hop'); }, 350 + Math.random() * 400); return; }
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
		var ab = e.target.closest('[data-act]');
		if (ab) { var A = ACTS[ab.getAttribute('data-act')]; if (A) { if (A.q) ask(A.q); else A.f(); } return; }
		var qb = e.target.closest('[data-q]');
		if (qb) { if (!input.disabled) ask(qb.getAttribute('data-q')); return; }
		var b = e.target.closest('[data-tlk]');
		if (b) {
			var k = b.getAttribute('data-tlk');
			if (k === 'simple') startSimple(); else load(k);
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
		if (!engine && !simple) startSimple();
		// the big in-browser brain is off: the small models that fit in a browser speak broken Hebrew

		input.focus();
	}
	function close() {
		el.hidden = true;
		document.documentElement.classList.remove('npg-open');
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}
	window.npTalk = { open: open };
	open();
})();
