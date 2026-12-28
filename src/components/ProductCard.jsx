import { Link, useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { formatDate } from '../lib/dates.js'
import { formatMoney, getCategory, getStatus } from '../lib/products.js'
import { StatusBadge } from './Badge.jsx'
import ProductMedia from './ProductMedia.jsx'

const DATE_COLOR = { soon: 'text-warning', expired: 'text-error' }

export default function ProductCard({ product, index = 0 }) {
  const { soonDays } = useData()
  const { search } = useLocation()
  const status = getStatus(product.warEnd, soonDays)
  const category = getCategory(product.cat)

  return (
    <Link
      to={`/product/${product.id}`}
      state={{ dashboardSearch: search }}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className="lift enter-up group flex h-full min-w-0 overflow-hidden rounded-lg border border-outline-variant bg-surface md:flex-col"
    >
      <div className="relative w-28 shrink-0 overflow-hidden bg-surface-container-low md:aspect-[4/3] md:w-auto">
        <ProductMedia product={product} />
        <StatusBadge endDate={product.warEnd} className="absolute right-3 top-3 !hidden md:!inline-flex" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-md md:p-5">
        <div className="flex flex-col gap-xs">
          <div className="flex items-center justify-between gap-sm">
            <span className="text-label-md text-primary">{category.name}</span>
            <StatusBadge endDate={product.warEnd} className="md:!hidden" />
          </div>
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
        <div className="flex items-center justify-between gap-sm border-t border-outline-variant pt-3">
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
