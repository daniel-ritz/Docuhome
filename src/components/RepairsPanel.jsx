import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate, toIsoDate, today } from '../lib/dates.js'
import { formatMoney } from '../lib/products.js'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import { TextField } from './Field.jsx'
import Icon from './Icon.jsx'
import { rich, t } from '../lib/i18n.js'

function Repair({ repair, latest, onRemove }) {
  return (
    <li className="relative flex flex-wrap items-start justify-between gap-md rounded-lg border border-outline-variant bg-surface-container-low p-md">
      <span
        className={`absolute -start-[33px] top-5 h-3.5 w-3.5 rounded-full border-2 border-surface ${latest ? 'bg-primary' : 'bg-outline-variant'}`}
      />
      <div className="flex min-w-0 flex-col gap-xs">
        <span className={`text-label-md tabular-nums ${latest ? 'text-primary' : 'text-on-surface-variant'}`}>
          {formatDate(repair.date)}
        </span>
        <h3 className="break-words text-title-md text-on-surface">{repair.desc || t('תיקון')}</h3>
        {repair.who && <p className="text-body-md text-on-surface-variant">{t('טכנאי: {name}', { name: repair.who })}</p>}
      </div>
      <div className="flex items-center gap-xs">
        {repair.cost && (
          <span className="rounded-full border border-outline-variant bg-surface px-3 py-xs text-label-lg tabular-nums text-on-surface">
            {formatMoney(repair.cost)}
          </span>
        )}
        <button
          type="button"
          onClick={onRemove}
          aria-label={t('מחיקת תיקון')}
          className="flex h-11 w-11 items-center justify-center rounded-md text-outline hover:text-error"
        >
          <Icon name="delete" size={18} />
        </button>
      </div>
    </li>
  )
}

export default function RepairsPanel({ product }) {
  const { updateItem } = useData()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const repairs = [...(product.repairs || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const add = async (form) => {
    const value = (name) => String(form.get(name)).trim()
    const repair = { date: value('date'), cost: value('cost'), desc: value('desc'), who: value('who') }
    if (!repair.desc && !repair.who) return toast(t('צריך לכתוב מה תוקן או מי תיקן'))
    setAdding(false)
    try {
      await updateItem(product.id, (p) => {
        p.repairs = [...(p.repairs || []), repair]
      })
      toast(t('התיקון נשמר'))
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  const total = repairs.reduce((sum, r) => sum + (Number(r.cost) || 0), 0)

  const remove = async () => {
    const target = JSON.stringify(removing)
    setRemoving(null)
    try {
      await updateItem(product.id, (p) => {
        const index = (p.repairs || []).findIndex((r) => JSON.stringify(r) === target)
        if (index >= 0) p.repairs.splice(index, 1)
      })
      toast(t('התיקון נמחק'))
    } catch {
      toast(t('המחיקה נכשלה'))
    }
  }

  return (
    <div className="flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="text-body-md text-on-surface-variant">
          {total > 0 &&
            rich('סך הכל שולם על תיקונים: {total}', {
              total: <strong className="tabular-nums text-on-surface">{formatMoney(total)}</strong>,
            })}
        </span>
        <Button variant="soft" icon="add" iconSize={18} onClick={() => setAdding(true)}>
          {t('תיעוד תיקון חדש')}
        </Button>
      </div>
      {repairs.length ? (
        <ol className="relative flex flex-col gap-md border-s-2 border-outline-variant ps-lg">
          {repairs.map((repair, i) => (
            <Repair key={i} repair={repair} latest={i === 0} onRemove={() => setRemoving(repair)} />
          ))}
        </ol>
      ) : (
        <p className="text-body-md text-on-surface-variant">{t('עוד לא תועדו תיקונים.')}</p>
      )}
      {removing && (
        <Dialog title={t('מחיקת תיקון')} okText={t('כן, למחוק')} danger onClose={() => setRemoving(null)} onSubmit={remove}>
          <p className="text-body-lg">
            {rich('למחוק את {name} מהיסטוריית התיקונים?', { name: <strong>{removing.desc || t('התיקון')}</strong> })}
          </p>
        </Dialog>
      )}
      {adding && (
        <Dialog title={t('תיעוד תיקון חדש')} okText={t('שמירה')} onClose={() => setAdding(false)} onSubmit={add}>
          <div className="grid grid-cols-1 gap-md md:grid-cols-2">
            <TextField label={t('תאריך')} name="date" type="date" defaultValue={toIsoDate(today())} />
            <TextField label={t('עלות (₪)')} name="cost" type="number" />
          </div>
          <TextField label={t('מה תוקן')} name="desc" />
          <TextField label={t('מי תיקן')} name="who" />
        </Dialog>
      )}
    </div>
  )
}
