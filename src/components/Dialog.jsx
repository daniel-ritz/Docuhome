import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Button from './Button.jsx'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

const stop = (e) => e.stopPropagation()

/**
 * חלון קופץ. מוצג כל עוד הרכיב קיים.
 * onSubmit מקבל FormData. בלי okText יש רק כפתור סגירה.
 */
export default function Dialog({ title, okText, closeText = t('ביטול'), danger, onClose, onSubmit, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onSubmit?.(new FormData(e.currentTarget))
  }

  // portal: כדי שהחלון לא יהיה בתוך טופס או תווית של העמוד
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      onClick={stop}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="w-[min(560px,calc(100%-24px))] rounded-xl border border-outline-variant bg-surface p-0 text-on-surface"
    >
      <form className="flex flex-col" onSubmit={submit} noValidate>
        <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-lg py-md">
          <h2 className="font-heading text-headline-sm">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('סגירה')}
            className="h-11 w-11 shrink-0 rounded-md text-outline hover:bg-surface-container"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="flex flex-col gap-md p-lg">{children}</div>
        <div className="flex justify-end gap-3 px-lg pb-lg">
          <Button variant="secondary" onClick={onClose}>
            {closeText}
          </Button>
          {okText && (
            <Button type="submit" variant={danger ? 'danger' : 'primary'}>
              {okText}
            </Button>
          )}
        </div>
      </form>
    </dialog>,
    document.body,
  )
}
