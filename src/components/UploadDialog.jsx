import { useState } from 'react'
import { usePhoneCapture } from '../hooks/usePhoneCapture.js'
import { IconBadge } from './Card.jsx'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'

function Option({ icon, title, text, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-1 flex-col items-center gap-3 rounded-lg border border-outline-variant bg-surface p-lg transition-colors duration-state hover:border-primary hover:bg-primary-soft"
    >
      <IconBadge className="h-14 w-14 rounded-full">
        <Icon name={icon} size={26} />
      </IconBadge>
      <span className="text-title-md text-on-surface">{title}</span>
      <span className="text-label-md text-on-surface-variant">{text}</span>
    </button>
  )
}

function PhoneCapture({ photo, onPhotos }) {
  const { svg, status } = usePhoneCapture(onPhotos)
  return (
    <div className="flex flex-col items-center gap-md text-center">
      {svg ? (
        <div
          role="img"
          aria-label="קוד QR לצילום בטלפון"
          className="h-[200px] w-[200px] rounded-md border border-outline-variant bg-surface p-sm"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="grid h-[200px] w-[200px] place-items-center rounded-md border border-outline-variant text-outline">
          <Icon name="qr_code_2" size={32} />
        </div>
      )}
      <ol className="flex list-decimal flex-col gap-xs pr-5 text-right text-body-md text-on-surface-variant">
        <li>סורקים את הקוד עם המצלמה של הטלפון</li>
        <li>{photo ? 'מצלמים את המוצר' : 'מצלמים את המסמך'}</li>
        <li>{photo ? 'התמונה מופיעה כאן לבד' : 'התמונה מופיעה כאן לבד וה-AI ממלא את הפרטים'}</li>
      </ol>
      <p className={`text-label-md ${status.ok ? 'text-primary' : 'text-error'}`} aria-live="polite">
        {status.text}
      </p>
    </div>
  )
}

// במחשב: בחירה בין קובץ מהמחשב לצילום בטלפון
export default function UploadDialog({ photo, onComputer, onPhotos, onClose }) {
  const [phone, setPhone] = useState(false)
  return (
    <Dialog title={phone ? 'צילום בטלפון' : photo ? 'איך להוסיף את התמונה?' : 'איך להוסיף את המסמך?'} onClose={onClose}>
      {phone ? (
        <PhoneCapture photo={photo} onPhotos={onPhotos} />
      ) : (
        <div className="flex gap-md">
          <Option icon="upload_file" title="העלאה מהמחשב" text={photo ? 'תמונה ששמורה במחשב' : 'תמונה או PDF ששמורים במחשב'} onClick={onComputer} />
          <Option
            icon="photo_camera"
            title="צילום בטלפון"
            text="סורקים קוד, מצלמים, והתמונה עולה לכאן לבד"
            onClick={() => setPhone(true)}
          />
        </div>
      )}
    </Dialog>
  )
}
