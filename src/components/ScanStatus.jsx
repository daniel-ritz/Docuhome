import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

const STEPS = ['קורא את הטקסט במסמך', 'מזהה את החנות ואת תאריך הקנייה', 'מחפש מחיר, דגם ומספר סידורי', 'מחשב את תוקף האחריות']

// השלבים מתחלפים כל כמה שניות, כדי שיהיה ברור שה-AI עובד
function Busy() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400)
    return () => clearInterval(timer)
  }, [])
  return (
    <div role="status" className="flex flex-col gap-3 overflow-hidden rounded-lg bg-primary-soft p-md text-on-primary-soft">
      <div className="flex items-center gap-3">
        <Icon name="auto_awesome" size={22} className="ai-sparkle" />
        <span className="text-label-lg">{t('סורק את המסמך באמצעות AI')}</span>
      </div>
      <ol className="flex flex-col gap-1.5">
        {STEPS.map((text, i) => (
          <li
            key={text}
            className={`flex items-center gap-sm text-label-md transition-opacity duration-enter ${i > step ? 'opacity-40' : ''}`}
          >
            <Icon
              name={i < step ? 'check_circle' : i === step ? 'progress_activity' : 'radio_button_unchecked'}
              size={16}
              className={i === step ? 'animate-spin' : ''}
            />
            {t(text)}
          </li>
        ))}
      </ol>
      <div className="scan-progress h-1 overflow-hidden rounded-full bg-surface">
        <span className="block h-full w-1/3 rounded-full bg-primary" />
      </div>
    </div>
  )
}

// מצב סריקת ה-AI: עובד, נכשל או הסתיים
export default function ScanStatus({ scan }) {
  if (!scan) return null
  if (scan.state === 'busy') return <Busy />
  if (scan.state === 'error')
    return (
      <div role="alert" className="flex items-center gap-3 rounded-lg bg-error-container p-md text-on-error-container">
        <Icon name="error" size={22} />
        <span className="text-label-lg">{scan.message}</span>
      </div>
    )
  return (
    <div role="status" className="enter-up flex items-start gap-3 rounded-lg bg-primary-soft p-md text-on-primary-soft">
      <Icon name="auto_awesome" size={22} className="ai-sparkle" />
      <div className="flex flex-col gap-xs">
        <span className="text-label-lg">{scan.title}</span>
        <span className="text-body-md">{scan.message}</span>
      </div>
    </div>
  )
}
