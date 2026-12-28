import { Link } from 'react-router-dom'
import { relativeDays } from '../lib/dates.js'
import Icon from './Icon.jsx'
import { rich, t } from '../lib/i18n.js'

// reminders: אחריות וביטוחים שנגמרים בקרוב, מ-reminderList
export default function SoonBanner({ reminders }) {
  if (!reminders.length) return null
  const more = reminders.length - 3
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-md rounded-lg bg-warning-container px-5 py-md text-on-warning-container"
    >
      <div className="flex min-w-0 items-start gap-3">
        <Icon name="notifications_active" size={22} />
        <div className="flex min-w-0 flex-col gap-xs">
          <span className="text-label-lg">{t('כדאי לטפל בקרוב')}</span>
          <ul className="flex flex-col gap-0.5 text-body-md">
            {reminders.slice(0, 3).map((r) => (
              <li key={`${r.product.id}-${r.insurance}`} className="break-words">
                {rich(r.insurance ? 'הביטוח של {product} נגמר {when}' : 'האחריות של {product} נגמרת {when}', {
                  product: (
                    <Link to={`/product/${r.product.id}`} className="font-semibold underline-offset-4 hover:underline">
                      {r.product.name}
                    </Link>
                  ),
                  when: relativeDays(r.days),
                })}
              </li>
            ))}
            {more > 0 && <li>{more === 1 ? t('ועוד אחד') : t('ועוד {more}', { more })}</li>}
          </ul>
        </div>
      </div>
      <Link to="/reminders" className="shrink-0 py-sm text-label-lg underline">
        {t('לכל התזכורות')}
      </Link>
    </div>
  )
}
