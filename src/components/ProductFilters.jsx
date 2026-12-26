import Icon from './Icon.jsx'
import { inputClass } from './Field.jsx'

export default function ProductFilters({ query, onQuery, category, onCategory, categories }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-md">
      <label className="relative flex w-full items-center md:w-96">
        <span className="sr-only">חיפוש מוצרים</span>
        <Icon name="search" className="pointer-events-none absolute right-3.5 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="חיפוש לפי שם מוצר או חנות..."
          className={`${inputClass()} !pr-10`}
        />
      </label>
      <div className="flex flex-wrap items-center gap-sm" role="group" aria-label="סינון לפי קטגוריה">
        {[{ id: 'all', name: 'הכל' }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => onCategory(c.id)}
            className={`rounded-full border px-md py-sm text-label-lg transition-colors duration-state ${category === c.id ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container'}`}
          >
            {c.name}
          </button>
        ))}
      </div>
    </section>
  )
}
