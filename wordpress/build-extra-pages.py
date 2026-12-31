#!/usr/bin/env python3
"""Add the extra static pages (photo tips, privacy & terms) and the site-wide bits that go with
them (splash screen, web app manifest, footer links, form consent line) to a static build.

The new pages reuse the built home page's <head>, header and footer, so they look the same and
pick up the same paths (relative on GitHub Pages, absolute on Netlify).

Usage: python3 build-extra-pages.py <site-dir>
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MEDIA = ROOT / "pages-media"
SITE_URL = "https://naftalinahar-maker.github.io/AI-tool-creator/"
UPDATED = "דצמבר 2026"

SPLASH_INIT = ('<script id="np-splash-init">try{if(sessionStorage.getItem("np-splash"))'
               'document.documentElement.classList.add("no-splash");else sessionStorage.setItem("np-splash","1")}catch(e){}</script>')

TIPS = [
	("צלמו לאורך או לרוחב – אבל אותו דבר בכל הסרט",
	 "לרילס, טיקטוק ושורטס – צלמו לאורך (טלפון עומד). ליוטיוב ולסרטי משפחה – לרוחב (טלפון שוכב). העיקר לא להחליף באמצע."),
	("אור מהחלון, לא מאחוריכם",
	 "עמדו מול החלון או מול מקור האור, לא עם הגב אליו. ככה הפנים נראות ברור, והסרטון לא יוצא חשוך."),
	("יד יציבה = סרטון מקצועי",
	 "החזיקו את הטלפון בשתי ידיים, קרוב לגוף, וזוזו לאט. אם יש חצובה או משטח להניח עליו – עוד יותר טוב."),
	("קול נקי חשוב כמו תמונה",
	 "צלמו במקום שקט, קרוב למי שמדבר. רוח, מזגן ורעש של כביש קשה מאוד לנקות אחר כך."),
	("נקו את העדשה",
	 "ניגוב קטן עם חולצה לפני שמתחילים – והתמונה יוצאת חדה במקום מטושטשת. נשמע קטן, עושה הבדל גדול."),
	("צלמו קצת יותר ממה שצריך",
	 "התחילו לצלם כמה שניות לפני הרגע החשוב וסיימו כמה שניות אחריו. צלמו גם \"תמונות אווירה\" – המקום, הפרטים, האנשים. יותר חומר = סרט עשיר יותר."),
	("שלחו את הקבצים המקוריים",
	 "וואטסאפ מקטין את האיכות. לקבצים גדולים שלחו קישור Google Drive או WeTransfer – ככה נשמור על איכות עד 4K."),
]

LEGAL_PRIVACY = f"""
<h2 id="privacy">מדיניות פרטיות</h2>
<p class="article__updated">עודכן: {UPDATED}</p>
<p>האתר מופעל על ידי נחמן הפקות. אנחנו מכבדים את הפרטיות שלכם ומשתמשים במידע רק כדי לתת לכם את השירות.</p>

<h3>איזה מידע אנחנו אוספים</h3>
<ul>
	<li><b>טופס יצירת קשר:</b> שם, כתובת מייל, סוג הסרט, החבילה וההודעה שכתבתם.</li>
	<li><b>הגדרות תצוגה:</b> אם בחרתם מצב בהיר או הגדרות נגישות, הבחירה נשמרת בדפדפן שלכם בלבד, ולא נשלחת אלינו.</li>
	<li>אנחנו <b>לא</b> משתמשים בעוגיות פרסום ולא בכלי מעקב.</li>
</ul>

<h3>למה אנחנו משתמשים במידע</h3>
<ul>
	<li>כדי לחזור אליכם, לתאם את עריכת הסרט ולשלוח לכם את הסרט המוכן.</li>
	<li>כדי לשלוח לכם מייל אוטומטי עם הסבר איך לשלוח את החומרים.</li>
	<li>כדי לשלוח לכם מייל עם קישור לתשלום כשהעריכה מסתיימת.</li>
</ul>
<p>אנחנו לא מוכרים את המידע ולא מעבירים אותו לאחרים לצורכי פרסום.</p>

<h3>שירותים חיצוניים שהאתר משתמש בהם</h3>
<ul>
	<li><b>EmailJS</b> – שולח את הפרטים מהטופס אלינו ואת המייל האוטומטי אליכם.</li>
	<li><b>GitHub Pages / Netlify</b> – אחסון האתר.</li>
	<li><b>Google Fonts</b> – הגופנים באתר.</li>
	<li><b>Google Drive</b> – הצגת חלק מהסרטונים לדוגמה.</li>
	<li><b>Google Sheets / Gmail</b> – שמירת ההזמנות מהטופס ושליחת המייל עם הקישור לתשלום.</li>
	<li><b>WhatsApp</b> – כשאתם לוחצים על כפתור הוואצאפ ופונים אלינו שם.</li>
</ul>
<p>לכל אחד מהשירותים האלה יש מדיניות פרטיות משלו.</p>

<h3>החומרים שאתם שולחים לעריכה</h3>
<p>הסרטונים, התמונות והמוזיקה שאתם שולחים משמשים רק לעריכת הסרט שלכם. לא נפרסם אותם ולא נשתמש בהם לשום מטרה אחרת בלי הסכמה מפורשת שלכם.</p>

<h3>הזכויות שלכם</h3>
<p>אתם יכולים לבקש לראות את המידע שלכם, לתקן אותו או למחוק אותו. פנו אלינו דרך <a href="./#contact">טופס יצירת הקשר</a> או בוואצאפ, ונטפל בבקשה.</p>
"""

LEGAL_TERMS = f"""
<h2 id="terms">תנאי שימוש</h2>
<p class="article__updated">עודכן: {UPDATED}</p>

<h3>השירות</h3>
<p>נחמן הפקות מציעה עריכת סרטים לכל מטרה, באורך של עד 30 דקות לסרטון. פרטי ההזמנה – סוג הסרט, החבילה, המחיר וזמן העבודה – מתואמים איתכם לפני שמתחילים.</p>

<h3>מחירים ותשלום</h3>
<p>המחירים מופיעים באתר בשקלים. התשלום מתבצע לפי החבילה שנבחרה, בדרך שמתואמת איתכם. אנחנו רשאים לעדכן מחירים; הזמנה שכבר אושרה תתומחר לפי המחיר שסוכם.</p>

<h3>החומרים שאתם שולחים</h3>
<ul>
	<li>אתם מאשרים שיש לכם זכות להשתמש בחומרים שאתם שולחים (סרטונים, תמונות, מוזיקה).</li>
	<li>אם מופיעים בחומרים אנשים אחרים – באחריותכם לוודא שהם מסכימים.</li>
	<li>לא נערוך חומרים פוגעניים, לא חוקיים או כאלה שמפרים זכויות של אחרים.</li>
</ul>

<h3>הסרט המוכן</h3>
<p>הסרט הערוך שייך לכם, ותוכלו להשתמש בו כרצונכם. נשמח לשמוע אם תרצו שינויים – נתאם אותם איתכם.</p>

<h3>התוכן באתר</h3>
<p>העיצוב, הטקסטים, הלוגו והסרטונים באתר שייכים לנחמן הפקות. אין להעתיק או להשתמש בהם בלי אישור.</p>

<h3>אחריות</h3>
<p>אנחנו עושים כל מאמץ שהשירות יהיה מדויק ואיכותי. האחריות שלנו מוגבלת לסכום ששולם עבור ההזמנה.</p>

<h3>כללי</h3>
<p>על התנאים האלה חל הדין הישראלי. יש שאלה? <a href="./#contact">כתבו לנו</a>.</p>

<p class="article__note">הנוסח הזה הוא נוסח בסיסי וכללי, ואינו ייעוץ משפטי. מומלץ שעורך דין יעבור עליו ויתאים אותו לעסק.</p>
"""


def tips_body():
	items = "\n".join(f'\t\t\t\t<li class="tip"><h2>{t}</h2><p>{d}</p></li>' for t, d in TIPS)
	return f"""	<article class="article">
		<div class="container container--narrow">
			<header class="article__head">
				<p class="eyebrow">טיפים לצילום</p>
				<h1 class="section__title">7 טיפים לצלם בטלפון סרטון <span class="text-fire">שייערך מעולה</span></h1>
				<p class="section__lead">כמה הרגלים קטנים בזמן הצילום – והסרט הערוך ייצא הרבה יותר יפה. בלי ציוד מיוחד, רק עם הטלפון שלכם.</p>
			</header>
			<ol class="tips">
{items}
			</ol>
			<div class="article__cta">
				<h2>צילמתם? עכשיו תורנו 🎬</h2>
				<p>שלחו לנו את החומרים, ונהפוך אותם לסרט ערוך ומוכן – החל מ-₪20 לסרטון.</p>
				<a class="btn btn--fire" href="./#contact">הזמינו עריכה</a>
			</div>
		</div>
	</article>
"""


def legal_body():
	return f"""	<article class="article">
		<div class="container container--narrow">
			<header class="article__head">
				<p class="eyebrow">מסמכים</p>
				<h1 class="section__title">מדיניות פרטיות ותנאי שימוש</h1>
				<ul class="article__toc"><li><a href="#privacy">מדיניות פרטיות</a></li><li><a href="#terms">תנאי שימוש</a></li></ul>
			</header>
{LEGAL_PRIVACY}
{LEGAL_TERMS}
		</div>
	</article>
"""


def thanks_body():
	return """	<article class="article thanks">
		<div class="container container--narrow">
			<span class="thanks__dragon" aria-hidden="true">🐲</span>
			<p class="eyebrow">הפנייה התקבלה</p>
			<h1 class="section__title"><span data-thanks-name>תודה!</span> <span class="text-fire">נחמן יחזור אליך בקרוב</span> 🎉</h1>
			<p class="section__lead">קיבלנו את הפרטים שלך. ככה זה ממשיך מכאן:</p>
			<ol class="thanks__steps">
				<li><span aria-hidden="true">📧</span><div><strong>בודקים את המייל</strong>שלחנו לך עכשיו מייל עם הסבר איך לשלוח את החומרים. לא מוצאים? תבדקו גם בספאם.</div></li>
				<li><span aria-hidden="true">📤</span><div><strong>שולחים את החומרים</strong>עונים על המייל עם הסרטונים והתמונות. לקבצים גדולים – קישור Google Drive או WeTransfer.</div></li>
				<li><span aria-hidden="true">🎬</span><div><strong>נחמן עורך</strong>הסרט נערך עם מוזיקה, כתוביות ומעברים – בדיוק כמו שביקשת.</div></li>
				<li><span aria-hidden="true">🎁</span><div><strong>מקבלים סרט מוכן</strong>הסרט הערוך מגיע אליך, מוכן לשיתוף ולשמירה.</div></li>
			</ol>
			<div class="thanks__btns">
				<a class="btn btn--fire" href="./">חזרה לאתר</a>
				<a class="btn btn--ghost" href="tips.html">📸 טיפים לצילום</a>
				<a class="btn btn--ghost" href="https://wa.me/972584488148" target="_blank" rel="noopener">💬 וואטסאפ לנחמן</a>
			</div>
		</div>
	</article>
	<script>(function(){var n=new URLSearchParams(location.search).get('n');if(n){n=n.slice(0,30);var e=document.querySelector('[data-thanks-name]');if(e)e.textContent='תודה, '+n+'!';}})();</script>
"""


def page_from_home(home, title, desc, path, body, ld=None):
	head = re.search(r"<head>.*?</head>", home, re.S).group(0)
	# Keep everything but the home page's title/description/SEO blocks, then add this page's.
	head = re.sub(r"\s*<title>.*?</title>", "", head)
	head = re.sub(r'\s*<meta name="description"[^>]*>', "", head)
	head = re.sub(r'\s*<link rel="canonical"[^>]*>', "", head)
	head = re.sub(r'\s*<meta (property="og:|name="twitter:)[^>]*>', "", head)
	head = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
	head = re.sub(r'\s*<link rel="preload"[^>]*>', "", head)
	url = SITE_URL + path
	extra = (f'\n\t<title>{title}</title>\n\t<meta name="description" content="{desc}">\n\t<link rel="canonical" href="{url}">'
	         f'\n\t<meta property="og:type" content="article">\n\t<meta property="og:title" content="{title}">'
	         f'\n\t<meta property="og:description" content="{desc}">\n\t<meta property="og:url" content="{url}">'
	         f'\n\t<meta property="og:image" content="{SITE_URL}assets/img/og.jpg">\n\t<meta name="twitter:card" content="summary_large_image">')
	if ld:
		extra += "\n\t" + ld
	head = head.replace("</head>", extra + "\n</head>")

	header = re.search(r'<header class="site-header".*?</header>', home, re.S).group(0)
	header = header.replace('href="#', 'href="./#')
	footer = re.search(r'<footer class="site-footer".*?</footer>', home, re.S).group(0).replace('href="#top"', 'href="#top-of-page"').replace('href="#', 'href="./#').replace('href="./#top-of-page"', 'href="#top"')
	wa = re.search(r'<a class="wa-float".*?</a>', home, re.S)
	scripts = "\n".join(s for s in re.findall(r"<script src=[^>]*></script>", home)
	                    if any(k in s for k in ("main.js", "protect.js", "ui.js", "more.js", "site-config.js", "fx.js")))
	html_tag = re.search(r"<html[^>]*>", home).group(0)
	return (f"<!doctype html>\n{html_tag}\n{head}\n<body class=\"page\">\n<a class=\"skip-link\" href=\"#main\">דלג לתוכן</a>\n"
	        f"{header}\n<main id=\"main\">\n{body}</main>\n{footer}\n{wa.group(0) if wa else ''}\n{scripts}\n</body>\n</html>\n")


def main(site):
	site = Path(site)
	index = site / "index.html"
	home = index.read_text(encoding="utf-8")
	pre = "/" if '"/assets/' in home else ""

	# --- Home page additions
	if "np-splash-init" not in home:
		home = home.replace('<script id="np-theme-init">', SPLASH_INIT + '\n\t<script id="np-theme-init">', 1)
	if 'rel="manifest"' not in home:
		home = home.replace('\t<link rel="apple-touch-icon"', f'\t<link rel="manifest" href="{pre}manifest.webmanifest">\n\t<link rel="apple-touch-icon"', 1)
	if 'class="splash"' not in home:
		logo = re.search(r'src="([^"]*logo\.webp[^"]*)"', home).group(1)
		splash = f'<div class="splash" aria-hidden="true"><div class="splash__glow"></div><div class="splash__inner"><img class="splash__logo" src="{logo}" alt="" width="480" height="162"><div class="splash__bar"></div><div class="splash__pct"></div></div></div>\n'
		home = re.sub(r"(<body[^>]*>\n)", lambda m: m.group(1) + splash, home, count=1)
	if "site-footer__links" not in home:
		home = home.replace('<a href="#top">חזרה למעלה ↑</a>',
		                    '<span class="site-footer__links"><a href="tips.html">טיפים לצילום</a><a href="legal.html">מדיניות פרטיות ותנאי שימוש</a></span>\n\t\t<a href="#top">חזרה למעלה ↑</a>', 1)
	if "form__consent" not in home:
		home = home.replace("\t\t\t</form>", '\t\t\t\t<p class="form__consent">בשליחת הטופס אתם מסכימים ל<a href="legal.html#privacy">מדיניות הפרטיות</a>.</p>\n\t\t\t</form>', 1)
	if "process__tip" not in home:
		home = re.sub(r'(id="process".*?</ol>)', lambda m: m.group(1) + '\n\t\t\t<p class="process__tip">📸 רוצים שהסרט ייצא מושלם? <a href="tips.html">7 טיפים לצלם בטלפון ←</a></p>', home, count=1, flags=re.S)
	index.write_text(home, encoding="utf-8")

	# --- New pages
	import json
	howto = {"@context": "https://schema.org", "@type": "HowTo", "name": "7 טיפים לצלם בטלפון סרטון שייערך מעולה",
	         "step": [{"@type": "HowToStep", "name": t, "text": d} for t, d in TIPS]}
	ld = '<script type="application/ld+json">' + json.dumps(howto, ensure_ascii=False) + "</script>"
	(site / "tips.html").write_text(page_from_home(home, "7 טיפים לצילום בטלפון – נחמן הפקות",
		"איך לצלם בטלפון סרטון שייערך מעולה: אור, יציבות, קול, כיוון הצילום ושליחת הקבצים. טיפים פשוטים מנחמן הפקות.", "tips.html", tips_body(), ld), encoding="utf-8")
	(site / "legal.html").write_text(page_from_home(home, "מדיניות פרטיות ותנאי שימוש – נחמן הפקות",
		"מדיניות הפרטיות ותנאי השימוש של נחמן הפקות: איזה מידע נאסף בטופס, איך משתמשים בו, והתנאים לשירות העריכה.", "legal.html", legal_body()), encoding="utf-8")

	thanks = page_from_home(home, "תודה! – נחמן הפקות", "הפנייה לנחמן הפקות התקבלה.", "thanks.html", thanks_body())
	thanks = thanks.replace("</head>", '\t<meta name="robots" content="noindex">\n</head>', 1)
	(site / "thanks.html").write_text(thanks, encoding="utf-8")  # shown after the contact form; not in the sitemap

	# --- App files
	shutil.copy(MEDIA / "manifest.webmanifest", site / "manifest.webmanifest")
	shutil.copy(MEDIA / "sw.js", site / "sw.js")
	shutil.copy(MEDIA / "gift-maker.html", site / "gift-maker.html")  # private tool, not linked or in the sitemap
	shutil.copy(MEDIA / "editor.html", site / "editor.html")  # private visual editor (publishes through the GitHub API)
	img = ROOT / "wordpress" / "nachman-productions" / "assets" / "img"
	for f in ("icon-192.png", "icon-512.png", "icon-maskable-512.png"):
		shutil.copy(img / f, site / "assets" / "img" / f)

	# --- Sitemap
	urls = ["", "tips.html", "legal.html"]
	(site / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		"".join(f"  <url><loc>{SITE_URL}{u}</loc><lastmod>2026-12-04</lastmod></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
	print("built extra pages in", site)


if __name__ == "__main__":
	main(sys.argv[1])
