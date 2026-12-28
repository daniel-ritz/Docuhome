import { CATEGORIES } from '../lib/products.js'
import { t } from '../lib/i18n.js'

export const inputClass = (highlight) =>
  `w-full min-w-0 rounded-md border bg-surface px-3.5 py-2.5 text-body-lg text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary lg:text-body-md ${highlight ? 'ai-filled border-primary' : 'border-outline-variant'}`

export function Label({ children }) {
  return <span className="text-label-lg text-on-surface">{children}</span>
}

// highlight: שדה שה-AI מילא, מקבל מסגרת בצבע הראשי
export function TextField({ label, highlight, type = 'text', className = '', ...props }) {
  const number = type === 'number' ? { min: 0, step: 1, inputMode: 'numeric' } : {}
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <Label>{label}</Label>
      <input
        type={type}
        className={`${inputClass(highlight)} ${type === 'text' ? '' : 'tabular-nums'}`}
        {...number}
        {...props}
      />
    </label>
  )
}

export function CategorySelect({ value, highlight, onChange, style }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <Label>{t('קטגוריה')}</Label>
      <select name="cat" value={value} onChange={onChange} style={style} className={inputClass(highlight)}>
        {!value && <option value="">{t('בחרו קטגוריה')}</option>}
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {t(c.name)}
          </option>
        ))}
      </select>
    </label>
  )
}
