import { useData } from '../context/DataContext.jsx'
import { formatDate } from '../lib/dates.js'
import { formatMoney, getCategory, isImage } from '../lib/products.js'
import Card from './Card.jsx'
import Icon from './Icon.jsx'

// תמונת המוצר ופרטי הרכישה
export default function ProductPhoto({ product }) {
  const { fileUrl } = useData()
  const photo = (product.files || []).find(isImage)
  const category = getCategory(product.cat)
  const facts = [
    ['חנות', product.store || '—'],
    ['תאריך רכישה', formatDate(product.buyDate)],
    ['מחיר רכישה', formatMoney(product.price)],
    [product.serial ? 'מספר סידורי' : 'מותג ודגם', product.serial || product.brand || '—', true],
  ]
  return (
    <Card className="flex min-w-0 flex-col overflow-hidden lg:col-span-7">
      <div className="aspect-[16/10] overflow-hidden bg-surface-container-low">
        {photo ? (
          <img src={fileUrl(photo)} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-sm bg-primary-soft text-primary">
            <Icon name={category.icon} size={64} />
            <span className="text-label-lg">{category.name}</span>
          </div>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-md border-t border-outline-variant p-md sm:grid-cols-4 sm:p-lg">
        {facts.map(([label, value, mono]) => (
          <div key={label} className="flex min-w-0 flex-col gap-xs">
            <dt className="text-label-md text-on-surface-variant">{label}</dt>
            <dd className={`break-words text-on-surface ${mono ? 'font-mono text-mono-sm' : 'text-title-md tabular-nums'}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
