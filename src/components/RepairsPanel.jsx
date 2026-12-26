import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate, toIsoDate, today } from '../lib/dates.js'
import { formatMoney } from '../lib/products.js'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import { TextField } from './Field.jsx'

function Repair({ repair, latest }) {
  return (
    <li className="relative flex flex-wrap items-start justify-between gap-md rounded-lg border border-outline-variant bg-surface-container-low p-md">
      <span
        className={`absolute -right-[33px] top-5 h-3.5 w-3.5 rounded-full border-2 border-surface ${latest ? 'bg-primary' : 'bg-outline-variant'}`}
      />
      <div className="flex min-w-0 flex-col gap-xs">
        <span className={`text-label-md tabular-nums ${latest ? 'text-primary' : 'text-on-surface-variant'}`}>
          {formatDate(repair.date)}
        </span>
        <h3 className="break-words text-title-md text-on-surface">{repair.desc || 'תיקון'}</h3>
        {repair.who && <p className="text-body-md text-on-surface-variant">טכנאי: {repair.who}</p>}
      </div>
      {repair.cost && (
        <span className="rounded-full border border-outline-variant bg-surface px-3 py-xs text-label-lg tabular-nums text-on-surface">
          {formatMoney(repair.cost)}
        </span>
      )}
    </li>
  )
}

export default function RepairsPanel({ product }) {
  const { updateItem } = useData()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const repairs = [...(product.repairs || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const add = async (form) => {
    const value = (name) => String(form.get(name)).trim()
    const repair = { date: value('date'), cost: value('cost'), desc: value('desc'), who: value('who') }
    if (!repair.desc && !repair.who) return toast('צריך לכתוב מה תוקן או מי תיקן')
    setAdding(false)
    try {
      await updateItem(product.id, (p) => {
        p.repairs = [...(p.repairs || []), repair]
      })
      toast('התיקון נשמר')
    } catch {
      toast('השמירה נכשלה')
    }
  }

  return (
    <div className="flex flex-col gap-md">
      <div className="flex justify-end">
        <Button variant="soft" icon="add" iconSize={18} onClick={() => setAdding(true)}>
          תיעוד תיקון חדש
        </Button>
      </div>
      {repairs.length ? (
        <ol className="relative flex flex-col gap-md border-r-2 border-outline-variant pr-lg">
          {repairs.map((repair, i) => (
            <Repair key={i} repair={repair} latest={i === 0} />
          ))}
        </ol>
      ) : (
        <p className="text-body-md text-on-surface-variant">עוד לא תועדו תיקונים.</p>
      )}
      {adding && (
        <Dialog title="תיעוד תיקון חדש" okText="שמירה" onClose={() => setAdding(false)} onSubmit={add}>
          <div className="grid grid-cols-1 gap-md md:grid-cols-2">
            <TextField label="תאריך" name="date" type="date" defaultValue={toIsoDate(today())} />
            <TextField label="עלות (₪)" name="cost" type="number" />
          </div>
          <TextField label="מה תוקן" name="desc" />
          <TextField label="מי תיקן" name="who" />
        </Dialog>
      )}
    </div>
  )
}
