import { useState } from 'react'
import { buttonClass } from '../components/Button.jsx'
import Icon from '../components/Icon.jsx'
import PhoneCard, { ExpiredCode, PhoneMessage } from '../components/PhoneCard.jsx'
import { usePhoneCode } from '../hooks/usePhoneCode.js'
import { shrinkImage, toBase64 } from '../lib/files.js'
import { supabase } from '../lib/supabase.js'

// נפתח בטלפון אחרי סריקת ה-QR של הוספת מסמך: מצלמים, והתמונה עולה למחשב
export default function PhoneCapturePage() {
  const code = usePhoneCode()
  const [message, setMessage] = useState(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!code) return <ExpiredCode />

  const send = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setMessage({ text: 'שולח למחשב…', ok: true })
    try {
      let photo = await shrinkImage(file, 1800, 0.82)
      if (photo.size > 1.2e6) photo = await shrinkImage(file, 1400, 0.7)
      const { data: base64 } = await toBase64(photo)
      const { data, error } = await supabase.rpc('cap_send', { p_code: code, p_mime: 'image/jpeg', p_data: base64 })
      if (error || !data) {
        setMessage({ text: 'הקוד פג תוקף. במחשב לוחצים שוב על "צילום בטלפון" וסורקים מחדש', ok: false })
        return
      }
      setSent(true)
      setMessage({ text: 'נשלח למחשב ✓ אפשר להסתכל על המסך', ok: true })
    } catch {
      setMessage({ text: 'לא הצלחתי לשלוח את התמונה. נסו שוב', ok: false })
    } finally {
      setBusy(false)
    }
  }

  return (
    <PhoneCard
      icon="receipt_long"
      title="צילום מסמך ל-DocuHome"
      subtitle={
        sent
          ? 'רוצים להוסיף עוד מסמך? במחשב לוחצים שוב על צילום בטלפון וסורקים קוד חדש.'
          : 'מצלמים את הקבלה, והיא עולה ישר למחשב'
      }
    >
      {!sent && (
        <>
          <label className={buttonClass('primary', `w-full cursor-pointer py-md ${busy ? 'opacity-60' : ''}`)}>
            <input type="file" accept="image/*" capture="environment" disabled={busy} className="sr-only" onChange={send} />
            <Icon name="photo_camera" size={24} />
            <span>צילום המסמך</span>
          </label>
          <p className="text-label-sm text-on-surface-variant">
            טיפ: מניחים את הקבלה על משטח כהה, באור טוב, ומצלמים מלמעלה.
          </p>
        </>
      )}
      <PhoneMessage message={message} />
    </PhoneCard>
  )
}
