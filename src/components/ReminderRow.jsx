import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { daysLeft, formatDate, relativeDays } from '../lib/dates.js'
import { getCategory, getStatus } from '../lib/products.js'
import Badge from './Badge.jsx'
import Icon from './Icon.jsx'

export default function ReminderRow({ product, insurance, endDate }) {
  const { soonDays } = useData()
  const status = getStatus(endDate, soonDays)
  const valid = status.key === 'valid'
  const source = insurance ? `פוליסה ${product.insNo || product.insCo || ''}` : product.store || getCategory(product.cat).name

  return (
    <Link
      to={`/product/${product.id}`}
      className="flex flex-wrap items-center justify-between gap-md rounded-xl border border-outline-variant bg-surface p-md transition-colors duration-state hover:border-primary sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-md">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${valid ? 'bg-primary-soft text-on-primary-soft' : status.badge}`}
        >
          <Icon name={valid && insurance ? 'shield' : status.icon} size={22} />
        </div>
        <div className="flex min-w-0 flex-col gap-xs">
          <div className="flex flex-wrap items-center gap-sm">
            <h2 className="min-w-0 break-words text-title-md text-on-surface">{product.name}</h2>
            <Badge tone={insurance ? 'soft' : 'neutral'}>{insurance ? 'ביטוח' : 'אחריות'}</Badge>
          </div>
          <p className="text-body-md text-on-surface-variant">
            {source} • {insurance ? 'חידוש בתאריך' : 'פג תוקף בתאריך'}{' '}
            <span className="tabular-nums">{formatDate(endDate)}</span>
          </p>
        </div>
      </div>
      <span className={`rounded-full px-3 py-xs text-label-md tabular-nums ${status.badge}`}>
        {relativeDays(daysLeft(endDate))}
      </span>
    </Link>
  )
}
