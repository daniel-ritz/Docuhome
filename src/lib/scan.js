import { getLang } from './appearance.js'
import { supabase } from './supabase.js'
import { toBase64 } from './files.js'
import { addMonths, toIsoDate, today } from './dates.js'
import { CATEGORIES, DOC_KINDS } from './products.js'
import { t } from './i18n.js'

const ERRORS = {
  not_setup: 'סריקת ה-AI עוד לא הופעלה בשרת. אפשר למלא את הפרטים ידנית.',
  no_key: 'סריקת ה-AI עוד לא הופעלה בשרת (חסר מפתח Gemini). אפשר למלא את הפרטים ידנית.',
  bad_key: 'מפתח ה-Gemini לא תקין. אפשר למלא את הפרטים ידנית.',
  no_model: 'מודל ה-AI לא זמין כרגע. אפשר למלא את הפרטים ידנית.',
  not_signed_in: 'צריך להתחבר מחדש כדי לסרוק.',
  rate_limited: 'מכסת הסריקות החינמית נגמרה כרגע. מלאו את הפרטים ידנית או נסו שוב מאוחר יותר (המכסה מתחדשת כל יום).',
  image_rejected: 'לא הצלחתי לקרוא את הקובץ. נסו צילום ברור יותר.',
  invalid_json: 'לא הצלחתי להבין את המסמך. נסו צילום ברור יותר.',
  refused: 'ה-AI לא הצליח לעבד את המסמך הזה.',
}
export const scanErrorText = (error, fallback) => (ERRORS[error?.code] ? t(ERRORS[error.code]) : fallback)

const scanError = (code) => Object.assign(new Error(code || 'scan failed'), { code })

// שולח עד 3 תמונות לפונקציה "scan" ב-Supabase, שמעבירה אותן ל-Gemini
export async function scanDocuments(blobs, known) {
  const images = await Promise.all(blobs.slice(0, 3).map(toBase64))
  const { data, error } = await supabase.functions.invoke('scan', {
    body: { images, known, today: toIsoDate(today()), lang: getLang() },
  })
  if (error) {
    let code = ''
    try {
      code = (await error.context.json()).error || ''
    } catch {
      // אין גוף תשובה
    }
    const missing =
      error.context?.status === 404 || ['FunctionsFetchError', 'FunctionsRelayError'].includes(error.name)
    throw scanError(code || (missing ? 'not_setup' : ''))
  }
  if (!data?.result || typeof data.result !== 'object') throw scanError('invalid_json')
  return data.result
}

const DATE_FIELDS = ['buyDate', 'warEnd', 'insEnd']
const SCAN_FIELDS = ['name', 'cat', 'brand', 'serial', 'store', 'buyDate', 'price', 'warEnd', 'insCo', 'insNo', 'insEnd']
const isIsoDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '')
const digits = (v) => String(v || '').replace(/\D/g, '')

function cleanValue(key, value) {
  if (value === null || value === undefined) return ''
  const text = String(value).trim()
  if (DATE_FIELDS.includes(key)) return isIsoDate(text) ? text : ''
  if (key === 'cat') return CATEGORIES.some((c) => c.id === text) ? text : ''
  if (key === 'price') {
    const n = Math.round(parseFloat(text.replace(/[^\d.]/g, '')))
    return Number.isNaN(n) ? '' : String(n)
  }
  return text
}

/**
 * תאריכים שהמסמך מראה שהם מאוחרים מהשמורים, למשל אחרי הארכת אחריות. המשתמש מחליט אם לעדכן.
 * value ריק: כתוב במסמך רק מספר חודשים. לא מחשבים מזה תאריך, כי לא ידוע ממתי ההארכה מתחילה.
 */
function findDateUpdates(result, target) {
  const updates = []
  for (const key of ['warEnd', 'insEnd']) {
    const value = cleanValue(key, result[key])
    if (value && target[key] && value > target[key]) updates.push({ key, current: target[key], value })
  }
  const months = Number(result.warrantyMonths)
  const onlyMonths = months > 0 && !cleanValue('warEnd', result.warEnd) && ['warranty', 'receipt'].includes(result.docType)
  // אם זה בדיוק התאריך השמור, זו האחריות המקורית ואין מה לשאול
  if (onlyMonths && target.warEnd && addMonths(target.buyDate, months) !== target.warEnd)
    updates.unshift({ key: 'warEnd', current: target.warEnd, value: '', months })
  return updates
}

// מעדכן תאריך שהמשתמש אישר. מספר החודשים היה של האחריות הקודמת, ולכן נמחק.
export function setEndDate(target, key, value) {
  target[key] = value
  if (key === 'warEnd') delete target.warMonths
}

/**
 * מכניס את תוצאת הסריקה לתוך target (משנה אותו במקום).
 * paths: המסמכים שנסרקו. overwrite: האם להחליף ערכים שכבר מולאו.
 * dateUpdates: תאריכים מאוחרים יותר שלא הוחלפו, כדי לשאול עליהם.
 */
export function applyScan(result, target, paths, overwrite) {
  let filled = 0
  const keepWarranty = Boolean(target.warEnd) && !overwrite
  for (const key of SCAN_FIELDS) {
    const value = cleanValue(key, result[key])
    if (!value) continue
    const untouchedDate = key === 'buyDate' && target.buyDate === toIsoDate(today())
    if (target[key] && !overwrite && !untouchedDate) continue
    target[key] = value
    filled++
  }

  const months = Number(result.warrantyMonths)
  if (months > 0) {
    if (!keepWarranty) target.warMonths = months
    if ((!target.warEnd || overwrite) && !result.warEnd && target.buyDate) {
      target.warEnd = addMonths(target.buyDate, months)
      filled++
    }
  }

  target.contacts ||= []
  for (const c of Array.isArray(result.contacts) ? result.contacts : []) {
    if (!c?.phone || target.contacts.some((x) => digits(x.phone) === digits(c.phone))) continue
    target.contacts.push({
      role: String(c.role || '').slice(0, 40),
      name: String(c.name || '').slice(0, 80),
      detail: String(c.detail || '').slice(0, 120),
      phone: String(c.phone).slice(0, 30),
      auto: true,
    })
  }

  target.repairs ||= []
  const r = result.repair
  if (r && (r.desc || r.who)) {
    const repair = {
      date: isIsoDate(r.date) ? r.date : '',
      who: String(r.who || ''),
      cost: r.cost ? String(r.cost) : '',
      desc: String(r.desc || ''),
    }
    if (!target.repairs.some((x) => x.date === repair.date && x.desc === repair.desc)) target.repairs.push(repair)
  }

  const summary = typeof result.summary === 'string' ? result.summary.slice(0, 300) : ''
  const kind = DOC_KINDS[result.docType] ? result.docType : 'other'
  for (const file of target.files) {
    if (!paths.includes(file.path)) continue
    file.ai = summary
    file.kind = kind
    if (kind === 'receipt' && target.store) file.store = target.store
  }
  return { filled, summary, kindName: t(DOC_KINDS[kind]), dateUpdates: findDateUpdates(result, target) }
}
