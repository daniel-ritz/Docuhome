import { useNavigate } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button, { buttonClass } from '../components/Button.jsx'
import Card, { IconBadge } from '../components/Card.jsx'
import { CategorySelect, TextField } from '../components/Field.jsx'
import FilePicker from '../components/FilePicker.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ScanStatus from '../components/ScanStatus.jsx'
import { useData } from '../context/DataContext.jsx'
import { mainFile, useProductForm } from '../hooks/useProductForm.js'
import { documentTitle, emptyProduct, isImage } from '../lib/products.js'

// קו סריקה שעובר על הקבלה בזמן שה-AI קורא אותה
function ScanOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="scan-grid absolute inset-0" />
      {['top-3 right-3 border-t-2 border-r-2', 'top-3 left-3 border-t-2 border-l-2', 'bottom-3 right-3 border-b-2 border-r-2', 'bottom-3 left-3 border-b-2 border-l-2'].map((c) => (
        <span key={c} className={`scan-corner absolute h-8 w-8 rounded-sm border-primary ${c}`} />
      ))}
      <div className="scan-line absolute inset-x-0 h-24" />
    </div>
  )
}

function ReceiptCard({ form, receipt }) {
  const { fileUrl } = useData()
  const { draft, scan, busy, addFiles, scanAgain } = form
  const scanning = scan?.state === 'busy'
  return (
    <Card className="flex min-w-0 flex-col gap-5 p-md sm:p-lg lg:col-span-5">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <h2 className="font-heading text-headline-sm text-on-surface">{receipt ? 'הקבלה שהעליתם' : 'שלב 1: מעלים קבלה'}</h2>
        {draft.scanned && (
          <Badge tone="soft" icon="auto_awesome">
            סריקת AI הושלמה
          </Badge>
        )}
      </div>
      {receipt ? (
        <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low">
          {isImage(receipt) ? (
            <div className={`relative ${scanning ? 'scan-active' : ''}`}>
              <img
                src={fileUrl(receipt)}
                alt="תמונת הקבלה"
                className="aspect-[4/3] w-full bg-surface-container object-contain lg:aspect-[3/4]"
              />
              {scanning && <ScanOverlay />}
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-sm p-md text-primary lg:aspect-[3/4]">
              <Icon name="picture_as_pdf" size={64} />
              <span className="break-all text-label-lg">{receipt.name || 'PDF'}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 border-t border-outline-variant bg-surface px-md py-3">
            <div className="flex items-center gap-sm text-primary">
              <Icon name={draft.scanned ? 'check_circle' : 'info'} size={18} />
              <span className="text-label-md">
                {draft.scanned ? `זוהו ${draft.filled || 0} שדות מהמסמך` : 'עוד לא נסרק'}
              </span>
            </div>
            {isImage(receipt) && (
              <button type="button" onClick={scanAgain} disabled={busy} className="text-label-md text-primary hover:underline disabled:opacity-60">
                סריקה מחדש
              </button>
            )}
          </div>
        </div>
      ) : (
        <FilePicker
          droppable
          disabled={busy}
          onFiles={(files) => addFiles(files, { main: true })}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-low p-lg text-center transition-colors duration-state hover:border-primary lg:aspect-[3/4]"
        >
          <IconBadge className="h-14 w-14 rounded-full">
            <Icon name="photo_camera" size={24} />
          </IconBadge>
          <span className="text-title-md">{busy ? 'מעלה את הקבלה…' : 'צלמו או בחרו תמונה של הקבלה'}</span>
          <span className="text-body-md text-on-surface-variant">JPG, PNG או PDF</span>
        </FilePicker>
      )}
      <ScanStatus scan={scan} />
    </Card>
  )
}

function ExtraDocuments({ files, contacts, busy, onFiles }) {
  return (
    <div className="flex flex-col gap-3 border-t border-outline-variant pt-md">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-title-md text-on-surface">מסמכים נוספים (אופציונלי)</h3>
          <p className="text-label-md text-on-surface-variant">
            הוסיפו תעודת אחריות או הוראות הפעלה — נזהה מהן גם מספרי טלפון של ספק ושירות תיקונים.
          </p>
        </div>
        <FilePicker multiple disabled={busy} onFiles={onFiles} className={buttonClass('soft')}>
          <Icon name="add_photo_alternate" size={18} />
          <span className="text-label-md">סריקת תעודת אחריות / מסמך</span>
        </FilePicker>
      </div>
      {files.map((file) => (
        <div
          key={file.path}
          className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-md"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Icon name={file.kind === 'warranty' ? 'verified_user' : 'description'} className="text-primary" />
            <div className="flex min-w-0 flex-col">
              <span className="break-words text-label-lg text-on-surface">{file.name || documentTitle(file)}</span>
              <span className="text-label-md text-on-surface-variant">{file.ai}</span>
            </div>
          </div>
          <Badge tone={file.kind ? 'success' : 'neutral'}>{file.kind ? 'נסרק' : 'נשמר'}</Badge>
        </div>
      ))}
      {contacts.length > 0 && (
        <p className="flex items-center gap-xs text-label-md text-on-surface-variant">
          <Icon name="support_agent" size={16} className="text-primary" />
          חולצו {contacts.length} אנשי קשר לשירות ותיקונים. הם יופיעו בדף המוצר.
        </p>
      )}
    </div>
  )
}

export default function ScanPage() {
  const navigate = useNavigate()
  const form = useProductForm(emptyProduct)
  const { draft, busy, saving, nameMissing, setField, addFiles, save } = form
  const receipt = mainFile(draft)
  // אחרי סריקה השדות נדלקים אחד אחרי השני
  const ORDER = ['name', 'cat', 'store', 'price', 'buyDate', 'warEnd']
  const delay = (name) => ({ animationDelay: `${ORDER.indexOf(name) * 110}ms` })
  const field = (name) => ({ name, value: draft[name], onChange: setField, highlight: draft.scanned, style: delay(name) })

  return (
    <>
      <PageHeader
        title="סריקת קבלה חכמה"
        subtitle="העלו תמונה של הקבלה והמערכת תזהה ותמלא עבורכם את כל הפרטים."
        actions={
          receipt && (
            <FilePicker
              disabled={busy}
              onFiles={(files) => addFiles(files, { main: true })}
              className={buttonClass('secondary')}
            >
              <Icon name="upload_file" className="text-primary" />
              <span>החלפת תמונת קבלה</span>
            </FilePicker>
          )
        }
      />
      <div className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12 lg:gap-xl">
        <ReceiptCard form={form} receipt={receipt} />
        <Card className="flex min-w-0 flex-col gap-lg p-md sm:p-xl lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-md">
            <div className="flex flex-col gap-xs">
              <h2 className="font-heading text-headline-md text-on-surface">{draft.scanned ? 'פרטים שמולאו אוטומטית' : receipt ? 'פרטי המוצר' : 'שלב 2: בודקים ושומרים'}</h2>
              <p className="text-body-md text-on-surface-variant">
                {draft.scanned ? 'בדקו שהפרטים תואמים לקבלה ואשרו את השמירה.' : 'הפרטים יתמלאו כאן לבד אחרי הסריקה. אפשר גם להקליד.'}
              </p>
            </div>
            {draft.scanned && (
              <Badge tone="success" icon="auto_awesome">
                מולא אוטומטית
              </Badge>
            )}
          </div>
          <form onSubmit={save} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <TextField label="שם המוצר" aria-invalid={nameMissing} {...field('name')} />
              <CategorySelect value={draft.cat} onChange={setField} highlight={draft.scanned} style={delay('cat')} />
              <TextField label="חנות" {...field('store')} />
              <TextField label="מחיר כולל מע״מ (₪)" type="number" {...field('price')} />
              <TextField label="תאריך רכישה" type="date" {...field('buyDate')} />
              <TextField
                label={draft.warMonths ? `תוקף אחריות (${draft.warMonths} חודשים)` : 'תוקף אחריות'}
                type="date"
                {...field('warEnd')}
              />
            </div>
            <ExtraDocuments
              files={draft.files.filter((f) => f !== receipt)}
              contacts={draft.contacts}
              busy={busy}
              onFiles={(files) => addFiles(files)}
            />
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant pt-md">
              <Button variant="secondary" disabled={busy} onClick={() => navigate('/add', { state: { draft } })}>
                עריכה ידנית
              </Button>
              <Button type="submit" icon="check_circle" disabled={busy || saving}>
                אישור ושמירת מוצר
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  )
}
