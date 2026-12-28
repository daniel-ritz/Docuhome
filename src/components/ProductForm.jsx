import { addYears } from '../lib/dates.js'
import Button, { buttonClass } from './Button.jsx'
import Card, { IconBadge } from './Card.jsx'
import DateUpdateDialog from './DateUpdateDialog.jsx'
import { CategorySelect, inputClass, Label, TextField } from './Field.jsx'
import FileList from './FileList.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ScanStatus from './ScanStatus.jsx'
import { t } from '../lib/i18n.js'

const WARRANTY_YEARS = [
  [1, 'שנה'],
  [2, 'שנתיים'],
  [3, '3 שנים'],
]

// השדות שה-AI מילא נדלקים אחד אחרי השני
const SCAN_ORDER = ['name', 'cat', 'store', 'price', 'buyDate', 'warEnd']

function AddMore({ busy, onFiles }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-sm">
      <div className="flex flex-col gap-0.5">
        <Label>{t('מסמכים נוספים (לא חובה)')}</Label>
        <p className="text-label-md text-on-surface-variant">{t('תעודת אחריות או הוראות הפעלה. נזהה מהן גם טלפונים של שירות ותיקונים.')}</p>
      </div>
      <FilePicker multiple disabled={busy} onFiles={onFiles} className={buttonClass('soft', 'min-h-[44px]')}>
        <Icon name="add_photo_alternate" size={18} />
        <span>{t('הוספת מסמך')}</span>
      </FilePicker>
    </div>
  )
}

// טופס מוצר מלא. adding: במסך ההוספה, שבו הקבלה מוצגת בכרטיס נפרד (ReceiptCard).
export default function ProductForm({ form, cancelTo, adding = false, receipt, className = 'max-w-4xl' }) {
  const { draft, scan, nameMissing, busy, saving, setField, setValue, addFiles, removeFile, save, dateUpdates, acceptDate, skipDate } = form
  const field = (name) => ({
    name,
    value: draft[name],
    onChange: setField,
    ...(draft.scanned && draft[name] && SCAN_ORDER.includes(name) && { highlight: true, style: { animationDelay: `${SCAN_ORDER.indexOf(name) * 110}ms` } }),
  })
  const { highlight: warFilled, ...warEnd } = field('warEnd')
  const otherFiles = draft.files.filter((f) => f !== receipt)
  const showMore = Boolean(draft.insCo || draft.serial || draft.brand)

  return (
    <Card className={className}>
      <form onSubmit={save} noValidate className="flex flex-col gap-lg p-md sm:p-xl">
        <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
          <TextField label={t('שם המוצר')} placeholder={t('לדוגמה: מדיח כלים אינטגרלי בוש')} aria-invalid={nameMissing} {...field('name')} />
          <CategorySelect {...field('cat')} />
          <TextField label={t('חנות / ספק')} placeholder={t('לדוגמה: מחסני חשמל')} {...field('store')} />
          <TextField label={t('מחיר רכישה (₪)')} type="number" placeholder="2490" {...field('price')} />
          <TextField label={t('תאריך רכישה')} type="date" {...field('buyDate')} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="warEnd">
              <Label>
                {t('תאריך סיום אחריות')}
                {draft.warMonths ? ` ${t('({months} חודשים)', { months: draft.warMonths })}` : ''}
              </Label>
            </label>
            <input id="warEnd" type="date" className={`${inputClass(warFilled)} tabular-nums`} {...warEnd} />
            <div className="grid grid-cols-3 gap-sm">
              {WARRANTY_YEARS.map(([years, text]) => {
                const value = addYears(draft.buyDate, years)
                const active = draft.warEnd === value
                return (
                  <button
                    key={years}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setValue('warEnd', value)}
                    className={`min-h-[44px] rounded-md border px-3 text-label-md transition-colors duration-state lg:min-h-[36px] ${active ? 'border-primary bg-primary-soft text-on-primary-soft' : 'border-outline-variant bg-surface-container-low text-on-surface hover:bg-primary-soft'}`}
                  >
                    {t(text)}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {adding ? (
          <div className="flex flex-col gap-3">
            <AddMore busy={busy} onFiles={(files) => addFiles(files, { main: !receipt })} />
            <FileList files={otherFiles} onRemove={removeFile} />
            {draft.contacts.length > 0 && (
              <p className="flex items-center gap-xs text-label-md text-on-surface-variant">
                <Icon name="support_agent" size={16} className="text-primary" />
                {t('נמצאו {n} אנשי קשר לשירות. הם יופיעו בדף המוצר.', { n: draft.contacts.length })}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-sm">
            <Label>{t('העלאת קבלה או תעודת אחריות')}</Label>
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
                  <span className="lg:hidden">{t('צלמו או בחרו תמונה של המסמך')}</span>
                  <span className="hidden lg:inline">{t('גררו קובץ לכאן או לחצו לבחירת תמונה')}</span>
                </span>
                <span className="text-body-md text-on-surface-variant">
                  {t('סוכן ה-AI יקרא את המסמך וימלא את הפרטים לבד • JPG, PNG או PDF')}
                </span>
              </div>
            </FilePicker>
            <ScanStatus scan={scan} />
            <FileList files={draft.files} onRemove={removeFile} />
          </div>
        )}

        <details className="rounded-lg border border-outline-variant" open={showMore || undefined}>
          <summary className="flex cursor-pointer items-center gap-sm px-md py-3 text-label-lg text-on-surface">
            <Icon name="shield" className="text-primary" />
            {t('פרטים נוספים: דגם, מספר סידורי וביטוח')}
          </summary>
          <div className="grid grid-cols-1 gap-lg p-md pt-xs md:grid-cols-2">
            <TextField label={t('מותג ודגם')} placeholder={t('לדוגמה: Bosch WAN28')} {...field('brand')} />
            <TextField label={t('מספר סידורי')} {...field('serial')} />
            <TextField label={t('חברת ביטוח')} {...field('insCo')} />
            <TextField label={t('מספר פוליסה')} {...field('insNo')} />
            <TextField label={t('הביטוח בתוקף עד')} type="date" {...field('insEnd')} />
          </div>
        </details>

        <label className="flex flex-col gap-1.5">
          <Label>{t('הערות נוספות')}</Label>
          <textarea
            rows="3"
            placeholder={t('מספר דגם, פרטי מתקין, או תנאי אחריות מיוחדים...')}
            className={inputClass()}
            {...field('notes')}
          />
        </label>

        <div className="flex items-center justify-end gap-3 border-t border-outline-variant pt-md">
          <Button variant="secondary" to={cancelTo}>
            {t('ביטול')}
          </Button>
          <Button type="submit" icon="check" disabled={busy || saving}>
            {t('שמירת מוצר')}
          </Button>
        </div>
      </form>
      <DateUpdateDialog updates={dateUpdates} onAccept={acceptDate} onSkip={skipDate} />
    </Card>
  )
}
