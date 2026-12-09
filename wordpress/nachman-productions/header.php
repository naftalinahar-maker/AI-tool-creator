<?php
/**
 * Site header.
 *
 * @package nachman
 */
?><!doctype html>
<html dir="rtl" lang="he-IL">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<?php /* Copy guard: a saved copy of the page opened elsewhere shows only a notice. */ ?>
	<style id="np-guard-css">html{visibility:hidden}</style>
	<script id="np-guard">(function(){var h=location.hostname,ok=location.protocol!=='file:'&&(<?php echo wp_json_encode( array_values( array_unique( array( (string) wp_parse_url( home_url(), PHP_URL_HOST ), 'naftalinahar-maker.github.io', 'nachman-productions.netlify.app', 'localhost', '127.0.0.1' ) ) ) ); ?>.indexOf(h)>-1||/--nachman-productions\.netlify\.app$/.test(h));if(ok){document.documentElement.style.visibility='visible';return;}document.addEventListener('DOMContentLoaded',function(){document.title='נחמן הפקות';document.body.innerHTML='<div style="min-height:100vh;display:grid;place-items:center;background:#0b0807;color:#f4ede6;font:18px/1.7 Heebo,Arial,sans-serif;text-align:center;padding:24px"><div><p style="font-size:26px;font-weight:700;margin:0 0 8px">© התוכן הזה שייך לנחמן הפקות</p><p style="margin:0 0 18px;color:#b8aaa0">את האתר אפשר לראות רק בכתובת הרשמית:</p><a href="https://naftalinahar-maker.github.io/AI-tool-creator/" style="color:#ffcf5a;font-weight:700">לאתר של נחמן הפקות ←</a></div></div>';document.body.style.margin='0';document.documentElement.style.visibility='visible';});})();</script>
	<script id="np-splash-init">try{if(sessionStorage.getItem("np-splash"))document.documentElement.classList.add("no-splash");else sessionStorage.setItem("np-splash","1")}catch(e){}</script>
	<script id="np-theme-init">try{if(localStorage.getItem("np-theme")==="light")document.documentElement.setAttribute("data-theme","light");var a=localStorage.getItem("np-accent");if(a==="blue"||a==="green")document.documentElement.setAttribute("data-accent",a)}catch(e){}</script>
	<meta name="google-site-verification" content="Mv0JIOH955F1rKddTi2GFWmon8VK5ZVHKLxl5aINxOk" />
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#0b0807">
	<meta name="description" content="נחמן הפקות – עריכת סרטים מקצועית במחיר הכי זול: כל סוגי הסרטים עד חצי שעה, עריכה משולבת AI ואיכות 4K. סרטון מ-₪20 בלבד.">
	<link rel="canonical" href="<?php echo esc_url( home_url( '/' ) ); ?>">
	<meta property="og:type" content="website">
	<meta property="og:locale" content="he_IL">
	<meta property="og:site_name" content="נחמן הפקות">
	<meta property="og:title" content="נחמן הפקות – עריכת סרטים במחירים הכי זולים!">
	<meta property="og:description" content="נחמן הפקות – עריכת סרטים מקצועית במחיר הכי זול: כל סוגי הסרטים עד חצי שעה, עריכה משולבת AI ואיכות 4K. סרטון מ-₪20 בלבד.">
	<meta property="og:url" content="<?php echo esc_url( home_url( '/' ) ); ?>">
	<meta property="og:image" content="<?php echo np_img( 'og.jpg' ); ?>">
	<meta property="og:image:width" content="1200">
	<meta property="og:image:height" content="630">
	<meta name="twitter:card" content="summary_large_image">
	<meta name="twitter:image" content="<?php echo np_img( 'og.jpg' ); ?>">
	<script type="application/ld+json">{"@context": "https://schema.org", "@type": "WebSite", "name": "נחמן הפקות", "alternateName": ["Nachman Productions", "נחמן הפקות – עריכת סרטים"], "url": "<?php echo esc_url( home_url( '/' ) ); ?>"}</script>
	<script type="application/ld+json">{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "כמה זה עולה?", "acceptedAnswer": {"@type": "Answer", "text": "סרטון בודד עולה ₪20. חבילת 10 סרטונים עולה ₪180, וחבילת 20 סרטונים עולה ₪350 בלבד. החבילות מתאימות במיוחד לעסקים ולמי שמעלה תוכן לרשתות באופן קבוע."}}, {"@type": "Question", "name": "אילו סרטים אפשר לערוך?", "acceptedAnswer": {"@type": "Answer", "text": "כל סוגי הסרטים – רשתות חברתיות, יוטיוב, עסקים, מזכרות ועוד – באורך של עד 30 דקות לסרטון."}}, {"@type": "Question", "name": "הסרט שלי ארוך מחצי שעה, מה עושים?", "acceptedAnswer": {"@type": "Answer", "text": "צרו קשר ונבדוק יחד – אפשר לחלק לכמה סרטים או למצוא פתרון אחר."}}, {"@type": "Question", "name": "איך שולחים את החומרים?", "acceptedAnswer": {"@type": "Answer", "text": "אחרי שממלאים את הטופס נחמן חוזר אליכם במייל, ופשוט משיבים עליו עם החומרים. לקבצים גדולים הכי נוח קישור הורדה – Google Drive, WeTransfer או כל שירות שיתוף קבצים אחר."}}, {"@type": "Question", "name": "באיזו איכות אקבל את הסרט?", "acceptedAnswer": {"@type": "Answer", "text": "עד 4K (אולטרה HD), בהתאם לאיכות החומרים שתשלחו. אפשר לבקש גם קובץ קל יותר לשיתוף ברשתות."}}, {"@type": "Question", "name": "באילו כלים נחמן עובד?", "acceptedAnswer": {"@type": "Answer", "text": "נחמן משלב חמישה כלים ביחד: CapCut, Filmora, Canva, Clipchamp ו-Google Vids, יחד עם כלי בינה מלאכותית שמזרזים את העבודה ומשפרים את התוצאה."}}, {"@type": "Question", "name": "כמה זמן לוקח לקבל את הסרט?", "acceptedAnswer": {"@type": "Answer", "text": "תלוי באורך הסרט ובכמות החומרים. כשתשלחו פרטים תקבלו הערכת זמן מדויקת."}}]}</script>
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php if ( is_front_page() ) : ?><div class="splash" aria-hidden="true"><div class="splash__glow"></div><div class="splash__inner"><img class="splash__logo" src="<?php echo np_img( 'logo.webp' ); ?>" alt="" width="480" height="162"><div class="splash__bar"></div><div class="splash__pct"></div></div></div><?php endif; ?>
<a class="skip-link" href="#main">דלג לתוכן</a>

<header class="site-header" id="top">
	<div class="container site-header__inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="נחמן הפקות – דף הבית">
			<?php if ( has_custom_logo() ) : ?>
				<?php echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), 'medium', false, array( 'class' => 'brand__logo', 'alt' => 'נחמן הפקות' ) ); ?>
			<?php else : ?>
				<img class="brand__logo" src="<?php echo np_img( 'logo.webp' ); ?>" alt="Nachman Productions – נחמן הפקות" width="800" height="270">
			<?php endif; ?>
			<span class="brand__name">נחמן הפקות</span>
		</a>

		<button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">
			<span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span>
			<span class="screen-reader-text">תפריט</span>
		</button>

		<nav class="nav" id="site-nav" aria-label="תפריט ראשי">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'nav__list',
					'fallback_cb'    => 'np_fallback_menu',
					'depth'          => 1,
				)
			);
			?>
			<button class="theme-toggle" type="button" aria-pressed="false" aria-label="מעבר למצב בהיר"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg><span class="theme-toggle__label">מצב בהיר</span></button>
			<a class="btn btn--fire btn--sm nav__cta" href="<?php echo esc_url( home_url( '/#contact' ) ); ?>">הזמינו עריכה</a>
		</nav>
	</div>
</header>
