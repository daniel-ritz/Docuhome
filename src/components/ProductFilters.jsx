import Icon from './Icon.jsx'
import { inputClass } from './Field.jsx'
import { t } from '../lib/i18n.js'

export default function ProductFilters({ query, onQuery, category, onCategory, categories, placeholder = t('חיפוש לפי שם מוצר או חנות...') }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-md">
      <label className="relative flex w-full items-center md:w-96">
        <span className="sr-only">{t('חיפוש')}</span>
        <Icon name="search" className="pointer-events-none absolute start-3.5 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass()} !ps-10`}
        />
      </label>
      <div className="flex flex-wrap items-center gap-sm" role="group" aria-label={t('סינון')}>
        {[{ id: 'all', name: 'הכל' }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => onCategory(c.id)}
            className={`rounded-full border px-md py-sm text-label-lg transition-colors duration-state ${category === c.id ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container'}`}
          >
            {t(c.name)}
          </button>
        ))}
      </div>
    </section>
  )
}
