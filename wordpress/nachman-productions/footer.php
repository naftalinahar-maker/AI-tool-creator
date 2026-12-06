<?php
/**
 * Site footer.
 *
 * @package nachman
 */

$np_socials = array_filter(
	array(
		'אינסטגרם' => np_opt( 'np_instagram' ),
		'טיקטוק'   => np_opt( 'np_tiktok' ),
		'יוטיוב'   => np_opt( 'np_youtube' ),
		'פייסבוק'  => np_opt( 'np_facebook' ),
	)
);
?>
<footer class="site-footer">
	<div class="container site-footer__inner">
		<div class="site-footer__brand">
			<img src="<?php echo np_img( 'logo.webp' ); ?>" alt="נחמן הפקות" width="800" height="270" loading="lazy">
			<p>עריכת סרטים לכל מטרה, עד חצי שעה, במחיר הכי זול שיש.</p>
		</div>

		<div>
			<h3 class="site-footer__title">ניווט</h3>
			<?php np_fallback_menu(); ?>
		</div>

		<div>
			<h3 class="site-footer__title">יצירת קשר</h3>
			<ul class="site-footer__list">
				<?php if ( np_opt( 'np_phone' ) ) : ?>
					<li><a href="tel:<?php echo esc_attr( preg_replace( '/[^\d+]/', '', np_opt( 'np_phone' ) ) ); ?>">📞 <?php echo esc_html( np_opt( 'np_phone' ) ); ?></a></li>
				<?php endif; ?>
				<?php if ( np_opt( 'np_email' ) ) : ?>
					<li><a href="mailto:<?php echo esc_attr( np_opt( 'np_email' ) ); ?>"><?php echo esc_html( np_opt( 'np_email' ) ); ?></a></li>
				<?php endif; ?>
				<?php if ( np_opt( 'np_wa_link' ) ) : ?>
					<li><a class="site-footer__wa" href="<?php echo esc_url( np_opt( 'np_wa_link' ) ); ?>" target="_blank" rel="noopener"><?php echo np_wa_icon( 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> לפנייה ישירה בוואצאפ לחצו כאן</a></li>
				<?php endif; ?>
				<?php foreach ( $np_socials as $label => $url ) : ?>
					<li><a href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $label ); ?></a></li>
				<?php endforeach; ?>
				<?php if ( ! np_opt( 'np_email' ) ) : ?>
					<li><a href="<?php echo esc_url( home_url( '/#contact' ) ); ?>">השאירו פרטים בטופס</a></li>
				<?php endif; ?>
			</ul>
		</div>
	</div>
	<div class="container site-footer__bottom">
		<span>© <?php echo esc_html( wp_date( 'Y' ) ); ?> נחמן הפקות · Nachman Productions</span>
		<button class="share-link" type="button" data-np-share>📲 שתפו את האתר</button>
		<a href="#top">חזרה למעלה ↑</a>
	</div>
</footer>


<?php if ( np_opt( 'np_wa_link' ) ) : ?>
	<a class="wa-float" href="<?php echo esc_url( np_opt( 'np_wa_link' ) ); ?>" target="_blank" rel="noopener" aria-label="שלחו לנו הודעה בוואצאפ"><?php echo np_wa_icon( 60 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span class="wa-float__tip">שאלה? כתבו לנו בוואצאפ</span></a>
<?php endif; ?>
<?php wp_footer(); ?>
</body>
</html>
