import { useData } from '../context/DataContext.jsx'
import { isImage } from '../lib/products.js'
import Badge from './Badge.jsx'
import Card, { IconBadge } from './Card.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ScanStatus from './ScanStatus.jsx'
import { t } from '../lib/i18n.js'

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

// קבלה: מעלים או מצלמים, וה-AI ממלא את הטופס שליד
export default function ReceiptCard({ form, receipt }) {
  const { fileUrl } = useData()
  const { draft, scan, busy, addFiles, removeFile, scanAgain } = form
  const scanning = scan?.state === 'busy'
  return (
    <Card className="flex min-w-0 flex-col gap-5 p-md sm:p-lg lg:sticky lg:top-page lg:col-span-5">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <h2 className="font-heading text-headline-sm text-on-surface">{receipt ? t('הקבלה שהעליתם') : t('סריקת קבלה')}</h2>
        {receipt && draft.scanned && (
          <Badge tone="soft" icon="auto_awesome">
            {t('סריקת AI הושלמה')}
          </Badge>
        )}
      </div>
      {receipt ? (
        <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low">
          {isImage(receipt) ? (
            <div className={`relative ${scanning ? 'scan-active' : ''}`}>
              <img
                src={fileUrl(receipt)}
                alt={t('תמונת הקבלה')}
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
          <div className="flex flex-wrap items-center justify-between gap-x-3 border-t border-outline-variant bg-surface px-md py-3">
            <div className="flex items-center gap-sm text-primary">
              <Icon name={draft.scanned ? 'check_circle' : 'info'} size={18} />
              <span className="text-label-md">
                {draft.scanned ? t('זוהו {n} שדות מהמסמך', { n: draft.filled || 0 }) : t('עוד לא נסרק')}
              </span>
            </div>
            <div className="flex items-center gap-md">
              {isImage(receipt) && (
                <button type="button" onClick={scanAgain} disabled={busy} className="min-h-[44px] text-label-md text-primary hover:underline disabled:opacity-60 lg:min-h-0">
                  {t('סריקה מחדש')}
                </button>
              )}
              <FilePicker disabled={busy} onFiles={(files) => addFiles(files, { main: true })} className="flex min-h-[44px] items-center text-label-md text-primary hover:underline lg:min-h-0">
                {t('החלפה')}
              </FilePicker>
              <button type="button" onClick={() => removeFile(receipt.path)} disabled={busy} className="min-h-[44px] text-label-md text-error hover:underline disabled:opacity-60 lg:min-h-0">
                {t('הסרה')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <FilePicker
          droppable
          disabled={busy}
          onFiles={(files) => addFiles(files, { main: true })}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-low p-lg text-center transition-colors duration-state hover:border-primary lg:aspect-square"
        >
          <IconBadge className="h-14 w-14 rounded-full">
            <Icon name="photo_camera" size={24} />
          </IconBadge>
          <span className="text-title-md">{busy ? t('מעלה את הקבלה…') : t('צלמו או בחרו תמונה של הקבלה')}</span>
          <span className="text-body-md text-on-surface-variant">{t('ה-AI יקרא אותה וימלא את הפרטים לבד')}</span>
          <span className="text-body-md text-on-surface-variant">{t('JPG, PNG או PDF')}</span>
        </FilePicker>
      )}
      <ScanStatus scan={scan} />
    </Card>
  )
}
