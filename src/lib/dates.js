import { isEnglish } from './appearance.js'

const pad = (n) => String(n).padStart(2, '0')
const DAY = 864e5

export const today = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

// '2026-12-26' -> Date, או null אם התאריך ריק או לא תקין
export const parseDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const toIsoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// 05/03/2027. באנגלית "5 Mar 2027", כי בארה"ב קוראים 05/03 כמו 3 במאי.
export const formatDate = (value) => {
  const d = parseDate(value)
  if (d && isEnglish()) return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '—'
}

export const daysLeft = (value) => {
  const d = parseDate(value)
  return d ? Math.round((d - today()) / DAY) : null
}

export const addYears = (value, years) => {
  const d = parseDate(value) || today()
  return toIsoDate(new Date(d.getFullYear() + years, d.getMonth(), d.getDate()))
}

export const addMonths = (value, months) => {
  const d = parseDate(value)
  return d ? toIsoDate(new Date(d.getFullYear(), d.getMonth() + months, d.getDate())) : ''
}

const count = (n, two, many) => (n === 2 ? two : `${n} ${many}`)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

function englishSpan(days) {
  if (days <= 60) return plural(days, 'day')
  const months = Math.round(days / 30.44)
  if (months < 24) return months === 12 ? '1 year' : plural(months, 'month')
  const halves = Math.round((days / 365.25) * 2)
  return `${Math.floor(halves / 2)}${halves % 2 ? '½' : ''} years`
}

// פרק זמן במילים: "14 ימים", "חודשיים", "3 שנים וחצי"
export const formatSpan = (days) => {
  if (isEnglish()) return englishSpan(days)
  if (days === 1) return 'יום אחד'
  if (days <= 60) return count(days, 'יומיים', 'ימים')
  const months = Math.round(days / 30.44)
  if (months < 24) return months === 12 ? 'שנה' : count(months, 'חודשיים', 'חודשים')
  const halves = Math.round((days / 365.25) * 2)
  return count(Math.floor(halves / 2), 'שנתיים', 'שנים') + (halves % 2 ? ' וחצי' : '')
}

export const relativeDays = (n) => {
  const english = isEnglish()
  if (n === 0) return english ? 'today' : 'היום'
  if (n === 1) return english ? 'tomorrow' : 'מחר'
  if (n === -1) return english ? 'yesterday' : 'אתמול'
  const text = formatSpan(Math.abs(n))
  if (english) return n < 0 ? `${text} ago` : `in ${text}`
  return n < 0 ? `לפני ${text}` : `בעוד ${text}`
}
