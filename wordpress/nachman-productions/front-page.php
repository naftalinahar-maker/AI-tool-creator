<?php
/**
 * Home page – one-page site for Nachman Productions.
 *
 * @package nachman
 */

get_header();

$np_pkgs  = np_packages();
$np_price = $np_pkgs['single'][2];
$np_max   = max( 1, (int) np_opt( 'np_max_minutes' ) );
$np_auto  = (bool) np_opt( 'np_autoreply_on' );
$np_sent  = isset( $_GET['np_sent'] ) ? sanitize_key( wp_unslash( $_GET['np_sent'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended

$np_services = array(
	array( '📱', 'רילס, טיקטוק ושורטס', 'סרטונים קצרים וקצביים לרשתות, עם כתוביות, מוזיקה ומעברים שעוצרים את הגלילה.' ),
	array( '▶️', 'סרטוני יוטיוב', 'עריכה מלאה לסרטוני ערוץ: חיתוכים, גרפיקה, כתוביות, מוזיקה ותיקון צבע.' ),
	array( '💼', 'סרטוני תדמית לעסקים', 'סרטון שמציג את העסק שלכם בצורה מקצועית – לאתר, לרשתות ולפרסום.' ),
	array( '🖼️', 'מצגות תמונות ומזכרות', 'תמונות וקטעי וידאו שהופכים לסרט מזכרת עם מוזיקה – למתנה או לאזכרה.' ),
	array( '✈️', 'טיולים וחופשות', 'כל הקטעים מהטלפון מהחופשה הופכים לסרט אחד שכיף לראות שוב ושוב.' ),
	array( '🎓', 'הדרכות והרצאות', 'עריכת שיעורים, הרצאות וסרטוני הסבר – ברור, נקי וקל לצפייה.' ),
	array( '🎬', 'כל סרט אחר', 'יש לכם רעיון אחר? אם הסרט עד חצי שעה – אנחנו עורכים אותו.' ),
);

$np_steps = array(
	array( 'בוחרים חבילה', 'סרטון בודד או חבילה, ממלאים טופס קצר עם שם ומייל ומספרים על הסרטונים.' ),
	array( 'שולחים חומרים', 'נחמן חוזר אליכם במייל, ואתם משיבים עם הסרטונים, התמונות והמוזיקה (לקבצים גדולים: Google Drive או WeTransfer).' ),
	array( 'עורכים בשבילכם', 'נחמן עורך את הסרט: חיתוכים, מעברים, מוזיקה, כתוביות וצבע.' ),
	array( 'משלמים', 'משלמים לנחמן לפי החבילה שבחרתם – בדיוק המחיר שבמחירון, בלי תוספות.' ),
	array( 'מקבלים סרט מוכן', 'מקבלים קובץ מוכן לצפייה ולשיתוף, באיכות עד 4K.' ),
);

$np_faq = array(
	array( 'כמה זה עולה?', sprintf( 'סרטון בודד עולה %1$s. חבילת 10 סרטונים עולה %2$s, וחבילת 20 סרטונים עולה %3$s בלבד. החבילות מתאימות במיוחד לעסקים ולמי שמעלה תוכן לרשתות באופן קבוע.', np_money( $np_price ), np_money( $np_pkgs['pack10'][2] ), np_money( $np_pkgs['pack20'][2] ) ) ),
	array( 'אילו סרטים אפשר לערוך?', sprintf( 'כל סוגי הסרטים – רשתות חברתיות, יוטיוב, עסקים, מזכרות ועוד – באורך של עד %d דקות לסרטון.', $np_max ) ),
	array( 'הסרט שלי ארוך מחצי שעה, מה עושים?', 'צרו קשר ונבדוק יחד – אפשר לחלק לכמה סרטים או למצוא פתרון אחר.' ),
	array( 'איך שולחים את החומרים?', 'אחרי שממלאים את הטופס נחמן חוזר אליכם במייל, ופשוט משיבים עליו עם החומרים. לקבצים גדולים הכי נוח קישור הורדה – Google Drive, WeTransfer או כל שירות שיתוף קבצים אחר.' ),
	array( 'באיזו איכות אקבל את הסרט?', 'עד 4K (אולטרה HD), בהתאם לאיכות החומרים שתשלחו. אפשר לבקש גם קובץ קל יותר לשיתוף ברשתות.' ),
	array( 'באילו כלים נחמן עובד?', 'נחמן משלב חמישה כלים ביחד: CapCut, Filmora, Canva, Clipchamp ו-Google Vids, יחד עם כלי בינה מלאכותית שמזרזים את העבודה ומשפרים את התוצאה.' ),
	array( 'כמה זמן לוקח לקבל את הסרט?', 'תלוי באורך הסרט ובכמות החומרים. כשתשלחו פרטים תקבלו הערכת זמן מדויקת.' ),
);

?>

<main id="main">

	<!-- HERO -->
	<section class="hero" style="--hero-img:url('<?php echo np_img( 'hero.webp' ); ?>')">
		<video class="hero__video" data-src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/hero.mp4' ); ?>" poster="<?php echo esc_url( get_template_directory_uri() . '/assets/video/hero-poster.webp' ); ?>" autoplay muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" disablePictureInPicture controlsList="nodownload"></video>
		<div class="hero__embers" aria-hidden="true"></div>
		<div class="container hero__inner">
			<p class="avail avail--free" role="status"><span class="avail__dot" aria-hidden="true"></span><span class="avail__txt">פנוי לעבודה – אפשר להזמין עכשיו</span></p>
			<p class="eyebrow">נחמן הפקות · Nachman Productions</p>
			<h1 class="hero__title"><?php echo esc_html( np_opt( 'np_tagline' ) ); ?></h1>
			<p class="hero__text"><?php echo esc_html( np_opt( 'np_hero_text' ) ); ?></p>

			<div class="hero__price">
				<span class="hero__price-num"><?php echo np_money_html( $np_price ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
				<span class="hero__price-label">לסרטון<br><small>ובחבילה – עוד יותר זול.</small></span>
			</div>

			<div class="hero__actions">
				<a class="btn btn--fire" href="#contact">הזמינו עריכה עכשיו</a>
				<a class="btn btn--ghost" href="#pricing">חשבו מחיר</a>
			</div>
		</div>
		<a class="hero__scroll" href="#services" aria-label="גללו למטה"><span></span></a>
	</section>

	<!-- STRIP -->
	<div class="strip">
		<div class="container strip__inner">
			<div><strong>כל</strong><span>סוגי הסרטים</span></div>
			<div><strong data-count="<?php echo (int) $np_max; ?>" data-prefix="עד ">עד <?php echo (int) $np_max; ?></strong><span>דקות לסרט</span></div>
			<div><strong>AI</strong><span>עריכה משולבת בינה מלאכותית</span></div>
			<div><strong><?php echo np_money_html( $np_price ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></strong><span>לסרטון</span></div>
			<div><strong data-count="4" data-suffix="K">4K</strong><span>איכות אולטרה HD</span></div>
		</div>
	</div>

	<!-- TOOLS MARQUEE -->
	<div class="marquee" role="region" aria-label="הכלים שנחמן עובד איתם"><div class="marquee__track"><div class="marquee__group"><span class="marquee__label">עובדים עם:</span><span class="marquee__item">CapCut</span><span class="marquee__item">Filmora</span><span class="marquee__item">Canva</span><span class="marquee__item">Clipchamp</span><span class="marquee__item">Google Vids</span><span class="marquee__item">AI</span><span class="marquee__item">4K</span><span class="marquee__item">CapCut</span><span class="marquee__item">Filmora</span><span class="marquee__item">Canva</span><span class="marquee__item">Clipchamp</span><span class="marquee__item">Google Vids</span><span class="marquee__item">AI</span><span class="marquee__item">4K</span></div><div class="marquee__group" aria-hidden="true"><span class="marquee__label">עובדים עם:</span><span class="marquee__item">CapCut</span><span class="marquee__item">Filmora</span><span class="marquee__item">Canva</span><span class="marquee__item">Clipchamp</span><span class="marquee__item">Google Vids</span><span class="marquee__item">AI</span><span class="marquee__item">4K</span><span class="marquee__item">CapCut</span><span class="marquee__item">Filmora</span><span class="marquee__item">Canva</span><span class="marquee__item">Clipchamp</span><span class="marquee__item">Google Vids</span><span class="marquee__item">AI</span><span class="marquee__item">4K</span></div></div></div>

	<!-- SERVICES -->
	<section class="section" id="services">
		<div class="container">
			<header class="section__head">
				<p class="eyebrow">מה אנחנו עורכים</p>
				<h2 class="section__title">כל סוג של סרט. <span class="text-fire">עד חצי שעה.</span></h2>
				<p class="section__lead">לא משנה אם צילמתם בטלפון או במצלמה מקצועית – שולחים חומרים ומקבלים סרט ערוך, מוכן לצפייה ולשיתוף.</p>
			</header>
			<div class="grid grid--4">
				<?php foreach ( $np_services as $s ) : ?>
					<article class="card reveal">
						<div class="card__icon" aria-hidden="true"><?php echo esc_html( $s[0] ); ?></div>
						<h3 class="card__title"><?php echo esc_html( $s[1] ); ?></h3>
						<p class="card__text"><?php echo esc_html( $s[2] ); ?></p>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- ABOUT -->
	<section class="section section--dark" id="about">
		<div class="container about">
			<div class="about__media reveal">
				<?php $np_photo = np_opt( 'np_about_photo' ) ? np_opt( 'np_about_photo' ) : get_template_directory_uri() . '/assets/img/nachman.webp?v=5'; ?>
				<img class="about__photo" src="<?php echo esc_url( $np_photo ); ?>" alt="נחמן פומברג" width="588" height="1043" loading="lazy">
				<span class="about__tag">Nachman Productions</span>
			</div>
			<div class="about__body">
				<p class="eyebrow">מי אני</p>
				<h2 class="section__title"><?php echo esc_html( np_opt( 'np_about_title' ) ); ?></h2>
				<div class="about__text"><?php echo wp_kses_post( wpautop( np_opt( 'np_about' ) ) ); ?></div>
				<ul class="about__facts">
					<li><strong data-count="300" data-prefix="+">+300</strong><span>סרטונים ערוכים</span></li>
					<li><strong data-count="3">3</strong><span>שנות ניסיון</span></li>
					<li><strong data-count="5">5</strong><span>כלי עריכה</span></li>
					<li><strong data-count="4" data-suffix="K">4K</strong><span>איכות + AI</span></li>
				</ul>
				<a class="btn btn--fire" href="#contact">בואו נעבוד יחד</a>
			</div>
		</div>
	</section>

	<?php $np_vids = np_videos(); ?>
	<?php if ( $np_vids ) : ?>
	<!-- VIDEOS -->
	<section class="section" id="videos">
		<div class="container">
			<header class="section__head">
				<p class="eyebrow">סרטונים לדוגמה</p>
				<h2 class="section__title">ככה זה נראה <span class="text-fire">אחרי עריכה</span></h2>
			</header>
			<div class="videos<?php echo 1 === count( $np_vids ) ? ' videos--single' : ''; ?>">
				<?php foreach ( $np_vids as $v ) : ?>
					<figure class="video reveal">
						<div class="video__frame">
							<iframe src="<?php echo esc_url( $v[0] ); ?>" title="<?php echo esc_attr( $v[1] ? $v[1] : 'סרטון לדוגמה' ); ?>" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
						</div>
						<?php if ( $v[1] ) : ?><figcaption class="video__title"><?php echo esc_html( $v[1] ); ?></figcaption><?php endif; ?>
					</figure>
				<?php endforeach; ?>
			</div>
		</div>
	</section>
	<?php endif; ?>

	<!-- TOOLS -->
	<section class="section ba-sec" id="before-after">
		<div class="container container--narrow">
			<header class="section__head" style="margin-inline:auto;text-align:center">
				<p class="eyebrow">לפני ואחרי</p>
				<h2 class="section__title">ככה נראית <span class="text-fire">עריכה של נחמן</span></h2>
				<p class="section__lead">אותו רגע בדיוק – לפני העריכה ואחריה. גררו את הפס כדי להשוות.</p>
			</header>
			<div class="ba" data-ba style="--pos:50%">
				<video class="ba__after" data-src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-after.mp4" poster="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-after.webp" muted loop playsinline preload="none" aria-hidden="true"></video>
				<video class="ba__before" data-src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-before.mp4" poster="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-before.webp" muted loop playsinline preload="none" aria-hidden="true"></video>
				<span class="ba__tag ba__tag--after">אחרי ✨</span>
				<span class="ba__tag ba__tag--before">לפני</span>
				<div class="ba__line" aria-hidden="true"><span class="ba__knob">⟷</span></div>
				<input class="ba__range" type="range" min="0" max="100" value="50" dir="ltr" aria-label="השוואה: גררו כדי לראות לפני ואחרי">
			</div>
			<div class="ba__ctl" dir="rtl">
				<button type="button" class="ba__btn" data-ba-play aria-label="הפעלה / עצירה">⏸</button>
				<button type="button" class="ba__btn" data-ba-sound aria-label="הפעלת קול">🔇</button>
				<input class="ba__seek" type="range" min="0" max="1000" value="0" dir="ltr" aria-label="מיקום בסרטון">
				<span class="ba__time">0:00</span>
			</div>
			<p class="ba__note">הסרטון המלא: יוגה בפארק (מצולם בטלפון). נחמן שיפר את הקול, הוסיף מסגרת מעוצבת וכתוביות לכל משפט. תדליקו קול 🔊 וגררו את הפס – שומעים את הצד שרואים יותר</p>
			<div class="wa-group" data-wa-group>
				<a class="wa-group__btn" href="https://chat.whatsapp.com/Kr2PaOM62dzLyDbv1ljP3r" target="_blank" rel="noopener nofollow">🎬 עוד כ-50 סרטוני לפני ואחרי – בקבוצת וואטסאפ ←</a>
				<p class="wa-group__note">⚠️ שימו לב: זו קבוצת וואטסאפ חיצונית, שאינה קשורה לאתר. היא לא הקבוצה של האתר, האתר לא נותן לה חסות ולא מפרסם בה, ואין לאתר אחריות על מה שמתפרסם בה. הקישור מוצג לנוחותכם בלבד.</p>
			</div>
		</div>
	</section>

	<section class="section section--dark" id="tools">
		<div class="container tools">
			<div class="tools__info">
				<p class="eyebrow">איך זה זול ומקצועי בו זמנית?</p>
				<h2 class="section__title">עריכה משולבת <span class="text-fire">AI</span>, באיכות <span class="text-fire">4K</span></h2>
				<p class="section__lead">נחמן משלב כמה כלי עריכה מובילים ביחד ומשתמש בבינה מלאכותית כדי לעבוד מהר ומדויק. ככה המחיר נשאר נמוך והתוצאה נראית מקצועית.</p>
				<ul class="checks">
					<li>ייצוא באיכות 4K</li>
					<li>כתוביות אוטומטיות בעזרת AI</li>
					<li>שיפור סאונד ותמונה חכם</li>
					<li>אפקטים, טקסטים וגרפיקה</li>
				</ul>
			</div>
			<div class="tools__grid" role="list" aria-label="כלי העריכה שנחמן עובד איתם">
				<?php foreach ( array( array( 'CapCut', 'עריכה, אפקטים ומעברים' ), array( 'Canva', 'עיצוב, גרפיקה וטקסטים' ), array( 'Clipchamp', 'עריכה וכתוביות' ), array( 'Google Vids', 'סרטונים בעזרת AI' ), array( 'Filmora', 'עריכה מתקדמת ואפקטים' ) ) as $t ) : ?>
					<div class="tool reveal" role="listitem">
						<span class="tool__name"><?php echo esc_html( $t[0] ); ?></span>
						<span class="tool__desc"><?php echo esc_html( $t[1] ); ?></span>
					</div>
				<?php endforeach; ?>
				<div class="tool tool--badge reveal" role="listitem"><span class="tool__name">4K</span><span class="tool__desc">Ultra HD</span></div>
				<div class="tool tool--badge reveal" role="listitem"><span class="tool__name">AI</span><span class="tool__desc">בינה מלאכותית</span></div>
			</div>
		</div>
	</section>

	<!-- PRICING -->
	<section class="section" id="pricing">
		<div class="container">
			<header class="section__head">
				<p class="eyebrow">מחירון</p>
				<h2 class="section__title">מחירים שקופים. <span class="text-fire">בלי אותיות קטנות.</span></h2>
				<p class="section__lead">כל סרטון עד <?php echo (int) $np_max; ?> דקות. ככה שיותר סרטונים, ככה כל סרטון יוצא זול יותר.</p>
			</header>

			<div class="plans">
				<?php foreach ( $np_pkgs as $key => $pkg ) : ?>
					<?php
					$per     = $pkg[1] > 0 ? $pkg[2] / $pkg[1] : 0;
					$save    = $pkg[1] * $np_price - $pkg[2];
					$is_best = 'pack20' === $key;
					?>
					<article class="plan reveal<?php echo $is_best ? ' plan--best' : ''; ?>">
						<?php if ( $is_best ) : ?><span class="plan__badge">הכי משתלם</span><?php endif; ?>
						<h3 class="plan__name"><?php echo esc_html( $pkg[0] ); ?></h3>
						<div class="plan__price"><?php echo np_money_html( $pkg[2] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
						<p class="plan__per">
							<?php if ( $pkg[1] > 1 ) : ?>
								<?php echo esc_html( np_money( round( $per, 2 ) ) ); ?> לסרטון
							<?php else : ?>
								לסרטון אחד
							<?php endif; ?>
						</p>
						<p class="plan__save"><?php echo $save > 0 ? esc_html( 'חוסכים ' . np_money( $save ) ) : '&nbsp;'; ?></p>
						<ul class="plan__list">
							<li><?php echo 1 === $pkg[1] ? 'סרטון אחד' : esc_html( $pkg[1] . ' סרטונים' ); ?>, כל אחד עד <?php echo (int) $np_max; ?> דקות</li>
							<li>עריכה מלאה בשילוב AI</li>
							<li>איכות עד 4K</li>
							<li>מוזיקה, כתוביות ומעברים</li>
						</ul>
						<a class="btn btn--block <?php echo $is_best ? 'btn--fire' : 'btn--ghost'; ?>" href="#contact" data-package="<?php echo esc_attr( $key ); ?>">אני רוצה את זה</a>
					</article>
				<?php endforeach; ?>
			</div>
			<p class="plans__note">🔥 המחירים הכי זולים בשוק 🔥</p>
			<p class="plans__limit">📌 בדרך כלל אפשר להזמין עד 200 סרטונים בחודש.</p>
			<div class="smartcalc reveal" data-packs="<?php echo esc_attr( wp_json_encode( array_values( array_map( function ( $p ) { return array( (int) $p[1], (float) $p[2], $p[0] ); }, np_packages() ) ) ) ); ?>">
				<div>
					<h3 class="smartcalc__title">🧮 מחשבון חכם</h3>
					<p class="smartcalc__q">כמה סרטונים אתם צריכים? נמצא לכם את השילוב הכי משתלם.</p>
					<div class="smartcalc__controls">
						<input class="smartcalc__input" type="number" min="1" max="60" value="5" inputmode="numeric" aria-label="מספר סרטונים">
						<input class="smartcalc__range" type="range" min="1" max="40" value="5" aria-label="מספר סרטונים">
					</div>
				</div>
				<div>
					<div class="smartcalc__result" aria-live="polite"></div>
					<a class="btn btn--fire btn--block smartcalc__cta" href="#contact">אני רוצה את זה</a>
				</div>
			</div>
		</div>
	</section>

	<!-- PROCESS -->
	<section class="section quiz" id="quiz">
		<div class="container container--narrow">
			<header class="section__head" style="margin-inline:auto;text-align:center">
				<p class="eyebrow">לא בטוחים מה לבחור?</p>
				<h2 class="section__title">איזה סרטון <span class="text-fire">מתאים לכם?</span></h2>
				<p class="section__lead">3 שאלות קצרות, ותדעו בדיוק איזו חבילה הכי משתלמת לכם.</p>
			</header>
			<div class="quiz__box" data-quiz>
				<div class="quiz__dots" aria-hidden="true"><span class="quiz__dot"></span><span class="quiz__dot"></span><span class="quiz__dot"></span><span class="quiz__dot"></span></div>
				<div class="quiz__q">
					<p class="quiz__step">שאלה 1 מתוך 3</p>
					<h3 class="quiz__title">בשביל מה הסרטון?</h3>
					<div class="quiz__opts">
						<button class="quiz__opt" type="button" data-v="event">🖼️ מזכרת משפחתית</button>
						<button class="quiz__opt" type="button" data-v="social">📱 רשתות חברתיות או יוטיוב</button>
						<button class="quiz__opt" type="button" data-v="biz">💼 לעסק</button>
					</div>
				</div>
				<div class="quiz__q" hidden>
					<p class="quiz__step">שאלה 2 מתוך 3</p>
					<h3 class="quiz__title">כמה סרטונים תצטרכו בחודשים הקרובים?</h3>
					<div class="quiz__opts">
						<button class="quiz__opt" type="button" data-v="1">1️⃣ סרטון אחד</button>
						<button class="quiz__opt" type="button" data-v="10">🔟 בערך 2 עד 10</button>
						<button class="quiz__opt" type="button" data-v="20">🚀 יותר מ-10</button>
					</div>
				</div>
				<div class="quiz__q" hidden>
					<p class="quiz__step">שאלה 3 מתוך 3</p>
					<h3 class="quiz__title">כמה ארוך כל סרטון?</h3>
					<div class="quiz__opts">
						<button class="quiz__opt" type="button" data-v="short">⚡ עד 5 דקות</button>
						<button class="quiz__opt" type="button" data-v="mid">🎞️ 5 עד 15 דקות</button>
						<button class="quiz__opt" type="button" data-v="long">🎬 15 עד 30 דקות</button>
						<button class="quiz__opt" type="button" data-v="xl">⏳ יותר מחצי שעה</button>
					</div>
				</div>
				<div class="quiz__result" hidden aria-live="polite">
					<p class="quiz__step">ההמלצה שלנו בשבילכם</p>
					<h3 class="quiz__name"></h3>
					<p class="quiz__price"></p>
					<p class="quiz__why"></p>
					<div class="quiz__actions">
						<a class="btn btn--fire quiz__cta" href="#contact" data-package="">אני רוצה את זה</a>
						<button class="btn btn--ghost quiz__again" type="button">להתחיל מחדש</button>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="section section--dark gift" id="gift">
		<div class="container">
			<header class="section__head" style="margin-inline:auto;text-align:center">
				<p class="eyebrow">מתנה מקורית</p>
				<h2 class="section__title">🎁 כרטיס <span class="text-fire">מתנה</span></h2>
				<p class="section__lead">יום הולדת, בר מצווה או סתם כי בא לכם לפנק? תנו עריכה של סרטון במתנה, עם כרטיס יפה להדפסה או לשליחה.</p>
			</header>
			<div class="gift__grid">
				<form class="gift__form" data-gift novalidate>
					<label class="field"><span>מה נותנים?</span>
						<select name="gift_package" data-gift-pkg></select>
					</label>
					<label class="field"><span>למי המתנה?</span><input name="gift_to" maxlength="40" placeholder="למשל: סבתא רחל" required></label>
					<label class="field"><span>ממי?</span><input name="gift_from" maxlength="40" placeholder="השם שלכם" required></label>
					<label class="field"><span>הקדשה (לא חובה)</span><textarea name="gift_msg" rows="3" maxlength="140" placeholder="מזל טוב! שיהיו לך הרבה רגעים יפים לשמור"></textarea></label>
					<label class="field"><span>המייל שלכם (לשם נשלח הכרטיס)</span><input name="gift_email" type="email" dir="ltr" required></label>
					<button class="btn btn--fire btn--block" type="submit">🎁 להזמין כרטיס מתנה</button>
					<p class="gift__note">אחרי ההזמנה נחמן יחזור אליכם עם פרטי תשלום. מיד אחרי התשלום תקבלו את הכרטיס עם קוד אישי.</p>
					<p class="form__msg form__msg--ok gift__ok" role="status" hidden>תודה! ההזמנה נשלחה, ונחמן יחזור אליכם בהקדם 🎉</p>
					<p class="form__msg form__msg--err gift__err" role="alert" hidden>משהו השתבש בשליחה. נסו שוב, או שלחו לנו הודעה בוואטסאפ.</p>
				</form>
				<div class="gift__preview" aria-label="תצוגה מקדימה של הכרטיס">
					<div class="gcard">
						<div class="gcard__top"><span class="gcard__badge">🎁 כרטיס מתנה</span><span class="gcard__brand">נחמן הפקות</span></div>
						<p class="gcard__to">ל<b data-g="to">מי שמקבל/ת</b></p>
						<p class="gcard__what" data-g="pkg"></p>
						<p class="gcard__msg" data-g="msg">כאן תופיע ההקדשה שלכם</p>
						<p class="gcard__from">באהבה, <b data-g="from">…</b></p>
						<div class="gcard__code"><span>קוד אישי</span><b>יישלח אחרי התשלום</b></div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="section section--dark" id="process">
		<div class="container">
			<header class="section__head">
				<p class="eyebrow">איך זה עובד</p>
				<h2 class="section__title"><?php echo count( $np_steps ); ?> צעדים לסרט מוכן</h2>
			</header>
			<ol class="steps">
				<?php foreach ( $np_steps as $i => $step ) : ?>
					<li class="step reveal">
						<span class="step__num"><?php echo (int) ( $i + 1 ); ?></span>
						<h3 class="step__title"><?php echo esc_html( $step[0] ); ?></h3>
						<p class="step__text"><?php echo esc_html( $step[1] ); ?></p>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
	</section>

	<!-- FAQ -->
	<section class="section" id="faq">
		<div class="container container--narrow">
			<header class="section__head">
				<p class="eyebrow">שאלות נפוצות</p>
				<h2 class="section__title">יש שאלות? יש תשובות</h2>
			</header>
			<div class="faq">
				<?php foreach ( $np_faq as $i => $q ) : ?>
					<details class="faq__item"<?php echo 0 === $i ? ' open' : ''; ?>>
						<summary><?php echo esc_html( $q[0] ); ?></summary>
						<p><?php echo esc_html( $q[1] ); ?></p>
					</details>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- CONTACT -->
	<section class="section" id="ideas">
		<div class="container">
			<header class="section__head" style="margin-inline:auto;text-align:center">
				<p class="eyebrow">מכונת רעיונות</p>
				<h2 class="section__title">אין לכם רעיון <span class="text-fire">לסרטון?</span> 🤔</h2>
				<p class="section__lead">לחצו על הכפתור, וקבלו רעיון לסרטון. כל לחיצה – רעיון אחר!</p>
			</header>
			<div class="ideas" data-ideas>
				<p class="ideas__text" aria-live="polite">💡 הרעיון יופיע כאן</p>
				<div class="ideas__row">
					<button class="btn btn--fire ideas__btn" type="button">🎲 תנו לי רעיון</button>
					<a class="btn btn--ghost ideas__use" href="#contact" hidden>אהבתי! בואו נעשה את זה ←</a>
					<a class="btn btn--ghost" href="https://naftalinahar-maker.github.io/AI-tool-creator/thumb.html">🖼️ צרו לו תמונה</a>
				</div>
			</div>
		</div>
	</section>

	<section class="section section--fire" id="contact">
		<div class="container contact">
			<div class="contact__info">
				<p class="eyebrow">בואו נתחיל</p>
				<h2 class="section__title">מוכנים לסרט שלכם?</h2>
				<p class="section__lead"><?php echo $np_auto ? 'משאירים שם ומייל, ומיד מקבלים מייל עם הוראות. משיבים עליו עם החומרים לסרט, ונחמן מתחיל לעבוד.' : 'משאירים שם ומייל, ונחמן יחזור אליכם במייל עם כל הפרטים.'; ?></p>

				<?php if ( np_opt( 'np_wa_link' ) ) : ?>
					<a class="wa-cta" href="<?php echo esc_url( np_opt( 'np_wa_link' ) ); ?>" target="_blank" rel="noopener">
						<?php echo np_wa_icon( 52 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span class="wa-cta__text"><strong>לפנייה ישירה בוואצאפ</strong><span>לחצו כאן</span></span>
					</a>
				<?php endif; ?>

				<ul class="contact__list">
					<?php if ( np_opt( 'np_email' ) ) : ?>
						<li>✉️ <a href="mailto:<?php echo esc_attr( np_opt( 'np_email' ) ); ?>"><?php echo esc_html( np_opt( 'np_email' ) ); ?></a></li>
					<?php endif; ?>
					<?php if ( np_opt( 'np_area' ) ) : ?>
						<li>📍 <?php echo esc_html( np_opt( 'np_area' ) ); ?></li>
					<?php endif; ?>
				</ul>
			</div>

			<form class="form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<?php if ( '1' === $np_sent ) : ?>
					<p class="form__msg form__msg--ok" role="status"><?php echo $np_auto ? 'תודה! שלחנו לכם מייל. השיבו עליו עם החומרים לסרט (בדקו גם בתיקיית הספאם).' : 'תודה! הפנייה התקבלה, ונחמן יחזור אליכם במייל בהקדם.'; ?></p>
				<?php elseif ( 'missing' === $np_sent ) : ?>
					<p class="form__msg form__msg--err" role="alert">צריך למלא שם וכתובת מייל תקינה.</p>
				<?php elseif ( 'error' === $np_sent ) : ?>
					<p class="form__msg form__msg--err" role="alert">משהו השתבש בשליחה. נסו שוב או פנו אלינו ישירות.</p>
				<?php endif; ?>

				<input type="hidden" name="action" value="np_contact">
				<?php wp_nonce_field( 'np_contact', 'np_nonce' ); ?>
				<div class="form__hp" aria-hidden="true"><label>אתר <input type="text" name="np_website" tabindex="-1" autocomplete="off"></label></div>

				<div class="form__row">
					<label class="field"><span>שם מלא *</span><input type="text" name="np_name" required autocomplete="name"></label>
					<label class="field"><span>אימייל *</span><input type="email" name="np_email" required autocomplete="email" inputmode="email" dir="ltr"></label>
				</div>
				<div class="form__row">
					<label class="field"><span>סוג הסרט</span>
						<select name="np_type">
							<option value="">בחרו…</option>
							<?php foreach ( $np_services as $s ) : ?>
								<option><?php echo esc_html( $s[1] ); ?></option>
							<?php endforeach; ?>
						</select>
					</label>
					<label class="field"><span>חבילה</span>
						<select name="np_package" id="form-package">
							<?php foreach ( $np_pkgs as $key => $pkg ) : ?>
								<option value="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $pkg[0] . ' – ' . np_money( $pkg[2] ) ); ?></option>
							<?php endforeach; ?>
						</select>
					</label>
				</div>
				<label class="field"><span>ספרו לנו על הסרט</span><textarea name="np_message" rows="4"></textarea></label>
				<button class="btn btn--fire btn--block" type="submit"><?php echo $np_auto ? 'שליחה – קבלו מייל עם הוראות' : 'שליחה'; ?></button>
			</form>
		</div>
	</section>

	<?php $np_promo = np_videos( 'np_promo' ); ?>
	<?php if ( $np_promo ) : ?>
	<!-- PROMO -->
	<section class="section" id="promo">
		<div class="container">
			<header class="section__head promo__head">
				<p class="eyebrow">הפרסומת של נחמן הפקות</p>
				<h2 class="section__title">עדיין לא <span class="text-fire">משוכנעים?</span></h2>
				<p class="section__lead">תצפו בסרטון, ותבינו למה כדאי לעבוד איתנו.</p>
			</header>
			<div class="videos videos--single">
				<figure class="video reveal">
					<div class="video__frame">
						<iframe src="<?php echo esc_url( $np_promo[0][0] ); ?>" title="<?php echo esc_attr( $np_promo[0][1] ? $np_promo[0][1] : 'נחמן הפקות – פרסומת' ); ?>" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
					</div>
				</figure>
			</div>
			<a class="ba-corner" href="#before-after">
				<span class="ba-corner__pics" aria-hidden="true"><img src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-before.webp" alt="" width="54" height="96" loading="lazy"><img src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-after.webp" alt="" width="54" height="96" loading="lazy"></span>
				<span class="ba-corner__txt"><strong>🎬 עוד הוכחה: לפני ואחרי</strong><span>תראו סרטון אמיתי לפני העריכה של נחמן ואחריה – עם קול.</span></span>
				<span class="ba-corner__go" aria-hidden="true">←</span>
			</a>
			<p class="promo__cta"><a class="btn btn--fire" href="#contact">שכנעתם אותי – הזמינו עריכה</a> <button class="btn btn--ghost share-btn" type="button" data-np-share>📲 שתפו חבר</button></p>
		</div>
	</section>
	<?php endif; ?>

	<section class="section section--dark game" id="game">
		<div class="container container--narrow">
			<header class="section__head" style="margin-inline:auto">
				<p class="eyebrow">רגע של כיף</p>
				<p class="game__icons" aria-hidden="true">🐉🎬🐞</p>
				<h2 class="section__title">תפוס את <span class="text-fire">הדרקון</span></h2>
				<p class="section__lead">משחק של 30 שניות: כמה דרקונים תצליחו לתפוס? אתגרו חברים ונראה מי הכי מהיר.</p>
			</header>
			<div class="game__btns"><button class="btn btn--fire" type="button" data-np-game="<?php echo esc_url( get_template_directory_uri() . '/assets/js/game.js' ); ?>">🎮 לשחק עכשיו</button><button class="btn btn--ghost" type="button" data-np-memory="<?php echo esc_url( get_template_directory_uri() . '/assets/js/memory.js' ); ?>">🃏 משחק זיכרון</button></div>
			<div class="hunt-info">
				<strong>🔎 ציד דרקונים</strong>
				<p>באתר מסתתרים 5 דרקונים קטנים 🐲. בכל פעם שנכנסים לאתר, הם מתחבאים במקומות אחרים! גללו, חפשו ולחצו עליהם. מצאתם את כולם?</p>
				<span class="hunt-info__count">מצאתם 0 מתוך 5</span>
			</div>
			<a class="ba-corner" href="#before-after">
				<span class="ba-corner__pics" aria-hidden="true"><img src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-before.webp" alt="" width="54" height="96" loading="lazy"><img src="<?php echo esc_url( get_template_directory_uri() . '/assets/video/' ); ?>ba-yoga-after.webp" alt="" width="54" height="96" loading="lazy"></span>
				<span class="ba-corner__txt"><strong>🐲 סיימתם לשחק?</strong><span>בואו לראות איך נחמן הופך סרטון רגיל לסרטון מדהים.</span></span>
				<span class="ba-corner__go" aria-hidden="true">←</span>
			</a>
		</div>
	</section>

</main>

<?php
get_footer();
