import { useRef, useState } from 'react'
import { useToast } from '../context/ToastContext.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import UploadDialog from './UploadDialog.jsx'
import { t } from '../lib/i18n.js'

/**
 * photo: בחירת תמונה של המוצר עצמו (בלי PDF ובלי AI).
 * אזור או כפתור לבחירת קובץ. בנייד נפתחת המצלמה או הגלריה,
 * במחשב בוחרים קודם בין קובץ מהמחשב לצילום בטלפון.
 */
export default function FilePicker({ photo = false, multiple = false, droppable = false, disabled = false, onFiles, className = '', children }) {
  const isDesktop = useIsDesktop()
  const toast = useToast()
  const [choosing, setChoosing] = useState(false)
  const input = useRef(null)
  const openDirectly = useRef(false)

  const send = (list) => {
    const files = multiple ? list : list.slice(0, 1)
    if (files.length) onFiles(files)
  }

  const handleClick = (e) => {
    if (disabled) return e.preventDefault()
    if (!isDesktop || openDirectly.current) return
    e.preventDefault()
    setChoosing(true)
  }

  const fromComputer = () => {
    setChoosing(false)
    openDirectly.current = true
    input.current.click()
    openDirectly.current = false
  }

  const dropProps = droppable && {
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => {
      e.preventDefault()
      if (!disabled) send([...e.dataTransfer.files])
    },
  }

  return (
    <>
      <label
        onClick={handleClick}
        className={`cursor-pointer focus-within:ring-2 focus-within:ring-primary ${disabled ? 'opacity-60' : ''} ${className}`}
        {...dropProps}
      >
        <input
          ref={input}
          type="file"
          accept={photo ? 'image/*' : 'image/*,application/pdf'}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            const files = [...e.target.files]
            e.target.value = ''
            send(files)
          }}
        />
        {children}
      </label>
      {choosing && (
        <UploadDialog
          photo={photo}
          onComputer={fromComputer}
          onClose={() => setChoosing(false)}
          onPhotos={(photos) => {
            setChoosing(false)
            toast(t('התמונה מהטלפון התקבלה'))
            send(photos)
          }}
        />
      )}
    </>
  )
}
