import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useProductUpload } from '../hooks/useProductUpload.js'
import { removeFiles } from '../lib/storage.js'
import { documentTitle, isImage } from '../lib/products.js'
import { buttonClass } from './Button.jsx'
import Card from './Card.jsx'
import Dialog from './Dialog.jsx'
import FilePicker from './FilePicker.jsx'
import Icon from './Icon.jsx'
import ScanStatus from './ScanStatus.jsx'

const KIND_ICONS = { warranty: 'verified_user', insurance: 'shield', repair: 'build' }
const fileIcon = (file) => KIND_ICONS[file.kind] || (isImage(file) ? 'receipt_long' : 'picture_as_pdf')
const fileNote = (file) =>
  file.ai || `${isImage(file) ? 'תמונה' : 'PDF'}${file.name ? ` • ${file.name}` : ''}`

function DocumentDialog({ file, onClose, onRemove }) {
  const { fileUrl } = useData()
  const url = fileUrl(file)
  return (
    <Dialog title={documentTitle(file)} closeText="סגירה" onClose={onClose}>
      {isImage(file) ? (
        <img src={url} alt="" className="max-h-[60vh] w-full rounded-lg bg-surface-container object-contain" />
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'w-fit')}>
          <Icon name="open_in_new" size={18} />
          <span>פתיחת ה-PDF</span>
        </a>
      )}
      {file.ai && <p className="text-body-md text-on-surface-variant">{file.ai}</p>}
      <button type="button" onClick={onRemove} className="self-start py-sm text-label-md text-error hover:underline">
        הסרת המסמך מהמוצר
      </button>
    </Dialog>
  )
}

export default function DocumentsCard({ product }) {
  const { updateItem } = useData()
  const toast = useToast()
  const { scan, busy, addDocuments } = useProductUpload(product.id)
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
      toast('המסמך הוסר')
    } catch {
      toast('השמירה נכשלה')
    }
  }

  return (
    <Card className="flex flex-col gap-md p-md sm:p-lg">
      <div className="flex items-center justify-between gap-sm">
        <h2 className="font-heading text-headline-sm text-on-surface">מסמכים שמורים</h2>
        <FilePicker
          multiple
          disabled={busy}
          onFiles={addDocuments}
          className="inline-flex items-center gap-xs rounded-sm py-sm text-label-md text-primary hover:underline"
        >
          <Icon name="add" size={16} />
          <span>הוספת מסמך</span>
        </FilePicker>
      </div>
      <ScanStatus scan={scan} />
      <div className="flex flex-col gap-3">
        {!files.length && (
          <p className="text-body-md text-on-surface-variant">עוד אין מסמכים. הוסיפו קבלה או תעודת אחריות.</p>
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
              צפייה
            </button>
          </div>
        ))}
      </div>
      {opened && <DocumentDialog file={opened} onClose={() => setOpened(null)} onRemove={remove} />}
    </Card>
  )
}
