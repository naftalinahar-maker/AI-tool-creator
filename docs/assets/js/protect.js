/* Nachman Productions – deter casual copying of the site (right-click, save/view-source shortcuts,
   dragging images, downloading videos). This cannot stop a determined person; it stops the easy ways. */
(function () {
	'use strict';

	var notice = function () {
		var el = document.getElementById('np-protect-toast');
		if (!el) {
			el = document.createElement('div');
			el.id = 'np-protect-toast';
			el.setAttribute('role', 'status');
			el.textContent = ((window.NP_I18N || {})['© התוכן באתר שייך לנחמן הפקות'] || '© התוכן באתר שייך לנחמן הפקות');
			el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;' +
				'background:rgba(11,8,7,.92);color:#ffcf5a;border:1px solid rgba(255,138,31,.6);border-radius:999px;' +
				'padding:10px 20px;font:700 15px/1.2 Heebo,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);' +
				'transition:opacity .3s;opacity:0;pointer-events:none';
			document.body.appendChild(el);
		}
		el.style.opacity = '1';
		clearTimeout(notice.t);
		notice.t = setTimeout(function () { el.style.opacity = '0'; }, 1800);
	};

	// No right-click menu (Save as…, View source, Save image/video).
	document.addEventListener('contextmenu', function (e) {
		// Keep the menu in form fields so people can paste.
		if (e.target.closest('input, textarea, select')) return;
		e.preventDefault();
		notice();
	});

	// Block save / view-source / developer-tools shortcuts.
	document.addEventListener('keydown', function (e) {
		var k = (e.key || '').toLowerCase();
		var mod = e.ctrlKey || e.metaKey;
		var blocked =
			(mod && (k === 's' || k === 'u' || k === 'p')) ||          // save, view source, print
			(mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) || // dev tools
			(mod && e.altKey && (k === 'i' || k === 'j' || k === 'u')) ||   // dev tools / source (Mac)
			k === 'f12';
		if (blocked) {
			e.preventDefault();
			e.stopPropagation();
			notice();
		}
	}, true);

	// Images and videos can't be dragged out of the page.
	document.addEventListener('dragstart', function (e) {
		if (e.target.closest('img, video')) e.preventDefault();
	});

	// Videos: hide the download button and picture-in-picture.
	var lockVideos = function () {
		document.querySelectorAll('video').forEach(function (v) {
			v.setAttribute('controlsList', 'nodownload noplaybackrate');
			v.setAttribute('disablePictureInPicture', '');
		});
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockVideos);
	else lockVideos();
})();
