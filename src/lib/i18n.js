import { Fragment, createElement } from 'react'
import { isEnglish } from './appearance.js'
import en from './translations.en.js'

// הטקסט בעברית הוא גם המפתח לתרגום. טקסט שעוד לא תורגם מוצג בעברית.
function translate(text, vars) {
  const entry = isEnglish() ? en[text] : undefined
  if (import.meta.env.DEV && isEnglish() && entry === undefined && /[א-ת]/.test(text)) console.warn(`חסר תרגום: ${text}`)
  // תרגום שתלוי במספר (1 product / 2 products) כתוב כפונקציה
  return typeof entry === 'function' ? entry(vars) : (entry ?? text)
}

// t('עוד {span}', { span: '14 ימים' })
export const t = (text, vars = {}) => translate(text, vars).replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all)

// כמו t, כשבתוך המשפט יש רכיב כמו קישור או הדגשה. מחזיר רשימה ל-JSX.
export const rich = (text, vars) =>
  translate(text, vars)
    .split(/\{(\w+)\}/)
    .map((part, i) => createElement(Fragment, { key: i }, i % 2 ? vars[part] : part))
