import { daysLeft, parseDate, today } from './dates.js'
import { getStatus } from './products.js'
import { t } from './i18n.js'

const DAY = 864e5
// ציר הזמן מראה חלון סביב היום, כדי שאחריות אחת ארוכה לא תכווץ את כל השאר
const YEARS_BACK = 2
const YEARS_AHEAD = 4

// כל תאריכי הסיום של אחריות וביטוח, מהמוקדם למאוחר
export const reminderList = (items) =>
  items
    .flatMap((product) => [
      { product, endDate: product.warEnd, insurance: false },
      { product, endDate: product.insEnd, insurance: true },
    ])
    .map((r) => ({ ...r, days: daysLeft(r.endDate) }))
    .filter((r) => r.days !== null)
    .sort((a, b) => a.days - b.days)

// מספרים לראש לוח הבקרה: כמה שווים המוצרים שעדיין באחריות, כמה בכל מצב, ומה נגמר הבא
export function dashboardStats(items, soonDays) {
  const counts = { valid: 0, soon: 0, expired: 0, none: 0 }
  let protectedValue = 0
  let next = null
  for (const item of items) {
    const status = getStatus(item.warEnd, soonDays).key
    counts[status] += 1
    if (status === 'valid' || status === 'soon') protectedValue += Number(item.price) || 0
    const n = daysLeft(item.warEnd)
    if (n !== null && n >= 0 && (!next || n < next.days)) next = { item, days: n }
  }
  const documents = items.reduce((sum, i) => sum + (i.files || []).length, 0)
  return { counts, protectedValue, next, documents, withWarranty: counts.valid + counts.soon }
}

/**
 * ציר הזמן של האחריות: לכל מוצר פס מיום הקנייה עד סוף האחריות.
 * מחזיר את המיקום של כל פס באחוזים מתוך הציר, ואת השנים שמסומנות מתחת.
 */
export function warrantyTimeline(items, soonDays, max = 6) {
  const now = today()
  const rows = items
    .map((item) => ({ item, start: parseDate(item.buyDate), end: parseDate(item.warEnd) }))
    .filter((r) => r.end && (r.end - now) / DAY > -365) // מה שפג לפני יותר משנה כבר לא מעניין
    .map((r) => ({ ...r, start: r.start && r.start < r.end ? r.start : new Date(r.end.getFullYear() - 1, r.end.getMonth(), r.end.getDate()) }))
    .sort((a, b) => a.end - b.end)
    .slice(0, max)
  if (!rows.length) return { rows: [], years: [], todayAt: 0 }

  const from = new Date(Math.min(...rows.map((r) => r.start), now.getTime()))
  const to = new Date(Math.max(...rows.map((r) => r.end), now.getTime()))
  const thisYear = now.getFullYear()
  const axisStart = new Date(Math.max(from.getFullYear(), thisYear - YEARS_BACK), 0, 1)
  const axisEnd = new Date(Math.min(to.getFullYear() + 1, thisYear + YEARS_AHEAD), 0, 1)
  const clip = (d) => new Date(Math.min(axisEnd, Math.max(axisStart, d)))
  const span = axisEnd - axisStart
  const at = (d) => ((d - axisStart) / span) * 100

  const years = []
  for (let y = axisStart.getFullYear(); y <= axisEnd.getFullYear(); y++) years.push({ year: y, at: at(new Date(y, 0, 1)) })

  return {
    todayAt: at(now),
    years,
    rows: rows.map(({ item, start: realStart, end: realEnd }) => {
      const start = clip(realStart)
      const end = clip(realEnd)
      return {
        item,
        status: getStatus(item.warEnd, soonDays),
        days: daysLeft(item.warEnd),
        from: at(start),
        width: Math.max(at(end) - at(start), 1.5),
        // כמה מהאחריות כבר עברה, בשביל החלק הכהה של הפס
        used: end > start ? Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)) : 100,
        beyond: realEnd > axisEnd, // נמשך אחרי סוף הציר
      }
    }),
  }
}

export const greeting = (date = new Date()) => {
  const h = date.getHours()
  if (h < 5) return t('לילה טוב')
  if (h < 12) return t('בוקר טוב')
  if (h < 17) return t('צהריים טובים')
  if (h < 21) return t('ערב טוב')
  return t('לילה טוב')
}
