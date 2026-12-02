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
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#0b0807">
	<meta name="description" content="נחמן הפקות – עריכת סרטים מקצועית לכל סוגי הסרטים עד חצי שעה, במחירים הכי זולים שיש.">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main">דלג לתוכן</a>

<header class="site-header" id="top">
	<div class="container site-header__inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="נחמן הפקות – דף הבית">
			<?php if ( has_custom_logo() ) : ?>
				<?php echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), 'medium', false, array( 'class' => 'brand__logo', 'alt' => 'נחמן הפקות' ) ); ?>
			<?php else : ?>
				<img class="brand__logo" src="<?php echo np_img( 'logo.jpg' ); ?>" alt="Nachman Productions – נחמן הפקות" width="800" height="270">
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
			<a class="btn btn--fire btn--sm nav__cta" href="<?php echo esc_url( home_url( '/#contact' ) ); ?>">הזמינו עריכה</a>
		</nav>
	</div>
</header>
