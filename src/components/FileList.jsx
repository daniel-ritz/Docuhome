import { useData } from '../context/DataContext.jsx'
import { documentTitle, isImage } from '../lib/products.js'
import Badge from './Badge.jsx'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

// הקבצים שצורפו בטופס
export default function FileList({ files, onRemove }) {
  const { fileUrl } = useData()
  if (!files.length) return null
  return (
    <div className="flex flex-col gap-3">
      {files.map((file) => (
        <div
          key={file.path}
          className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-md"
        >
          <div className="flex min-w-0 items-center gap-3">
            {isImage(file) ? (
              <img src={fileUrl(file)} alt="" className="h-12 w-12 rounded-md border border-outline-variant object-cover" />
            ) : (
              <Icon name="picture_as_pdf" size={22} className="text-primary" />
            )}
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-label-lg text-on-surface">{documentTitle(file)}</span>
              <span className="break-words text-label-md text-on-surface-variant">{file.ai || file.name}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-sm">
            {file.kind && <Badge tone="success">{t('נסרק')}</Badge>}
            <button
              type="button"
              onClick={() => onRemove(file.path)}
              aria-label={t('הסרת קובץ')}
              className="h-11 w-11 rounded-md text-outline hover:bg-surface-container hover:text-error"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
