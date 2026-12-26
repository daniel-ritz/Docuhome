import { useRef } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import loginImage from '../assets/login.jpg'
import Card, { IconBadge } from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import LoginCard from '../components/LoginCard.jsx'
import Logo from '../components/Logo.jsx'
import { useData } from '../context/DataContext.jsx'

const FEATURES = [
  { icon: 'receipt_long', title: 'סריקת קבלות חכמה', text: 'חילוץ אוטומטי של חנות, מחיר ותאריך רכישה.' },
  { icon: 'notifications_active', title: 'התראות בזמן אמת', text: 'תזכורת מסודרת לפני פקיעת אחריות או ביטוח.' },
  { icon: 'family_restroom', title: 'שיתוף משפחתי', text: 'גישה משותפת לכל בני הבית מכל מקום.' },
]

export default function LoginPage() {
  const { ready } = useData()
  const location = useLocation()
  const emailRef = useRef(null)
  if (ready) return <Navigate to={location.state?.from || '/'} replace />

  return (
    <div className="flex min-h-screen flex-col">
      <header className="w-full border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-md px-page">
          <Logo />
          <div className="flex items-center gap-md">
            <span className="hidden text-body-md text-on-surface-variant sm:inline">כבר יש לכם חשבון?</span>
            <button
              type="button"
              onClick={() => emailRef.current.focus()}
              className="py-3 text-label-lg text-primary hover:underline"
            >
              כניסה מהירה
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-page py-xl lg:py-12">
        <div className="grid w-full max-w-[1200px] grid-cols-1 items-center gap-xl lg:grid-cols-12 lg:gap-12">
          <div className="flex min-w-0 flex-col gap-xl lg:col-span-5">
            <div className="flex flex-col gap-3">
              <h1 className="text-balance font-heading text-display-lg-mobile text-on-surface lg:text-display-lg">
                כל מסמכי הבית במקום אחד
              </h1>
              <p className="text-pretty text-body-lg text-on-surface-variant">
                שמרו קבלות, תעודות אחריות, פוליסות ביטוח והיסטוריית תיקונים למוצרי החשמל והריהוט — וקבלו תזכורת לפני
                שהאחריות פגה.
              </p>
            </div>
            <LoginCard emailRef={emailRef} />
          </div>

          <div className="flex min-w-0 flex-col gap-lg lg:col-span-7">
            <Card as="div" className="overflow-hidden p-md lg:p-lg">
              <img
                src={loginImage}
                alt="איור של בית מאורגן עם מוצרי חשמל וריהוט"
                className="h-56 w-full rounded-lg object-cover lg:h-[420px]"
              />
            </Card>
            <div className="grid grid-cols-1 gap-md md:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.icon} className="flex items-start gap-3 rounded-lg border border-outline-variant bg-surface p-5">
                  <IconBadge className="h-10 w-10 rounded-md">
                    <Icon name={f.icon} />
                  </IconBadge>
                  <div className="flex flex-col gap-xs">
                    <h3 className="text-title-md text-on-surface">{f.title}</h3>
                    <p className="text-body-md text-on-surface-variant">{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
