import { Link } from 'react-router-dom'
import { useCountUp } from '../hooks/useCountUp.js'
import { relativeDays } from '../lib/dates.js'
import { formatMoney } from '../lib/products.js'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

const RING = [
  { key: 'valid', label: 'בתוקף', stroke: 'stroke-success', dot: 'bg-success' },
  { key: 'soon', label: 'נגמרות בקרוב', stroke: 'stroke-warning', dot: 'bg-warning' },
  { key: 'expired', label: 'פגו', stroke: 'stroke-error', dot: 'bg-error' },
]

const box = 'flex min-w-0 gap-xs rounded-xl border border-outline-variant bg-surface p-md sm:p-lg lift'
const tile = `${box} flex-col`

// טבעת שמחולקת לפי מצב האחריות של המוצרים
function StatusRing({ counts }) {
  const total = RING.reduce((s, r) => s + counts[r.key], 0)
  let offset = 0
  return (
    <svg viewBox="0 0 36 36" className="h-[72px] w-[72px] shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" className="stroke-surface-container" />
      {total > 0 &&
        RING.map((r) => {
          const part = (counts[r.key] / total) * 100
          const el = part > 0 && (
            <circle
              key={r.key}
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              strokeWidth="4"
              pathLength="100"
              strokeDasharray={`${Math.max(part - 2, 0.5)} ${100 - Math.max(part - 2, 0.5)}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
              className={`${r.stroke} ring-draw`}
            />
          )
          offset += part
          return el
        })}
    </svg>
  )
}

export default function DashboardStats({ stats, status, onStatus }) {
  const value = useCountUp(stats.protectedValue)
  const docs = useCountUp(stats.documents)
  const { next } = stats
  return (
    <section className="grid grid-cols-2 gap-md xl:grid-cols-4" aria-label={t('סיכום')}>
      <div className="hero-tile lift relative col-span-2 flex min-w-0 flex-col gap-xs overflow-hidden rounded-xl border border-primary-container p-md text-on-surface sm:col-span-1 sm:p-lg">
        <span className="text-label-lg text-on-surface-variant">{t('שווי המוצרים שמוגנים באחריות')}</span>
        <span className="text-gradient font-heading text-display-lg-mobile tabular-nums sm:text-display-lg">{formatMoney(value)}</span>
        <span className="text-body-md text-on-surface-variant">
          {t('{n} מוצרים עדיין באחריות', { n: stats.withWarranty })}
        </span>
      </div>

      <div className={`${box} col-span-2 items-center gap-md sm:col-span-1`}>
        <StatusRing counts={stats.counts} />
        <div className="flex min-w-0 flex-col gap-xs">
          <span className="text-label-lg text-on-surface-variant">{t('מצב האחריות')}</span>
          <ul className="-mx-sm flex flex-col text-body-md text-on-surface">
            {RING.map((r) => (
              <li key={r.key}>
                {/* לחיצה מסננת את רשימת המוצרים */}
                <button
                  type="button"
                  aria-pressed={status === r.key}
                  onClick={() => onStatus(status === r.key ? '' : r.key)}
                  className={`flex min-h-[44px] w-full items-center gap-sm rounded-sm px-sm text-start transition-colors duration-state lg:min-h-[28px] ${status === r.key ? 'bg-primary-soft text-on-primary-soft' : 'hover:bg-surface-container'}`}
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${r.dot}`} />
                  <span className="tabular-nums">{stats.counts[r.key]}</span> {t(r.label)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {next ? (
        <Link to={`/product/${next.item.id}`} className={`${tile} group`}>
          <span className="text-label-lg text-on-surface-variant">{t('האחריות הבאה שנגמרת')}</span>
          <span className="truncate text-title-md text-on-surface group-hover:text-primary">{next.item.name}</span>
          <span className={`font-heading text-headline-md tabular-nums sm:text-headline-lg ${next.days <= 60 ? 'text-warning' : 'text-success'}`}>
            {relativeDays(next.days)}
          </span>
        </Link>
      ) : (
        <div className={tile}>
          <span className="text-label-lg text-on-surface-variant">{t('האחריות הבאה שנגמרת')}</span>
          <span className="text-body-md text-on-surface-variant">{t('אין מוצרים באחריות כרגע')}</span>
        </div>
      )}

      <Link to="/documents" className={`${tile} group`}>
        <span className="flex items-center justify-between text-label-lg text-on-surface-variant">
          {t('מסמכים שמורים')}
          <Icon name="folder_open" size={20} className="text-primary" />
        </span>
        <span className="font-heading text-headline-md tabular-nums text-on-surface sm:text-headline-lg">{docs}</span>
        <span className="text-body-md text-on-surface-variant group-hover:text-primary">{t('לכל המסמכים')}</span>
      </Link>
    </section>
  )
}
