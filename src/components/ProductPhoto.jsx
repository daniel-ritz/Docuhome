import { useProductPhoto } from '../hooks/useProductPhoto.js'
import { formatDate } from '../lib/dates.js'
import { formatMoney, productPhoto } from '../lib/products.js'
import { buttonClass } from './Button.jsx'
import Card from './Card.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ProductMedia from './ProductMedia.jsx'
import { t } from '../lib/i18n.js'

// תמונת המוצר ופרטי הרכישה
export default function ProductPhoto({ product }) {
  const { busy, setPhoto, removePhoto } = useProductPhoto(product.id)
  const photo = productPhoto(product)
  const facts = [
    [t('חנות'), product.store || '—'],
    [t('תאריך רכישה'), formatDate(product.buyDate)],
    [t('מחיר רכישה'), formatMoney(product.price)],
    [t('מותג ודגם'), product.brand],
    [t('מספר סידורי'), product.serial, true],
  ].filter(([, value]) => value)
  return (
    <Card className="flex min-w-0 flex-col overflow-hidden lg:col-span-7">
      <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-surface-container-low">
        <ProductMedia product={product} alt={product.name} iconSize={112} />
        <div className="absolute bottom-3 end-3 flex gap-sm">
          {product.photo && (
            <button type="button" disabled={busy} onClick={removePhoto} aria-label={t('הסרת התמונה')} className={buttonClass('secondary', 'min-h-[44px]')}>
              <Icon name="delete" size={18} />
            </button>
          )}
          <FilePicker photo disabled={busy} onFiles={setPhoto} className={buttonClass('secondary', 'min-h-[44px]')}>
            <Icon name="add_a_photo" size={18} className="text-primary" />
            <span>{busy ? t('שומר…') : photo ? t('החלפת תמונה') : t('הוספת תמונה של המוצר')}</span>
          </FilePicker>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-md border-t border-outline-variant p-md sm:grid-cols-3 sm:p-lg">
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
