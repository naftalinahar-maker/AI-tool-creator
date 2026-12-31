/* "יוצר תמונה לסרטון" – AI thumbnails. Free without sign-in: Flux through Pollinations (no key, ~1 image / 45 s).
   Nano Banana models go through Puter.js (each visitor uses their own free Puter account, so the site needs no API key). The title is drawn on a canvas, then the PNG is downloaded. */
(function () {
	'use strict';
	var $ = function (id) { return document.getElementById(id); };
	var form = $('tform'), canvas = $('t-canvas'), ctx = canvas.getContext('2d'), stage = $('t-stage');
	var status = $('t-status'), go = form.querySelector('.thumb__go');
	var SIZES = { wide: [1280, 720, '16:9 wide landscape'], tall: [1080, 1920, '9:16 tall vertical'], square: [1080, 1080, '1:1 square'] };
	var img = null, busy = false, puterP = null;

	function say(t, err) { status.textContent = t; status.classList.toggle('is-err', !!err); }

	function loadPuter() {
		if (window.puter) return Promise.resolve(window.puter);
		if (puterP) return puterP;
		puterP = new Promise(function (ok, no) {
			var s = document.createElement('script');
			s.src = 'https://js.puter.com/v2/';
			s.onload = function () { window.puter ? ok(window.puter) : no(new Error('Puter לא נטען')); };
			s.onerror = function () { puterP = null; no(new Error('אין חיבור לשירות התמונות')); };
			document.head.appendChild(s);
		});
		return puterP;
	}

	function size() { return SIZES[$('t-size').value] || SIZES.wide; }

	function draw() {
		var sz = size(), W = sz[0], H = sz[1];
		canvas.width = W; canvas.height = H;
		stage.setAttribute('data-size', $('t-size').value);
		ctx.clearRect(0, 0, W, H);
		if (!img) return;
		// cover: fill the whole frame, crop what is left over
		var r = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * r, h = img.naturalHeight * r;
		ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
		var t = $('t-title').value.trim();
		if (!t) return;
		var pos = $('t-pos').value, fs = Math.round(Math.min(W, H) * (W > H ? .14 : .12));
		ctx.font = '900 ' + fs + 'px Heebo, "Secular One", Arial, sans-serif';
		ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		// wrap into lines that fit
		var words = t.split(/\s+/), lines = [], line = '';
		words.forEach(function (wd) {
			var test = line ? line + ' ' + wd : wd;
			if (ctx.measureText(test).width > W * .9 && line) { lines.push(line); line = wd; } else line = test;
		});
		if (line) lines.push(line);
		while (lines.length && ctx.measureText(lines.reduce(function (a, b) { return a.length > b.length ? a : b; })).width > W * .94 && fs > 20) {
			fs -= 4; ctx.font = '900 ' + fs + 'px Heebo, "Secular One", Arial, sans-serif';
		}
		var lh = fs * 1.12, block = lh * lines.length;
		var y0 = pos === 'top' ? H * .06 + lh / 2 : pos === 'middle' ? H / 2 - block / 2 + lh / 2 : H - H * .06 - block + lh / 2;
		// soft dark band behind the text so it is readable on any picture
		var g = ctx.createLinearGradient(0, y0 - lh, 0, y0 + block);
		g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, 'rgba(0,0,0,.45)'); g.addColorStop(.65, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = g; ctx.fillRect(0, y0 - lh, W, block + lh);
		lines.forEach(function (ln, i) {
			var y = y0 + i * lh;
			ctx.lineJoin = 'round'; ctx.lineWidth = fs * .16; ctx.strokeStyle = '#140b06';
			ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = fs * .25;
			ctx.strokeText(ln, W / 2, y);
			ctx.shadowBlur = 0;
			ctx.fillStyle = $('t-color').value; ctx.fillText(ln, W / 2, y);
		});
	}

	function ready(newImg) {
		img = newImg;
		$('t-empty').hidden = true;
		$('t-dl').disabled = false;
		draw();
		if (window.innerWidth < 860) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

	function toImg(src) {
		return new Promise(function (ok, no) {
			var i = new Image();
			if (!/^(data|blob):/.test(src)) i.crossOrigin = 'anonymous';
			i.onload = function () { ok(i); };
			i.onerror = function () { no(new Error('התמונה לא נטענה')); };
			i.src = src;
		});
	}

	// Flux understands English only, so a Hebrew description is translated first (free, no key).
	function toEnglish(t) {
		if (!/[\u0590-\u05FF]/.test(t)) return Promise.resolve(t);
		return fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=iw&tl=en&dt=t&q=' + encodeURIComponent(t))
			.then(function (r) { return r.json(); })
			.then(function (j) { var o = (j[0] || []).map(function (x) { return x[0]; }).join(''); if (!o) throw 0; return o; })
			.catch(function () {
				return fetch('https://api.mymemory.translated.net/get?langpair=he|en&q=' + encodeURIComponent(t.slice(0, 450)))
					.then(function (r) { return r.json(); })
					.then(function (j) { return (j.responseData && j.responseData.translatedText) || t; });
			})
			.catch(function () { return t; });
	}

	// Free, no sign-in: Pollinations (1 image about every 45 seconds per visitor).
	var waitT = 0;
	function freeImage(prompt, model, sz, tries) {
		var w = sz[0], h = sz[1], k = Math.min(1, 1280 / Math.max(w, h));
		var url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) + '?width=' + Math.round(w * k) + '&height=' + Math.round(h * k) +
			'&nologo=true&private=true&model=' + encodeURIComponent(model) + '&seed=' + Math.floor(Math.random() * 1e9);
		return fetch(url).then(function (r) {
			var ct = r.headers.get('content-type') || '';
			if (r.ok && ct.indexOf('image') === 0) return r.blob().then(function (b) { return toImg(URL.createObjectURL(b)); });
			return r.text().then(function (t) {
				var sec = /retry after (\d+)/i.exec(t);
				if ((r.status === 402 || r.status === 429) && (tries || 0) < 4) {
					// the free limit: wait the seconds it asks for (with a countdown), then try again
					var left = sec ? +sec[1] + 1 : 46;
					return new Promise(function (ok) {
						(function tick() {
							say('⏳ השירות החינמי נותן תמונה אחת בכל 45 שניות. עוד ' + left + ' שניות זה מתחיל לבד...');
							if (left-- <= 0) ok(); else waitT = setTimeout(tick, 1000);
						})();
					}).then(function () {
						say('🎨 מצייר... זה לוקח בערך 10–30 שניות');
						return freeImage(prompt, model, sz, (tries || 0) + 1);
					});
				}
				if (r.status >= 500 && (tries || 0) < 3) {
					// the free service is busy for a moment: try again by itself
					say('⏳ השירות עמוס רגע... מנסה שוב (' + ((tries || 0) + 1) + '/3)');
					return new Promise(function (ok) { waitT = setTimeout(ok, 6000); }).then(function () {
						say('🎨 מצייר... זה לוקח בערך 10–30 שניות');
						return freeImage(prompt, (tries || 0) >= 1 && model === 'flux' ? 'turbo' : model, sz, (tries || 0) + 1);
					});
				}
				throw new Error('השירות החינמי עמוס עכשיו (' + r.status + '). נסו שוב עוד דקה.');
			});
		});
	}

	function generate() {
		if (busy) return;
		var what = $('t-prompt').value.trim();
		if (!what) { $('t-prompt').focus(); return; }
		var model = $('t-model').value, sz = size(), free = model.indexOf('free:') === 0;
		var prompt = what + '. ' + $('t-style').value + ', ' + sz[2] + ' aspect ratio composition, leave some empty space for a title, no text, no letters, no watermark.';
		busy = true; go.disabled = true; $('t-again').disabled = true;
		stage.classList.add('is-busy'); $('t-empty').hidden = !img;
		say('🎨 מצייר... זה לוקח בערך 10–30 שניות');
		var tail = '. ' + $('t-style').value + ', ' + sz[2] + ' aspect ratio composition, leave some empty space for a title, no text, no letters, no watermark.';
		var job = free ? toEnglish(what).then(function (en) { return freeImage('Main subject, big and clearly visible in the center: ' + en + tail, model.slice(5), sz, 0); }) : loadPuter().then(function (puter) {
			return puter.ai.txt2img(prompt, { model: model });
		}).then(function (el) {
			return toImg(el && el.src ? el.src : String(el));
		});
		job.then(function (i) {
			ready(i);
			say('✅ מוכן! אפשר לשנות כותרת וצבע, ולהוריד.');
			$('t-again').disabled = false;
		}).catch(function (e) {
			var m = (e && (e.message || (e.error && e.error.message) || e.error)) || e;
			if (typeof m !== 'string') { try { m = JSON.stringify(m); } catch (er) { m = 'שגיאה'; } }
			if (/failed to fetch|network/i.test(m)) m = 'אין חיבור לשירות התמונות. בדקו את האינטרנט ונסו שוב.';
			else if (!free && /insufficient|funds|credit|quota|limit/i.test(m)) m = 'נגמרו התמונות החינמיות בחשבון Puter. בחרו ⚡ ציור מהיר – הוא חינם בלי התחברות.';
			else if (!free && /auth|sign|cancel|closed/i.test(m)) m = 'לציור המקצועי צריך להתחבר ל-Puter. אפשר לבחור ⚡ ציור מהיר – בלי התחברות.';
			say('😕 ' + m, true);
		}).then(function () {
			busy = false; go.disabled = false; stage.classList.remove('is-busy');
			if (!img) $('t-empty').hidden = false;
		});
	}

	form.addEventListener('submit', function (e) { e.preventDefault(); generate(); });
	$('t-again').addEventListener('click', generate);
	form.querySelector('.thumb__chips').addEventListener('click', function (e) {
		var b = e.target.closest('[data-p]'); if (!b) return;
		$('t-prompt').value = b.getAttribute('data-p'); $('t-prompt').focus();
	});
	['t-title', 't-pos', 't-color', 't-size'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });

	$('t-file').addEventListener('change', function () {
		var f = this.files && this.files[0]; if (!f) return;
		toImg(URL.createObjectURL(f)).then(function (i) { ready(i); say('✅ התמונה עלתה. עכשיו כתבו כותרת למעלה.'); });
	});

	$('t-dl').addEventListener('click', function () {
		var name = 'nachman-thumbnail-' + Date.now().toString(36) + '.png';
		try {
			canvas.toBlob(function (b) {
				if (!b) { say('😕 לא הצלחתי לשמור. נסו ללחוץ שוב.', true); return; }
				var a = document.createElement('a');
				a.href = URL.createObjectURL(b); a.download = name;
				document.body.appendChild(a); a.click();
				setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 4000);
			}, 'image/png');
		} catch (e) {
			say('😕 הדפדפן לא מאפשר לשמור את התמונה הזאת. נסו "עוד גרסה".', true);
		}
	});

	// warm up Puter only when a Nano Banana model is picked
	$('t-model').addEventListener('change', function () { if (this.value.indexOf('free:') !== 0) loadPuter().catch(function () {}); });
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
	draw();
})();
