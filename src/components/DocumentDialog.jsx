import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { documentTitle, isImage } from '../lib/products.js'
import { buttonClass } from './Button.jsx'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

const KIND_ICONS = { warranty: 'verified_user', insurance: 'shield', repair: 'build' }
export const fileIcon = (file) => KIND_ICONS[file.kind] || (isImage(file) ? 'receipt_long' : 'picture_as_pdf')
export const fileNote = (file) =>
  file.ai || `${isImage(file) ? t('תמונה') : 'PDF'}${file.name ? ` • ${file.name}` : ''}`

// צפייה במסמך אחד. product: קישור למוצר. onRemove: כפתור הסרה. שניהם אופציונליים.
export default function DocumentDialog({ file, product, onClose, onRemove }) {
  const { fileUrl } = useData()
  const url = fileUrl(file)
  return (
    <Dialog title={documentTitle(file)} closeText={t('סגירה')} onClose={onClose}>
      {isImage(file) ? (
        <img src={url} alt="" className="max-h-[60vh] w-full rounded-lg bg-surface-container object-contain" />
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'w-fit')}>
          <Icon name="open_in_new" size={18} />
          <span>{t('פתיחת ה-PDF')}</span>
        </a>
      )}
      {file.ai && <p className="text-body-md text-on-surface-variant">{file.ai}</p>}
      {product && (
        <Link to={`/product/${product.id}`} className="self-start py-sm text-label-lg text-primary hover:underline">
          {t('מעבר לדף של {name}', { name: product.name })}
        </Link>
      )}
      {onRemove && (
        <button type="button" onClick={onRemove} className="self-start py-sm text-label-md text-error hover:underline">
          {t('הסרת המסמך מהמוצר')}
        </button>
      )}
    </Dialog>
  )
}
