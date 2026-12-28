import { useData } from '../context/DataContext.jsx'
import { daysLeft, formatDate, formatSpan, parseDate, relativeDays, today } from '../lib/dates.js'
import { getStatus } from '../lib/products.js'
import Card from './Card.jsx'
import { t } from '../lib/i18n.js'

function badgeText(n) {
  if (n < 0) return t('פג {when}', { when: relativeDays(n) })
  if (n === 0) return t('נגמר היום')
  return t('עוד {span}', { span: formatSpan(n) })
}

// כמה מהתקופה כבר עברה, באחוזים
function progress(startDate, endDate, n) {
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (start && end && end > start) {
    const percent = Math.round(((today() - start) / (end - start)) * 100)
    return Math.max(2, Math.min(100, percent))
  }
  return n !== null && n < 0 ? 100 : 0
}

export default function ValidityCard({ title, subtitle, startDate, endDate }) {
  const { soonDays } = useData()
  const status = getStatus(endDate, soonDays)
  const n = daysLeft(endDate)
  return (
    <Card className="flex flex-col gap-md p-md sm:p-lg">
      <div className="flex items-center justify-between gap-sm">
        <h2 className="font-heading text-headline-sm text-on-surface">{title}</h2>
        {n !== null && (
          <span className={`rounded-full px-2.5 py-xs text-label-md tabular-nums ${status.badge}`}>{badgeText(n)}</span>
        )}
      </div>
      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-sm">
          <span className="min-w-0 break-words text-body-md text-on-surface-variant">{subtitle}</span>
          <span className="text-title-md tabular-nums text-on-surface">{formatDate(endDate)}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
          <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${progress(startDate, endDate, n)}%` }} />
        </div>
      </div>
    </Card>
  )
}
