import { useRef, useState } from 'react'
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
import { dashboardStats, greeting, reminderList, warrantyTimeline } from '../lib/insights.js'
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

const STATUS_TITLES = { valid: 'מוצרים בתוקף', soon: 'מוצרים שהאחריות שלהם נגמרת בקרוב', expired: 'מוצרים שהאחריות שלהם פגה' }

const STEPS = [
  { icon: 'photo_camera', title: 'מצלמים קבלה', text: 'או מעלים תמונה או PDF' },
  { icon: 'auto_awesome', title: 'ה-AI ממלא', text: 'חנות, מחיר, תאריך ואחריות' },
  { icon: 'notifications_active', title: 'מקבלים תזכורת', text: 'במייל, לפני שהאחריות נגמרת' },
]

function EmptyState() {
  return (
    <Card className="flex flex-col items-center gap-lg p-lg py-section text-center">
      <div className="flex flex-col gap-xs">
        <h2 className="font-heading text-headline-md">מוסיפים את המוצר הראשון</h2>
        <p className="text-body-md text-on-surface-variant">התחילו מהמקרר, הספה או המזגן. זה לוקח פחות מדקה.</p>
      </div>
      <ol className="grid w-full max-w-3xl grid-cols-1 gap-md sm:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.icon} className="flex items-center gap-md rounded-lg border border-outline-variant bg-surface-container-low p-md text-right sm:flex-col sm:p-lg sm:text-center">
            <IconBadge className="h-14 w-14 rounded-full">
              <Icon name={step.icon} size={26} />
            </IconBadge>
            <div className="flex flex-col gap-xs">
              <span className="text-title-md">{step.title}</span>
              <span className="text-body-md text-on-surface-variant">{step.text}</span>
            </div>
          </li>
        ))}
      </ol>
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
  const status = STATUS_TITLES[params.get('status')] ? params.get('status') : ''
  const listRef = useRef(null)
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        if (value) prev.set(key, value)
        else prev.delete(key)
        return prev
      },
      { replace: true },
    )

  const pickStatus = (key) => {
    setParam('status', key)
    if (key) listRef.current.scrollIntoView({ behavior: 'smooth' })
  }

  const byStatus = (key) => items.filter((i) => getStatus(i.warEnd, soonDays).key === key)
  const soon = byStatus('soon').length
  const reminders = reminderList(items).filter((r) => r.days >= 0 && r.days <= soonDays)
  const expired = byStatus('expired').length
  const subtitle = items.length
    ? `${items.length} מוצרים שמורים • ${byStatus('valid').length} בתוקף, ${soon} פגים בקרוב${expired ? `, ${expired} פגי תוקף` : ''}`
    : 'עוד אין מוצרים שמורים'

  const text = query.trim().toLowerCase()
  const visible = items
    .filter((i) => (category === 'all' || i.cat === category) && (!status || getStatus(i.warEnd, soonDays).key === status) && (!text || matches(i, text)))
    .sort((a, b) => urgency(a) - urgency(b))

  const firstName = String(displayName || '').trim().split(/\s+/)[0]

  return (
    <>
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : 'המוצרים והמסמכים שלי'}
        subtitle={subtitle}
        actions={
          items.length > 0 && (
            <>
              <Button to="/scan" variant="secondary" icon="document_scanner" iconClass="text-primary">
                סריקת קבלה
              </Button>
              <Button to="/add" icon="add">
                הוספת מוצר
              </Button>
            </>
          )
        }
      />
      {!items.length && <EmptyState />}
      {items.length > 0 && (
        <>
          <SoonBanner reminders={reminders} />
          <DashboardStats stats={dashboardStats(items, soonDays)} status={status} onStatus={pickStatus} />
          <WarrantyTimeline timeline={warrantyTimeline(items, soonDays)} />
          <div ref={listRef} className="-mb-sm flex min-h-[32px] scroll-mt-6 flex-wrap items-center gap-3">
            <h2 className="font-heading text-headline-sm text-on-surface">{status ? STATUS_TITLES[status] : 'כל המוצרים'}</h2>
            {status && (
              <button
                type="button"
                onClick={() => pickStatus('')}
                className="inline-flex min-h-[32px] items-center gap-xs rounded-full bg-primary-soft px-3 text-label-md text-on-primary-soft"
              >
                הצגת הכל
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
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
          <section className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 md:gap-md lg:grid-cols-3 lg:gap-lg">
            {!visible.length && (
              <p className="py-section text-center text-on-surface-variant md:col-span-2 lg:col-span-3">
                לא נמצאו מוצרים שמתאימים לחיפוש ולסינון.
              </p>
            )}
            {visible.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </section>
        </>
      )}
    </>
  )
}
