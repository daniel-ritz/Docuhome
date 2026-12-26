import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../lib/dates.js'
import Icon from './Icon.jsx'

export default function SoonBanner({ products }) {
  if (!products.length) return null
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-md rounded-lg bg-warning-container px-5 py-md text-on-warning-container"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Icon name="notifications_active" size={22} />
        <span className="text-body-md">
          שימו לב: ל-{products.length === 1 ? 'מוצר אחד' : `${products.length} מוצרים`} פגה האחריות בקרוב —{' '}
          {products.slice(0, 3).map((p, i) => (
            <Fragment key={p.id}>
              {i > 0 && ' ו'}
              <strong>{p.name}</strong> ({formatDate(p.warEnd)})
            </Fragment>
          ))}
          {products.length > 3 && ' ועוד'}.
        </span>
      </div>
      <Link to="/reminders" className="shrink-0 text-label-lg underline">
        לצפייה בתזכורות
      </Link>
    </div>
  )
}
