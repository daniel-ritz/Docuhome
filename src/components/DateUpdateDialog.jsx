import { useState } from 'react'
import { formatDate } from '../lib/dates.js'
import Dialog from './Dialog.jsx'
import { TextField } from './Field.jsx'

const TEXTS = {
  warEnd: { title: 'לעדכן את תאריך סיום האחריות?', found: 'לפי המסמך, האחריות בתוקף עד', label: 'תאריך סיום האחריות החדש' },
  insEnd: { title: 'לעדכן את תאריך סיום הביטוח?', found: 'לפי המסמך, הביטוח בתוקף עד', label: 'תאריך סיום הביטוח החדש' },
}

function DateQuestion({ update, onAccept, onSkip }) {
  const { key, current, value, months } = update
  const text = TEXTS[key]
  const [missing, setMissing] = useState(false)

  const submit = (data) => {
    const date = data.get('date')
    if (!date) return setMissing(true)
    onAccept(key, date)
  }

  return (
    <Dialog title={text.title} okText="כן, לעדכן" closeText="להשאיר כמו שהיה" onClose={onSkip} onSubmit={submit}>
      <p className="text-body-lg">
        {value ? (
          <>
            {text.found} <strong className="tabular-nums">{formatDate(value)}</strong>.
          </>
        ) : (
          `במסמך כתובה אחריות ל-${months} חודשים, בלי תאריך סיום. אם זו הארכה, כתבו עד מתי היא בתוקף.`
        )}{' '}
        התאריך ששמור עכשיו: <strong className="tabular-nums">{formatDate(current)}</strong>.
      </p>
      <TextField label={text.label} type="date" name="date" defaultValue={value} aria-invalid={missing} onChange={() => setMissing(false)} />
      {missing && (
        <p role="alert" className="text-label-md text-error">
          צריך לבחור תאריך
        </p>
      )}
      <p className="text-label-md text-on-surface-variant">התזכורות יגיעו לפי התאריך שיישמר.</p>
    </Dialog>
  )
}

// שואל על כל תאריך בנפרד. updates מגיע מ-applyScan, וכלום לא מוחלף בלי אישור.
export default function DateUpdateDialog({ updates, onAccept, onSkip }) {
  const update = updates[0]
  return update ? <DateQuestion key={update.key} update={update} onAccept={onAccept} onSkip={onSkip} /> : null
}
