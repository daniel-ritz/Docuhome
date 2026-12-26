import { addYears } from '../lib/dates.js'
import Button from './Button.jsx'
import Card, { IconBadge } from './Card.jsx'
import { CategorySelect, inputClass, Label, TextField } from './Field.jsx'
import FileList from './FileList.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ScanStatus from './ScanStatus.jsx'

const WARRANTY_YEARS = [
  [1, 'שנה'],
  [2, 'שנתיים'],
  [3, '3 שנים'],
]

// טופס מוצר מלא, להוספה ולעריכה
export default function ProductForm({ form, cancelTo }) {
  const { draft, scan, nameMissing, busy, saving, setField, setValue, addFiles, removeFile, save } = form
  const field = (name) => ({ name, value: draft[name], onChange: setField })
  const showMore = Boolean(draft.insCo || draft.serial || draft.brand)

  return (
    <Card className="max-w-4xl">
      <form onSubmit={save} noValidate className="flex flex-col gap-lg p-md sm:p-xl">
        <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
          <TextField label="שם המוצר" placeholder="לדוגמה: מדיח כלים אינטגרלי בוש" aria-invalid={nameMissing} {...field('name')} />
          <CategorySelect value={draft.cat} onChange={setField} />
          <TextField label="חנות / ספק" placeholder="לדוגמה: מחסני חשמל" {...field('store')} />
          <TextField label="מחיר רכישה (₪)" type="number" placeholder="2490" {...field('price')} />
          <TextField label="תאריך רכישה" type="date" {...field('buyDate')} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="warEnd">
              <Label>תאריך סיום אחריות</Label>
            </label>
            <div className="flex flex-wrap items-center gap-sm">
              <div className="min-w-[160px] flex-1">
                <input id="warEnd" type="date" className={`${inputClass()} tabular-nums`} {...field('warEnd')} />
              </div>
              {WARRANTY_YEARS.map(([years, text]) => {
                const value = addYears(draft.buyDate, years)
                const active = draft.warEnd === value
                return (
                  <button
                    key={years}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setValue('warEnd', value)}
                    className={`min-h-[44px] rounded-md border px-3 text-label-md transition-colors duration-state lg:min-h-[40px] ${active ? 'border-primary bg-primary-soft text-on-primary-soft' : 'border-outline-variant bg-surface-container-low text-on-surface hover:bg-primary-soft'}`}
                  >
                    {text}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-sm">
          <Label>העלאת קבלה או תעודת אחריות</Label>
          <FilePicker
            multiple
            droppable
            onFiles={(files) => addFiles(files)}
            className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-low p-xl text-center transition-colors duration-state hover:border-primary"
          >
            <IconBadge>
              <Icon name="cloud_upload" size={24} />
            </IconBadge>
            <div className="flex flex-col gap-xs">
              <span className="text-title-md text-on-surface">
                <span className="lg:hidden">צלמו או בחרו תמונה של המסמך</span>
                <span className="hidden lg:inline">גררו קובץ לכאן או לחצו לבחירת תמונה</span>
              </span>
              <span className="text-body-md text-on-surface-variant">
                סוכן ה-AI יקרא את המסמך וימלא את הפרטים לבד • JPG, PNG או PDF
              </span>
            </div>
          </FilePicker>
          <ScanStatus scan={scan} />
          <FileList files={draft.files} onRemove={removeFile} />
        </div>

        <details className="rounded-lg border border-outline-variant" open={showMore || undefined}>
          <summary className="flex cursor-pointer items-center gap-sm px-md py-3 text-label-lg text-on-surface">
            <Icon name="shield" className="text-primary" />
            פרטים נוספים: דגם, מספר סידורי וביטוח
          </summary>
          <div className="grid grid-cols-1 gap-lg p-md pt-xs md:grid-cols-2">
            <TextField label="מותג ודגם" placeholder="לדוגמה: Bosch WAN28" {...field('brand')} />
            <TextField label="מספר סידורי" {...field('serial')} />
            <TextField label="חברת ביטוח" {...field('insCo')} />
            <TextField label="מספר פוליסה" {...field('insNo')} />
            <TextField label="הביטוח בתוקף עד" type="date" {...field('insEnd')} />
          </div>
        </details>

        <label className="flex flex-col gap-1.5">
          <Label>הערות נוספות</Label>
          <textarea
            rows="3"
            placeholder="מספר דגם, פרטי מתקין, או תנאי אחריות מיוחדים..."
            className={inputClass()}
            {...field('notes')}
          />
        </label>

        <div className="flex items-center justify-end gap-3 border-t border-outline-variant pt-md">
          <Button variant="secondary" to={cancelTo}>
            ביטול
          </Button>
          <Button type="submit" icon="check" disabled={busy || saving}>
            שמירת מוצר
          </Button>
        </div>
      </form>
    </Card>
  )
}
