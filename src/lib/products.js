import { daysLeft, toIsoDate, today } from './dates.js'
import { t } from './i18n.js'

export const CATEGORIES = [
  { id: 'kitchen', name: 'מטבח', icon: 'kitchen' },
  { id: 'tech', name: 'אלקטרוניקה', icon: 'tv' },
  { id: 'furn', name: 'ריהוט', icon: 'chair' },
  { id: 'laundry', name: 'כביסה', icon: 'local_laundry_service' },
  { id: 'elec', name: 'מוצרי חשמל', icon: 'electrical_services' },
  { id: 'other', name: 'אחר', icon: 'inventory_2' },
]
export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[5]

export const DOC_KINDS = {
  receipt: 'קבלה',
  warranty: 'תעודת אחריות',
  insurance: 'פוליסת ביטוח',
  repair: 'חשבונית תיקון',
  manual: 'הוראות הפעלה',
  other: 'מסמך',
}
export const isImage = (file) => (file.type || '').startsWith('image/')
// תמונת המוצר: מה שהמשתמש בחר, או תמונה שצורפה וה-AI זיהה שהיא לא מסמך מוכר
export const productPhoto = (product) =>
  product.photo || (product.files || []).find((f) => isImage(f) && f.kind === 'other')
export const documentTitle = (file) =>
  file.kind ? t(DOC_KINDS[file.kind]) + (file.store ? ` — ${file.store}` : '') : file.name || t('מסמך')

export const formatMoney = (v) => (v || v === 0 ? `₪${Number(v).toLocaleString('en-US')}` : '—')

export const initials = (name) => {
  const parts = String(name || '').trim().split(/\s+/)
  return ((parts[0] || '?')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase()
}

const STATUSES = {
  none: { key: 'none', text: 'ללא אחריות', icon: 'help', badge: 'bg-surface-container text-on-surface-variant', bar: 'bg-outline' },
  expired: { key: 'expired', text: 'פג תוקף', icon: 'error', badge: 'bg-error-container text-on-error-container', bar: 'bg-error' },
  soon: { key: 'soon', text: 'פג בקרוב', icon: 'schedule', badge: 'bg-warning-container text-on-warning-container', bar: 'bg-warning' },
  valid: { key: 'valid', text: 'בתוקף', icon: 'verified', badge: 'bg-success-container text-on-success-container', bar: 'bg-success' },
}

// soonDays: כמה ימים מראש נחשב "פג בקרוב" (מההגדרות של המשתמש)
export const getStatus = (endDate, soonDays) => {
  const n = daysLeft(endDate)
  if (n === null) return STATUSES.none
  if (n < 0) return STATUSES.expired
  return n <= soonDays ? STATUSES.soon : STATUSES.valid
}

export const countAlerts = (items, soonDays) =>
  items
    .flatMap((i) => [i.warEnd, i.insEnd])
    .map(daysLeft)
    .filter((d) => d !== null && d <= soonDays && d >= -30).length

export const PRODUCT_FIELDS = [
  'name', 'cat', 'store', 'price', 'buyDate', 'warEnd', 'serial', 'brand', 'notes', 'insCo', 'insNo', 'insEnd',
]

export const emptyProduct = () => ({
  id: null,
  name: '', cat: '', store: '', price: '', buyDate: toIsoDate(today()), warEnd: '',
  serial: '', brand: '', notes: '', insCo: '', insNo: '', insEnd: '',
  files: [], contacts: [], repairs: [],
})

export const newProductId = () => `i${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// הופך את מה שמולא בטופס למוצר מוכן לשמירה
export const draftToProduct = (draft, existing) => ({
  ...(existing || {}),
  id: draft.id || newProductId(),
  created: existing ? existing.created : Date.now(),
  ...Object.fromEntries(PRODUCT_FIELDS.map((k) => [k, String(draft[k] ?? '').trim()])),
  files: draft.files,
  contacts: draft.contacts || [],
  repairs: draft.repairs || [],
  // מספר החודשים שייך לתאריך הקודם, ולכן לא נשמר אחרי שינוי שלו
  ...(existing && existing.warEnd !== draft.warEnd && { warMonths: undefined }),
})
