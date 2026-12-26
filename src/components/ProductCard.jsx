import { Link, useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { formatDate } from '../lib/dates.js'
import { formatMoney, getCategory, getStatus, isImage } from '../lib/products.js'
import { StatusBadge } from './Badge.jsx'
import Icon from './Icon.jsx'

const DATE_COLOR = { soon: 'text-warning', expired: 'text-error' }

export default function ProductCard({ product, index = 0 }) {
  const { soonDays, fileUrl } = useData()
  const { search } = useLocation()
  const status = getStatus(product.warEnd, soonDays)
  const category = getCategory(product.cat)
  const photo = (product.files || []).find(isImage)

  return (
    <Link
      to={`/product/${product.id}`}
      state={{ dashboardSearch: search }}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className="lift enter-up group flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-container-low md:aspect-[4/3]">
        {photo ? (
          <img src={fileUrl(photo)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-enter group-hover:scale-105" />
        ) : (
          <div className="card-media flex h-full w-full items-center justify-center text-primary">
            <Icon name={category.icon} size={64} className="transition-transform duration-enter group-hover:-translate-y-1 group-hover:scale-110" />
          </div>
        )}
        <StatusBadge endDate={product.warEnd} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div className="flex flex-col gap-xs">
          <span className="text-label-md text-primary">{category.name}</span>
          <h2 className="break-words text-title-md text-on-surface transition-colors duration-state group-hover:text-primary">
            {product.name}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {product.store || 'חנות לא צוינה'}
            {product.buyDate && (
              <>
                {' '}
                • נרכש ב-<span className="tabular-nums">{formatDate(product.buyDate)}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant pt-3">
          <span className={`text-label-md tabular-nums ${DATE_COLOR[status.key] || 'text-on-surface-variant'}`}>
            {product.warEnd
              ? `${status.key === 'expired' ? 'פג תוקף ב-' : 'אחריות עד '}${formatDate(product.warEnd)}`
              : 'אין תאריך אחריות'}
          </span>
          <span className="text-label-lg tabular-nums text-on-surface">{product.price ? formatMoney(product.price) : ''}</span>
        </div>
      </div>
    </Link>
  )
}
