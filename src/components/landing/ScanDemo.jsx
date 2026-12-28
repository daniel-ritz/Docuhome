import { useEffect, useState } from 'react'
import { addMonths, formatDate, toIsoDate, today } from '../../lib/dates.js'
import { formatMoney, getStatus } from '../../lib/products.js'
import Badge from '../Badge.jsx'
import Button from '../Button.jsx'
import Icon from '../Icon.jsx'
import { t } from '../../lib/i18n.js'

const SCAN_TIME = 2000
const SOON_DAYS = 30

// התאריכים מחושבים מהיום, כדי שהמצב של כל מוצר לדוגמה יישאר נכון
const bought = (days) => {
  const d = today()
  d.setDate(d.getDate() - days)
  return toIsoDate(d)
}
const SAMPLES = [
  { id: 'fridge', icon: 'kitchen', name: 'מקרר 4 דלתות', store: 'חשמל הבית', price: 5200, buyDate: bought(280), months: 36, term: '3 שנים' },
  { id: 'washer', icon: 'local_laundry_service', name: 'מכונת כביסה 8 ק״ג', store: 'מחסן המכשירים', price: 2490, buyDate: bought(712), months: 24, term: 'שנתיים' },
  { id: 'sofa', icon: 'chair', name: 'ספה תלת מושבית', store: 'רהיטי הגליל', price: 3100, buyDate: bought(900), months: 24, term: 'שנתיים' },
]

function Receipt({ sample, scanning }) {
  const line = 'h-1.5 rounded-full bg-on-paper opacity-20'
  return (
    <div className="landing-receipt relative mx-auto w-full max-w-[290px] overflow-hidden bg-paper px-lg pb-xl pt-lg text-on-paper">
      <p className="text-center font-heading text-headline-md">{t(sample.store)}</p>
      <div className={`mx-auto mb-lg mt-md w-1/2 ${line}`} />
      <dl className="flex flex-col gap-md text-title-md tabular-nums">
        <div className="flex justify-between gap-sm">
          <dt>{t('תאריך')}</dt>
          <dd>{formatDate(sample.buyDate)}</dd>
        </div>
        <div className={line} />
        <div className="flex justify-between gap-sm">
          <dt>{t('פריט')}</dt>
          <dd>{t(sample.name)}</dd>
        </div>
        <div className={`w-2/3 ${line}`} />
        <div className="flex justify-between gap-sm">
          <dt>{t('סה״כ')}</dt>
          <dd>{formatMoney(sample.price)}</dd>
        </div>
        <div className="flex justify-between gap-sm">
          <dt>{t('אחריות')}</dt>
          <dd>{t(sample.term)}</dd>
        </div>
      </dl>
      <div className={`mt-lg ${line}`} />
      <div className={`mt-3 w-1/2 ${line}`} />
      {scanning && <div className="scan-line absolute inset-x-0 h-24" />}
    </div>
  )
}

export default function ScanDemo() {
  const [index, setIndex] = useState(0)
  const [state, setState] = useState('idle') // idle / scanning / done
  const sample = SAMPLES[index]
  const warEnd = addMonths(sample.buyDate, sample.months)
  const status = getStatus(warEnd, SOON_DAYS)
  const done = state === 'done'

  useEffect(() => {
    if (state !== 'scanning') return
    const timer = setTimeout(() => setState('done'), SCAN_TIME)
    return () => clearTimeout(timer)
  }, [state, index])

  const choose = (i) => {
    setIndex(i)
    setState('scanning')
  }

  const fields = [
    [t('מוצר'), t(sample.name)],
    [t('חנות'), t(sample.store)],
    [t('תאריך קנייה'), formatDate(sample.buyDate)],
    [t('מחיר'), formatMoney(sample.price)],
    [t('אחריות עד'), formatDate(warEnd)],
  ]

  return (
    <section id="try" className="border-y border-outline-variant bg-surface">
      <div className="mx-auto grid max-w-[1240px] items-center gap-xl px-page py-section lg:grid-cols-[1fr_300px_1fr] lg:gap-16 lg:py-20">
        <div className="flex min-w-0 flex-col gap-lg">
          <h2 className="text-balance font-heading text-display-lg-mobile text-on-surface lg:text-display-md">
            {t('נסו סריקה, בלי להירשם')}
          </h2>
          <p className="text-pretty text-lead text-on-surface-variant">
            {t('בחרו קבלה וראו אילו פרטים נשלפים ממנה. זו הדגמה עם קבלות לדוגמה. באתר עצמו מעלים תמונה או PDF.')}
          </p>
          <div className="flex flex-col gap-sm" role="group" aria-label={t('קבלות לדוגמה')}>
            {SAMPLES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={i === index}
                onClick={() => choose(i)}
                className={`flex min-h-[52px] items-center gap-3 rounded-md border px-md text-title-md transition-colors duration-state ${
                  i === index
                    ? 'border-primary bg-primary-soft text-on-primary-soft'
                    : 'border-outline-variant text-on-surface hover:bg-surface-container'
                }`}
              >
                <Icon name={s.icon} size={24} className="text-primary" />
                {t(s.name)}
              </button>
            ))}
          </div>
        </div>

        <Receipt sample={sample} scanning={state === 'scanning'} />

        <div className="flex min-w-0 flex-col gap-md" aria-live="polite" aria-busy={state === 'scanning'}>
          <div className="flex min-h-[28px] items-center justify-between gap-sm">
            <h3 className="font-heading text-headline-md text-on-surface">
              {done ? t('הפרטים מולאו') : state === 'scanning' ? t('קורא את הקבלה…') : t('פרטי המוצר')}
            </h3>
            {done && (
              <Badge icon={status.icon} className={status.badge}>
                {t(status.text)}
              </Badge>
            )}
          </div>
          <dl key={`${index}-${done}`} className="flex flex-col gap-sm">
            {fields.map(([label, value], i) => (
              <div
                key={label}
                className={`flex min-h-[52px] items-center justify-between gap-md rounded-md border border-outline-variant px-md ${done ? 'ai-filled' : ''}`}
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <dt className="shrink-0 text-body-md text-on-surface-variant">{label}</dt>
                <dd className="text-title-md tabular-nums text-on-surface">{done ? value : ''}</dd>
              </div>
            ))}
          </dl>
          <Button icon="document_scanner" className="min-h-[52px]" disabled={state === 'scanning'} onClick={() => setState('scanning')}>
            {done ? t('סריקה חוזרת') : t('סרקו את הקבלה')}
          </Button>
        </div>
      </div>
    </section>
  )
}
