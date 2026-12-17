/* נחמן הפקות – הזמנת עריכה אוטומטית: העלאת חומרים, מעקב, תצוגה מקדימה, תשלום והמלצה.
   Talks to the free Google Apps Script backend (NP_CONFIG.videoBackend). */
(function () {
	'use strict';
	var PAY_OPEN = !(window.NP_CONFIG && window.NP_CONFIG.paymentsOpen === false);
	var API = (window.NP_CONFIG && window.NP_CONFIG.videoBackend) || '';
	var $ = function (s) { return document.querySelector(s); };
	var CHUNK = 8 * 1024 * 1024;
	// T(): the page's language. Hebrew pages have no dictionary, so the Hebrew text below is used as is.
	var T = function (s) { var d = window.NP_I18N || {}, a = arguments, t = d[s] != null ? d[s] : s; return t.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); };
	var FORMAT_HE = { reels: T('רילס / סטורי / טיקטוק'), youtube: T('יוטיוב'), square: T('ריבוע'), portrait: T('פוסט לאורך') };
	var qs = new URLSearchParams(location.search);

	function post(body) {
		return fetch(API, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
			.then(function (r) { return r.json(); })
			.then(function (j) { if (!j.ok) throw new Error(j.error || T('שגיאה')); return j; });
	}
	function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
	function fmtBytes(n) { return n > 1e9 ? (n / 1e9).toFixed(1) + 'GB' : Math.max(1, Math.round(n / 1e6)) + 'MB'; }
	function setStatus(t, err) { var el = $('#o-status'); el.textContent = t || ''; el.classList.toggle('is-err', !!err); }

	if (!API) {
		var off = $('#o-off'); if (off) off.hidden = false;
		var f = $('#oform-wrap'); if (f) f.hidden = true;
		return;
	}

	// ------------------------------------------------------------ new order
	var form = $('#oform'), picked = { mats: [], logo: null, music: null };
	function renderList() {
		var ul = $('#o-files'), all = picked.mats.concat(picked.logo ? [picked.logo] : [], picked.music ? [picked.music] : []);
		ul.innerHTML = all.map(function (f) {
			var tag = f === picked.logo ? ' (' + T('לוגו') + ')' : f === picked.music ? ' (' + T('מוזיקה') + ')' : '';
			return '<li>' + (/^image/.test(f.type) ? '🖼️' : /^audio/.test(f.type) ? '🎵' : '🎬') + ' ' + esc(f.name) + tag + ' <small>' + fmtBytes(f.size) + '</small></li>';
		}).join('');
		var tot = all.reduce(function (s, f) { return s + f.size; }, 0);
		$('#o-total').textContent = all.length ? T('{0} קבצים · {1}', all.length, fmtBytes(tot)) : '';
	}
	function addMats(list) {
		Array.prototype.forEach.call(list, function (f) {
			if (/^(video|image)\//.test(f.type) || /\.(mov|mp4|m4v|mkv|avi|mts|3gp|jpe?g|png|webp)$/i.test(f.name)) picked.mats.push(f);
		});
		renderList();
	}
	if (form) {
		var drop = $('#o-drop');
		$('#o-mats').addEventListener('change', function (e) { addMats(e.target.files); e.target.value = ''; });
		$('#o-logo').addEventListener('change', function (e) { picked.logo = e.target.files[0] || null; renderList(); });
		$('#o-music').addEventListener('change', function (e) { picked.music = e.target.files[0] || null; renderList(); });
		['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
		['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
		drop.addEventListener('drop', function (e) { addMats(e.dataTransfer.files); });
		$('#o-clear').addEventListener('click', function () { picked = { mats: [], logo: null, music: null }; renderList(); });
		document.querySelectorAll('[data-req]').forEach(function (b) {
			b.addEventListener('click', function () { var t = $('#o-request'); t.value = (t.value ? t.value + '\n' : '') + b.getAttribute('data-req'); t.focus(); });
		});
		form.addEventListener('submit', function (e) { e.preventDefault(); startOrder(); });
		if (PAY_OPEN) setupPkg(); else closePayments();
	}

	// NP_CONFIG.paymentsOpen=false: free preview only, no payment buttons or packages
	function closePayments() {
		var w = $('#o-pkgwrap'); if (w) w.remove();
		var k = $('#o-pkg'); if (k && k.closest('label')) k.closest('label').remove();
		var ki = $('#o-pkg-info'); if (ki) ki.remove();
		var lead = document.querySelector('.ord .section__lead');
		if (lead) lead.textContent = T('בלי הרשמה: הסרט מופיע כאן בדף, עם תצוגה מקדימה בחינם.');
		var pay = $('#o-pay');
		if (pay) pay.innerHTML = '<h2>✨ ' + T('זו התצוגה המקדימה שלך') + '</h2><p>' + T('התשלום על הסרט המלא עוד לא פתוח באתר. בינתיים התצוגה המקדימה בחינם.') + '</p>';
	}

	function setupPkg() {
		var inp = $('#o-pkg'), info = $('#o-pkg-info');
		if (inp) {
			if (qs.get('pkg')) inp.value = qs.get('pkg');
			else try { inp.value = localStorage.getItem('np-pkg') || ''; } catch (e) { }
			var check = function () {
				var c = inp.value.trim().toUpperCase();
				if (c.length < 8) { info.textContent = ''; return; }
				post({ action: 'pkg_check', code: c }).then(function (r) {
					info.textContent = T('✅ קוד תקין: נשארו {0} מתוך {1} סרטונים. ההזמנה הזו לא תעלה כסף.', r.left, r.size);
					try { localStorage.setItem('np-pkg', c); } catch (e) { }
				}).catch(function (e) { info.textContent = '⚠️ ' + e.message; });
			};
			inp.addEventListener('change', check);
			if (inp.value) { check(); var d = $('#o-more'); if (d) d.open = true; }
		}
		var f = $('#o-pkgbuy');
		if (!f) return;
		var tok = '';
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var st = $('#o-pk-status'), size = (f.querySelector('input[name=pkgsize]:checked') || {}).value || '10';
			$('#o-pk-go').disabled = true; st.textContent = T('רגע…');
			post({ action: 'pkg_buy', size: size, name: $('#o-pk-name').value.trim(), email: $('#o-pk-email').value.trim(), phone: $('#o-pk-phone').value.trim() })
				.then(function (r) {
					tok = r.token; st.textContent = '';
					$('#o-pk-price').textContent = r.price; $('#o-pk-ref').textContent = r.ref;
					$('#o-pk-phone2').textContent = r.pay.phone || '';
					if (r.pay.bit) { $('#o-pk-bit').href = r.pay.bit; $('#o-pk-bit').hidden = false; }
					if (r.pay.paybox) { $('#o-pk-paybox').href = r.pay.paybox; $('#o-pk-paybox').hidden = false; }
					var pl = payLink(size);
					if (pl) { $('#o-pk-pplink').href = pl; $('#o-pk-pplink').hidden = false; $('#o-pk-claim').textContent = T('✅ שילמתי (PayPal / ביט / פייבוקס)'); }
					$('#o-pk-pay').hidden = false; $('#o-pk-go').hidden = true;
				}).catch(function (err) { st.textContent = '⚠️ ' + err.message; $('#o-pk-go').disabled = false; });
		});
		$('#o-pk-claim').addEventListener('click', function () {
			var st = $('#o-pk-status');
			this.disabled = true;
			post({ action: 'pkg_claim', token: tok, method: 'ביט/פייבוקס' }).then(function () {
				st.textContent = T('🙏 תודה! ברגע שנאשר את התשלום, הקוד יישלח אליך במייל.');
			}).catch(function (err) { st.textContent = '⚠️ ' + err.message; });
		});
	}

	var mode = 'files';
	document.querySelectorAll('.ord__mode button').forEach(function (b) {
		b.addEventListener('click', function () {
			mode = b.getAttribute('data-mode');
			document.querySelectorAll('.ord__mode button').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
			var idea = mode === 'idea';
			['#o-drop', '#o-files', '#o-total'].forEach(function (q) { var e = $(q); if (e) e.hidden = idea; });
			$('#o-idea-note').hidden = !idea;
			$('#o-req-label').textContent = idea ? T('על מה הסרטון? כתבו את הרעיון (למי, כמה זמן, איזה סגנון)') : T('על מה הסרטון ומה לעשות איתו?');
			$('#o-request').placeholder = idea ? T('למשל: סרטון של 40 שניות לחנוכה, מרגש, על משפחה שמדליקה נרות. קריינית.') : T('למשל: שיעור של הרב כהן על אמונה. רילס של דקה מהקטע הכי מרגש, עם כתוביות.');
		});
	});

	function filesToSend() {
		var out = mode === 'idea' ? [{ file: new File([$('#o-request').value.trim() + '\n[pictures:' + ((document.querySelector('input[name=pics]:checked') || {}).value || 'photos') + ']'], 'brief__idea.txt', { type: 'text/plain' }), name: 'brief__idea.txt' }]
			: picked.mats.map(function (f) { return { file: f, name: f.name }; });
		if (picked.logo) out.push({ file: picked.logo, name: 'logo__' + picked.logo.name });
		if (picked.music) out.push({ file: picked.music, name: 'music__' + picked.music.name });
		return out;
	}

	function startOrder() {
		var list = filesToSend();
		if (mode === 'idea') { if ($('#o-request').value.trim().length < 8) return setStatus(T('כתבו כמה מילים על הרעיון של הסרטון 🙂'), true); }
		else if (!picked.mats.length) return setStatus(T('צריך לבחור לפחות סרטון או תמונה אחת 🙂'), true);
		var formats = Array.prototype.map.call(document.querySelectorAll('input[name=fmt]:checked'), function (c) { return c.value; });
		if (!formats.length) return setStatus(T('בחרו לפחות גודל אחד'), true);
		var btn = $('#o-go'); btn.disabled = true;
		setStatus(T('פותח הזמנה…'));
		var body = {
			action: 'create', origin: location.origin, name: $('#o-name').value.trim(), email: $('#o-email').value.trim(),
			phone: $('#o-phone').value.trim(), request: $('#o-request').value.trim(), formats: formats,
			quality: $('#o-quality').value,
			pkg: ($('#o-pkg') ? $('#o-pkg').value.trim().toUpperCase() : ''),
			files: list.map(function (x) { return { name: x.name, size: x.file.size, type: x.file.type || 'application/octet-stream' }; })
		};
		post(body).then(function (res) {
			try { localStorage.setItem('np-order', JSON.stringify({ id: res.id, t: res.token })); } catch (e) { }
			$('#o-bar').hidden = false;
			var total = list.reduce(function (s, x) { return s + x.file.size; }, 0), doneBytes = 0;
			var chain = Promise.resolve();
			list.forEach(function (x, i) {
				chain = chain.then(function () {
					return uploadOne(x, res.uploads[i].url, res, function (b) {
						var p = Math.floor(100 * (doneBytes + b) / total);
						$('#o-bar-fill').style.width = p + '%';
						setStatus(T('מעלה {0}/{1}: {2} – {3}% · לא לסגור את הדף עד סוף ההעלאה', i + 1, list.length, x.name, p));
					}).then(function () { doneBytes += x.file.size; });
				});
			});
			return chain.then(function () {
				setStatus(T('כל הקבצים הועלו ✓ שולח לעריכה…'));
				return post({ action: 'submit', id: res.id, token: res.token });
			}).then(function () {
				location.href = 'order.html?id=' + encodeURIComponent(res.id) + '&t=' + encodeURIComponent(res.token);
			});
		}).catch(function (err) {
			btn.disabled = false;
			setStatus(T('לא הצלחנו: {0} – נסו שוב, או כתבו לנו בוואטסאפ', err.message), true);
		});
	}

	// Direct, resumable upload to Google Drive (8MB pieces). If the browser blocks it,
	// fall back to sending the pieces through the backend.
	function uploadOne(x, url, res, onBytes) {
		var f = x.file;
		return putChunks(url, f, onBytes).catch(function (err) {
			if (err && err.cors) return proxyChunks(x, res, onBytes);
			throw err;
		});
	}
	function putChunks(url, f, onBytes) {
		return new Promise(function (resolve, reject) {
			var off = 0, tries = 0;
			function next() {
				var end = Math.min(off + CHUNK, f.size);
				var xhr = new XMLHttpRequest();
				xhr.open('PUT', url);
				if (f.size) xhr.setRequestHeader('Content-Range', 'bytes ' + off + '-' + (end - 1) + '/' + f.size);
				xhr.upload.onprogress = function (e) { onBytes(off + e.loaded); };
				xhr.onload = function () {
					if (xhr.status === 200 || xhr.status === 201) { onBytes(f.size); return resolve(); }
					if (xhr.status === 308) {
						var rg = xhr.getResponseHeader('Range');
						off = rg ? Number(rg.split('-')[1]) + 1 : end; tries = 0; return next();
					}
					retry(T('שגיאה') + ' ' + xhr.status);
				};
				xhr.onerror = function () {
					if (off === 0 && tries === 0) { var e = new Error('cors'); e.cors = true; return reject(e); }
					retry(T('בעיית רשת'));
				};
				xhr.send(f.slice(off, end));
			}
			function retry(msg) {
				if (++tries > 6) return reject(new Error(msg));
				setTimeout(next, 2000 * tries);
			}
			next();
		});
	}
	function proxyChunks(x, res, onBytes) {
		var f = x.file, size = 6 * 1024 * 1024, n = Math.max(1, Math.ceil(f.size / size)), i = 0;
		function one() {
			if (i >= n) return Promise.resolve();
			var blob = f.slice(i * size, Math.min(f.size, (i + 1) * size));
			return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.readAsDataURL(blob); })
				.then(function (b64) { return post({ action: 'chunk', id: res.id, token: res.token, name: x.name, index: i, total: n, data: b64 }); })
				.then(function () { i++; onBytes(Math.min(f.size, i * size)); return one(); });
		}
		return one();
	}

	// ------------------------------------------------------------ order status page
	var oid = qs.get('id'), otk = qs.get('t'), timer = null, lastStatus = '';
	if (oid && otk) {
		$('#oform-wrap').hidden = true;
		var intro = $('#o-intro'); if (intro) intro.hidden = true;
		$('#o-track').hidden = false;
		poll();
	} else if (form) {
		try {
			var last = JSON.parse(localStorage.getItem('np-order') || 'null');
			if (last && last.id) { var a = $('#o-last'); a.hidden = false; a.href = 'order.html?id=' + last.id + '&t=' + last.t; }
		} catch (e) { }
	}

	function poll() {
		post({ action: 'status', id: oid, token: otk }).then(show).catch(function (e) {
			$('#o-msg').textContent = e.message;
		}).then(function () {
			clearTimeout(timer);
			if (['uploading', 'queued', 'processing'].indexOf(lastStatus) > -1 || (lastStatus === 'ready')) timer = setTimeout(poll, lastStatus === 'ready' ? 30000 : 15000);
		});
	}

	function show(s) {
		var first = lastStatus !== s.status;
		lastStatus = s.status;
		$('#o-hello').textContent = T('שלום {0} 👋 הזמנה {1}', s.name || '', '\u2066' + s.id + '\u2069');
		// translated pages: status from the page's dictionary; the server's Hebrew progress notes are left out
		var stText = window.NP_I18N ? T('@' + s.status) : s.statusText;
		$('#o-msg').textContent = (stText.charAt(0) === '@' ? s.statusText : stText) + (!window.NP_I18N && s.message && s.message !== s.statusText ? ' · ' + s.message : '');
		var working = ['uploading', 'queued', 'processing'].indexOf(s.status) > -1;
		var ORDER = ['sent', 'queued', 'processing', 'ready'];
		var at = { uploading: 0, queued: 1, processing: 2, ready: 3, delivered: 3 }[s.status];
		document.querySelectorAll('#o-steps li').forEach(function (li, i) {
			li.className = at === undefined ? '' : (i < at || (i === 3 && at === 3) ? 'is-done' : (i === at ? 'is-now' : ''));
		});
		if (!PAY_OPEN && s.status === 'ready' && !s.paid) $('#o-msg').textContent = T('הסרט מוכן! התצוגה המקדימה כאן למטה 👇');
		$('#o-prog').hidden = !working;
		$('#o-prog-fill').style.width = Math.max(3, s.progress) + '%';
		$('#o-wait').hidden = !working;
		if (s.status === 'failed') $('#o-msg').textContent = T('הייתה תקלה בעריכה. נחמן קיבל הודעה ויחזור אליך בהקדם 🙏');
		if (!first && !(s.paid && !$('#o-dl').childElementCount)) return;
		var res = $('#o-result');
		res.hidden = !s.outputs.length;
		if (s.summary) $('#o-summary').textContent = '✂️ ' + s.summary;
		$('#o-previews').innerHTML = s.outputs.map(function (o) {
			var tall = o.height > o.width;
			return '<figure class="ord__pv' + (tall ? ' is-tall' : '') + '"><figcaption>' + esc(FORMAT_HE[o.format] || o.format) + ' · ' + Math.round(o.duration) + ' ' + T('שנ׳') + '</figcaption>' +
				(s.paid ? '' : '<iframe src="' + esc(o.preview) + '" allow="autoplay; fullscreen" allowfullscreen loading="lazy" title="' + T('תצוגה מקדימה') + '"></iframe>') +
				(o.thumb ? '<img src="' + esc(o.thumb) + '" alt="' + T('תמונה ממוזערת') + '" loading="lazy">' : '') + '</figure>';
		}).join('');
		$('#o-pay').hidden = s.paid || s.status !== 'ready';
		if ($('#o-price')) $('#o-price').textContent = (window.npBirthday && window.npBirthdayPct && (((window.NP_CONFIG || {}).paypalHosted || {}).birthday || {})['1'])
			? Math.round(s.price * (100 - window.npBirthdayPct)) / 100 : s.price;
		if (PAY_OPEN && !s.paid && s.status === 'ready') setupPay(s);
		var dl = $('#o-dl');
		dl.hidden = !s.paid;
		if (s.paid) {
			dl.innerHTML = '<h3>' + T('🎉 תודה! הסרט שלך מוכן להורדה') + '</h3>' + s.outputs.map(function (o) {
				return '<p><a class="btn btn--fire" href="' + esc(o.download) + '" target="_blank" rel="noopener">⬇️ ' + esc(FORMAT_HE[o.format] || o.format) +
					' (' + o.width + '×' + o.height + ')</a> ' + (o.thumbDownload ? '<a class="btn btn--ghost" href="' + esc(o.thumbDownload) + '" target="_blank" rel="noopener">🖼️ ' + T('תמונה ממוזערת') + '</a>' : '') + '</p>';
			}).join('') + '<p class="ord__small">' + T('שלחנו את הקישורים גם למייל. הם פעילים 30 יום.') + '</p>';
			$('#o-review').hidden = s.reviewed;
			$('#o-reviewed').hidden = !s.reviewed;
			if (qs.get('review') && !s.reviewed) setTimeout(function () { $('#o-review').scrollIntoView({ behavior: 'smooth' }); }, 400);
		}
	}

	// PayPal payment links from site settings; on Nachman's birthday (fx.js sets npBirthday) the discounted link wins.
	function payLink(size) {
		var hb = (window.NP_CONFIG && window.NP_CONFIG.paypalHosted) || {};
		var bd = window.npBirthday ? (hb.birthday || {}) : {};
		return bd[size] || (size === '1' ? hb.link : (hb.packs || {})[size]) || '';
	}

	var paySetUp = false;
	function setupPay(s) {
		if (paySetUp) return; paySetUp = true;
		var p = s.pay || {};
		if (p.bit) { var b = $('#o-bit'); b.hidden = false; b.href = p.bit; }
		if (p.paybox) { var x = $('#o-paybox'); x.hidden = false; x.href = p.paybox; }
		if (p.phone) $('#o-payphone').textContent = p.phone;
		$('#o-claim').addEventListener('click', function () {
			var m = $('#o-claim'); m.disabled = true;
			post({ action: 'paid_claim', id: oid, token: otk, method: 'bit/paybox' }).then(function () {
				m.textContent = T('✓ קיבלנו! ברגע שנחמן יראה את התשלום, הסרט יישלח אליך (גם במייל)');
			}).catch(function (e) { m.disabled = false; alert(e.message); });
		});
		if (s.claimed) { var c = $('#o-claim'); c.disabled = true; c.textContent = T('✓ מחכה לאישור התשלום'); }
		var hb = (window.NP_CONFIG && window.NP_CONFIG.paypalHosted) || {};
		var bdLink = window.npBirthday && (hb.birthday || {})['1'];
		if (bdLink) { // birthday: discounted PayPal button + price
			hb = { clientId: hb.clientId, buttonId: bdLink.split('/').pop(), link: bdLink };
		}
		if (!p.paypal && hb.link) { // PayPal payment link: opens PayPal's page (card or PayPal account), then press "I paid"
			var pl = $('#o-pplink'); pl.href = payLink('1') || hb.link; pl.hidden = false;
			if (!s.claimed) $('#o-claim').textContent = T('✅ שילמתי (PayPal / ביט / פייבוקס)');
		}
		if (!p.paypal && hb.clientId && hb.buttonId) { // PayPal button made in PayPal's site: pay, then press "I paid"
			var hs = document.createElement('script');
			hs.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(hb.clientId) + '&components=hosted-buttons&disable-funding=venmo&currency=ILS';
			hs.onload = function () {
				$('#o-paypal-wrap').hidden = false;
				window.paypal.HostedButtons({ hostedButtonId: hb.buttonId }).render('#o-paypal');
				$('#o-claim').textContent = T('✅ שילמתי (PayPal / ביט / פייבוקס)');
			};
			document.head.appendChild(hs);
		}
		if (p.paypal) {
			var sc = document.createElement('script');
			sc.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(p.paypal) + '&currency=ILS&locale=he_IL&intent=capture';
			sc.onload = function () {
				$('#o-paypal-wrap').hidden = false;
				window.paypal.Buttons({
					style: { layout: 'vertical', shape: 'pill', label: 'pay' },
					createOrder: function (d, actions) {
						return actions.order.create({ purchase_units: [{ custom_id: oid, description: 'עריכת סרט – נחמן הפקות ' + oid,
							amount: { currency_code: 'ILS', value: String(s.price) } }] });
					},
					onApprove: function (d, actions) {
						return actions.order.capture().then(function () {
							$('#o-paystatus').textContent = T('מאמת את התשלום…');
							return post({ action: 'paypal_verify', id: oid, token: otk, orderID: d.orderID });
						}).then(function () { $('#o-paystatus').textContent = T('✓ שולם!'); lastStatus = ''; poll(); })
							.catch(function (e) { $('#o-paystatus').textContent = e.message; });
					}
				}).render('#o-paypal');
			};
			document.head.appendChild(sc);
		}
	}

	var rv = $('#o-review');
	if (rv) {
		var stars = 5;
		rv.querySelectorAll('[data-star]').forEach(function (b) {
			b.addEventListener('click', function () {
				stars = Number(b.getAttribute('data-star'));
				rv.querySelectorAll('[data-star]').forEach(function (x) { x.classList.toggle('is-on', Number(x.getAttribute('data-star')) <= stars); });
			});
		});
		rv.addEventListener('submit', function (e) {
			e.preventDefault();
			var btn = rv.querySelector('button[type=submit]'); btn.disabled = true;
			post({ action: 'testimonial', id: oid, token: otk, name: $('#o-rname').value, text: $('#o-rtext').value, stars: stars })
				.then(function () { rv.hidden = true; $('#o-reviewed').hidden = false; })
				.catch(function (err) { btn.disabled = false; alert(err.message); });
		});
	}
})();
