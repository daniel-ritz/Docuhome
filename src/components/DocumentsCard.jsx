import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useProductUpload } from '../hooks/useProductUpload.js'
import { removeFiles } from '../lib/storage.js'
import { documentTitle } from '../lib/products.js'
import Card from './Card.jsx'
import DateUpdateDialog from './DateUpdateDialog.jsx'
import DocumentDialog, { fileIcon, fileNote } from './DocumentDialog.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ScanStatus from './ScanStatus.jsx'
import { t } from '../lib/i18n.js'

export default function DocumentsCard({ product }) {
  const { updateItem } = useData()
  const toast = useToast()
  const { scan, busy, addDocuments, dateUpdates, acceptDate, skipDate } = useProductUpload(product.id)
  const [opened, setOpened] = useState(null)
  const files = product.files || []

  const remove = async () => {
    const file = opened
    setOpened(null)
    try {
      await updateItem(product.id, (p) => {
        p.files = p.files.filter((f) => f.path !== file.path)
      })
      if (file.path) removeFiles([file.path])
      toast(t('המסמך הוסר'))
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  return (
    <Card className="flex flex-col gap-md p-md sm:p-lg">
      <div className="flex items-center justify-between gap-sm">
        <h2 className="font-heading text-headline-sm text-on-surface">{t('מסמכים שמורים')}</h2>
        <FilePicker
          multiple
          disabled={busy}
          onFiles={addDocuments}
          className="inline-flex items-center gap-xs rounded-sm py-sm text-label-md text-primary hover:underline"
        >
          <Icon name="add" size={16} />
          <span>{t('הוספת מסמך')}</span>
        </FilePicker>
      </div>
      <ScanStatus scan={scan} />
      <div className="flex flex-col gap-3">
        {!files.length && (
          <p className="text-body-md text-on-surface-variant">{t('עוד אין מסמכים. הוסיפו קבלה או תעודת אחריות.')}</p>
        )}
        {files.map((file, i) => (
          <div
            key={file.path || i}
            className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Icon name={fileIcon(file)} className="text-primary" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-title-md text-on-surface">{documentTitle(file)}</span>
                <span className="break-words text-label-md text-on-surface-variant">{fileNote(file)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpened(file)}
              className="shrink-0 p-sm text-label-md text-primary hover:underline"
            >
              {t('צפייה')}
            </button>
          </div>
        ))}
      </div>
      <DateUpdateDialog updates={dateUpdates} onAccept={acceptDate} onSkip={skipDate} />
      {opened && <DocumentDialog file={opened} onClose={() => setOpened(null)} onRemove={remove} />}
    </Card>
  )
}
