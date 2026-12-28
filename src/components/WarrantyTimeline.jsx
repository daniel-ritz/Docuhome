import { Link } from 'react-router-dom'
import { formatDate, relativeDays } from '../lib/dates.js'
import { getCategory } from '../lib/products.js'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

// ציר זמן: כל מוצר הוא פס מיום הקנייה עד סוף האחריות, והקו האנכי הוא היום
export default function WarrantyTimeline({ timeline }) {
  const { rows, years, todayAt } = timeline
  if (!rows.length) return null
  return (
    <section className="flex min-w-0 flex-col gap-md rounded-xl border border-outline-variant bg-surface p-md sm:p-lg" aria-labelledby="tl-title">
      <div className="flex flex-wrap items-baseline justify-between gap-sm">
        <h2 id="tl-title" className="font-heading text-headline-sm text-on-surface">
          {t('ציר הזמן של האחריות')}
        </h2>
        <span className="flex items-center gap-md text-label-sm text-on-surface-variant">
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-primary" />{t('מה שעבר')}</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-primary opacity-30" />{t('מה שנשאר')}</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-0.5 rounded-full bg-on-surface" />{t('היום')}</span>
        </span>
      </div>
      <ul className="flex flex-col gap-sm">
        {rows.map((row, i) => {
          const category = getCategory(row.item.cat)
          return (
            <li key={row.item.id}>
              <Link
                to={`/product/${row.item.id}`}
                className="group grid grid-cols-1 items-center gap-x-md gap-y-1.5 rounded-md p-1 transition-colors duration-state hover:bg-surface-container-low sm:grid-cols-[180px_1fr] xl:grid-cols-[260px_1fr]"
              >
                <span className="flex min-w-0 items-center gap-sm">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <Icon name={category.icon} size={18} />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-label-lg text-on-surface group-hover:text-primary">{row.item.name}</span>
                    <span className="truncate text-label-sm text-on-surface-variant">
                      {t(row.days < 0 ? 'נגמרה {when}' : 'נגמרת {when}', { when: relativeDays(row.days) })}
                    </span>
                  </span>
                </span>
                <span className="relative block h-3 rounded-full bg-surface-container" title={t('עד {date}', { date: formatDate(row.item.warEnd) })}>
                  <span
                    className={`timeline-bar absolute inset-y-0 overflow-hidden rounded-full ${row.beyond ? 'timeline-beyond' : ''}`}
                    style={{ insetInlineStart: `${row.from}%`, width: `${row.width}%`, animationDelay: `${i * 80}ms` }}
                  >
                    <span className={`absolute inset-0 opacity-30 ${row.status.bar}`} />
                    <span className={`absolute inset-y-0 start-0 rounded-full ${row.status.bar}`} style={{ width: `${row.used}%` }} />
                  </span>
                  <span className="absolute -inset-y-1.5 w-0.5 rounded-full bg-on-surface" style={{ insetInlineStart: `${todayAt}%` }} />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="relative me-1 hidden h-4 sm:ms-[200px] xl:ms-[280px] sm:block" aria-hidden="true">
        {years.map((y) => (
          <span key={y.year} className="absolute ltr:-translate-x-1/2 rtl:translate-x-1/2 text-label-sm tabular-nums text-outline" style={{ insetInlineStart: `${y.at}%` }}>
            {y.year}
          </span>
        ))}
      </div>
    </section>
  )
}
