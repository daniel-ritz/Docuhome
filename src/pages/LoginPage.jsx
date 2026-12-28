import { lazy, Suspense, useRef } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import LanguageButton from '../components/LanguageButton.jsx'
import LoginCard from '../components/LoginCard.jsx'
import Logo from '../components/Logo.jsx'
import { useData } from '../context/DataContext.jsx'
import { rich, t } from '../lib/i18n.js'

const LoginScene = lazy(() => import('../components/LoginScene.jsx'))

const FEATURES = [
  { icon: 'receipt_long', title: 'סריקת קבלות חכמה', text: 'חילוץ אוטומטי של חנות, מחיר ותאריך רכישה.' },
  { icon: 'notifications_active', title: 'תזכורות במייל', text: 'תזכורת מסודרת לפני שאחריות או ביטוח נגמרים.' },
  { icon: 'build', title: 'טכנאים ותיקונים', text: 'מספרי השירות והיסטוריית התיקונים של כל מוצר.' },
]

export default function LoginPage() {
  const { ready } = useData()
  const location = useLocation()
  const emailRef = useRef(null)
  if (ready) return <Navigate to={location.state?.from || '/'} replace />

  return (
    <div className="login-bg relative flex min-h-screen flex-col overflow-hidden">
      {/* הסצנה בתלת מימד: ברקע במחשב, ובראש העמוד בנייד */}
      <div className="pointer-events-none absolute inset-x-0 top-16 h-[46vh] lg:pointer-events-auto lg:inset-y-0 lg:end-0 lg:start-auto lg:top-0 lg:h-auto lg:w-[62%]">
        <Suspense fallback={<div className="scene-fallback h-full w-full" />}>
          <LoginScene />
        </Suspense>
      </div>

      <header className="relative z-10 w-full">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-md px-page">
          <Logo />
          <div className="flex items-center gap-md">
            <LanguageButton />
            <span className="hidden text-body-md text-on-surface-variant sm:inline">{t('כבר יש לכם חשבון?')}</span>
            <button
              type="button"
              onClick={() => emailRef.current.focus()}
              className="py-3 text-label-lg text-primary hover:underline"
            >
              {t('כניסה מהירה')}
            </button>
          </div>
        </div>
      </header>

      <main className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-page pb-xl pt-[38vh] lg:py-12">
        <div className="pointer-events-auto flex w-full min-w-0 flex-col gap-lg lg:max-w-[460px]">
          <div className="flex flex-col gap-3">
            <span className="enter-up inline-flex w-fit items-center gap-sm rounded-full border border-outline-variant bg-surface-container px-3 py-1 text-label-md text-primary">
              <Icon name="auto_awesome" size={16} />
              {t('סריקה חכמה עם AI')}
            </span>
            <h1 className="enter-up text-balance font-heading text-display-lg-mobile text-on-surface lg:text-display-lg">
              {rich('כל מסמכי הבית {highlight}', { highlight: <span className="text-gradient">{t('במקום אחד')}</span> })}
            </h1>
            <p className="enter-up text-pretty text-body-lg text-on-surface-variant">
              {t('קבלות, תעודות אחריות, פוליסות ותיקונים למוצרי החשמל והריהוט. תזכורת לפני שהאחריות נגמרת.')}
            </p>
          </div>
          <div className="glass enter-up rounded-xl">
            <LoginCard emailRef={emailRef} />
          </div>
          <ul className="flex flex-wrap gap-sm">
            {FEATURES.map((f) => (
              <li key={f.icon} title={t(f.text)} className="flex items-center gap-sm rounded-full border border-outline-variant bg-surface-container px-3 py-1.5 text-label-md text-on-surface-variant">
                <Icon name={f.icon} size={16} className="text-primary" />
                {t(f.title)}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
