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

export const formatDate = (value) => {
  const d = parseDate(value)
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

export const relativeDays = (n) => {
  if (n === 0) return 'היום'
  const days = Math.abs(n)
  const text = days > 60 ? `${Math.round(days / 30)} חודשים` : `${days} ימים`
  return n < 0 ? `לפני ${text}` : `בעוד ${text}`
}
