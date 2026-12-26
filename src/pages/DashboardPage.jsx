import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Card, { IconBadge } from '../components/Card.jsx'
import DashboardStats from '../components/DashboardStats.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductFilters from '../components/ProductFilters.jsx'
import SoonBanner from '../components/SoonBanner.jsx'
import WarrantyTimeline from '../components/WarrantyTimeline.jsx'
import { useData } from '../context/DataContext.jsx'
import { daysLeft } from '../lib/dates.js'
import { dashboardStats, greeting, warrantyTimeline } from '../lib/insights.js'
import { CATEGORIES, getCategory, getStatus } from '../lib/products.js'

const ALWAYS_SHOWN = ['kitchen', 'tech', 'furn', 'laundry']

// קודם מה שפג בקרוב, אחר כך מה שכבר פג, ובסוף מוצרים בלי תאריך
const urgency = (product) => {
  const n = daysLeft(product.warEnd)
  if (n === null) return 1e9
  return n < 0 ? 5e8 - n : n
}

const matches = (product, text) =>
  [product.name, product.store, product.brand, product.serial, product.notes, getCategory(product.cat).name]
    .join(' ')
    .toLowerCase()
    .includes(text)

function EmptyState() {
  return (
    <Card className="flex flex-col items-center gap-md p-lg py-section text-center md:col-span-2 lg:col-span-3">
      <IconBadge className="h-16 w-16 rounded-full">
        <Icon name="inventory_2" size={24} />
      </IconBadge>
      <div className="flex flex-col gap-xs">
        <h2 className="font-heading text-headline-md">עוד אין מוצרים</h2>
        <p className="text-body-md text-on-surface-variant">
          התחילו מהמקרר, הספה או המזגן. סרקו קבלה וה-AI ימלא את הפרטים לבד.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/scan" icon="document_scanner">
          סריקת קבלה
        </Button>
        <Button to="/add" variant="secondary">
          הוספה ידנית
        </Button>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const { items, soonDays, displayName } = useData()
  // החיפוש והסינון נשמרים בכתובת, כך שחזרה מדף מוצר לא מאפסת אותם
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const category = params.get('cat') || 'all'
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        if (value) prev.set(key, value)
        else prev.delete(key)
        return prev
      },
      { replace: true },
    )

  const byStatus = (key) => items.filter((i) => getStatus(i.warEnd, soonDays).key === key)
  const soon = byStatus('soon')
  const expired = byStatus('expired').length
  const subtitle = items.length
    ? `${items.length} מוצרים שמורים • ${byStatus('valid').length} בתוקף, ${soon.length} פגים בקרוב${expired ? `, ${expired} פגי תוקף` : ''}`
    : 'עוד אין מוצרים שמורים'

  const text = query.trim().toLowerCase()
  const visible = items
    .filter((i) => (category === 'all' || i.cat === category) && (!text || matches(i, text)))
    .sort((a, b) => urgency(a) - urgency(b))

  const firstName = String(displayName || '').trim().split(/\s+/)[0]

  return (
    <>
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : 'המוצרים והמסמכים שלי'}
        subtitle={subtitle}
        actions={
          <>
            <Button to="/scan" variant="secondary" icon="document_scanner" iconClass="text-primary">
              סריקת קבלה
            </Button>
            <Button to="/add" icon="add">
              הוספת מוצר
            </Button>
          </>
        }
      />
      <SoonBanner products={soon} />
      {items.length > 0 && <DashboardStats stats={dashboardStats(items, soonDays)} />}
      <WarrantyTimeline timeline={warrantyTimeline(items, soonDays)} />
      <h2 className="-mb-sm font-heading text-headline-sm text-on-surface">כל המוצרים</h2>
      <ProductFilters
        query={query}
        onQuery={(value) => {
          setQuery(value)
          setParam('q', value)
        }}
        category={category}
        onCategory={(value) => setParam('cat', value === 'all' ? '' : value)}
        categories={CATEGORIES.filter((c) => ALWAYS_SHOWN.includes(c.id) || items.some((i) => i.cat === c.id))}
      />
      <section className="grid grid-cols-1 items-stretch gap-md md:grid-cols-2 lg:grid-cols-3 lg:gap-lg">
        {!items.length && <EmptyState />}
        {items.length > 0 && !visible.length && (
          <p className="py-section text-center text-on-surface-variant md:col-span-2 lg:col-span-3">
            לא נמצאו מוצרים שמתאימים לחיפוש.
          </p>
        )}
        {visible.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </section>
    </>
  )
}
