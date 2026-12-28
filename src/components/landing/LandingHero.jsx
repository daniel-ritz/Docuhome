import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass } from '../Button.jsx'
import Icon from '../Icon.jsx'
import { t } from '../../lib/i18n.js'

const LoginScene = lazy(() => import('../LoginScene.jsx'))

// כרטיסים קטנים מתוך האתר, שמרחפים סביב הסצנה
function FloatingCard({ icon, tone, title, text, className }) {
  return (
    <div className={`landing-float absolute z-10 flex items-center gap-3 rounded-lg border border-outline-variant bg-surface py-3 pe-lg ps-md ${className}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone}`}>
        <Icon name={icon} size={22} />
      </span>
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-label-md text-on-surface-variant">{title}</span>
        <span className="text-title-md tabular-nums text-on-surface">{text}</span>
      </span>
    </div>
  )
}

export default function LandingHero() {
  return (
    <section className="landing-hero relative overflow-hidden">
      <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col items-center gap-lg px-page pt-section text-center lg:pt-16">
        <h1 className="enter-up text-balance font-heading text-display-xl text-on-surface">
          {t('המקרר התקלקל.')}
          <br />
          {t('הקבלה כבר אצלכם.')}
        </h1>
        <p className="enter-up max-w-[600px] text-pretty text-lead text-on-surface-variant">
          {t('DocuHome שומר קבלות, תעודות אחריות, ביטוחים ותיקונים של כל מוצרי הבית, ומראה לכם איזו אחריות עומדת להיגמר.')}
        </p>
        <div className="enter-up flex flex-wrap items-center justify-center gap-md">
          <Link to="/login" state={{ signup: true }} className={buttonClass('primary', 'min-h-[52px] px-xl')}>
            {t('התחילו בחינם')}
          </Link>
          <a href="#film" className={buttonClass('secondary', 'min-h-[52px] gap-sm px-lg')}>
            <Icon name="play_circle" size={22} className="text-primary" />
            <span>{t('סרטון של 30 שניות')}</span>
          </a>
        </div>
      </div>

      <div className="relative mx-auto -mt-md h-[380px] max-w-[1600px] lg:-mt-section lg:h-[600px]">
        <Suspense fallback={<div className="scene-fallback h-full w-full" />}>
          <LoginScene />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1240px]" aria-hidden="true">
          <FloatingCard
            icon="verified"
            tone="bg-success-container text-success"
            title={t('מקרר 4 דלתות')}
            text={t('האחריות בתוקף')}
            className="start-page top-[16%] hidden lg:flex"
          />
          <FloatingCard
            icon="auto_awesome"
            tone="bg-primary-soft text-primary"
            title={t('הקבלה נסרקה')}
            text={t('5 פרטים מולאו')}
            className="landing-float-slow end-page top-[26%] hidden lg:flex"
          />
          <FloatingCard
            icon="schedule"
            tone="bg-warning-container text-warning"
            title={t('מכונת כביסה')}
            text={t('האחריות נגמרת בעוד 20 ימים')}
            className="landing-float-slow bottom-[7%] start-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2 lg:bottom-[12%] lg:start-[8%] lg:!translate-x-0"
          />
        </div>
      </div>
    </section>
  )
}
