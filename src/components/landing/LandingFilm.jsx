import { useEffect, useRef } from 'react'
import { useIsDesktop, useMediaQuery } from '../../hooks/useMediaQuery.js'
import { isEnglish } from '../../lib/appearance.js'
import { t } from '../../lib/i18n.js'

// סרטון ההדמיה. מתנגן בלי קול כשהוא נכנס למסך, ועוצר כשיוצאים ממנו.
export default function LandingFilm() {
  const video = useRef(null)
  const isDesktop = useIsDesktop()
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const name = isDesktop ? 'film' : 'film-mobile'

  useEffect(() => {
    const el = video.current
    if (calm || !el) return
    let pausedByScroll = true // מי שעצר את הסרטון בעצמו לא יקבל אותו מתנגן שוב
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (pausedByScroll) el.play().catch(() => {})
          pausedByScroll = false
        } else if (!el.paused) {
          pausedByScroll = true
          el.pause()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [calm, name])

  return (
    <section id="film" className="mx-auto flex max-w-[1240px] flex-col gap-xl px-page py-section lg:py-20">
      <h2 className="text-balance text-center font-heading text-display-lg-mobile text-on-surface lg:text-display-md">
        {t('כך זה עובד, ב־30 שניות')}
        {isEnglish() && <span className="mt-sm block font-body text-body-lg text-on-surface-variant">The text in the film is in Hebrew for now.</span>}
      </h2>
      <video
        key={name}
        ref={video}
        src={`/landing/${name}.mp4`}
        poster={`/landing/${name}.jpg`}
        className="aspect-[4/5] w-full rounded-xl border border-outline-variant bg-background lg:aspect-video"
        controls
        muted
        loop
        playsInline
        preload="none"
        aria-label={t('סרטון הדמיה בלי קול: מקרר מתקלקל, מצלמים קבלה, ה־AI ממלא את פרטי המוצר, ציר הזמן מראה איזו אחריות עומדת להיגמר, ובתיק המוצר מחכים הקבלה, האחריות והטלפון של השירות.')}
      />
    </section>
  )
}
