import { useState } from 'react'
import Button from '../components/Button.jsx'
import { inputClass } from '../components/Field.jsx'
import PhoneCard, { ExpiredCode, PhoneMessage } from '../components/PhoneCard.jsx'
import { usePhoneCode } from '../hooks/usePhoneCode.js'
import { authErrorText, passkeyErrorText, passkeysSupported } from '../lib/authErrors.js'
import { createTemporaryClient } from '../lib/supabase.js'
import { t } from '../lib/i18n.js'

// נפתח בטלפון אחרי סריקת ה-QR של מסך הכניסה: מאשרים, והמחשב נכנס לחשבון
export default function PhoneLoginPage() {
  const code = usePhoneCode()
  const [client] = useState(createTemporaryClient)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [approved, setApproved] = useState(null) // password | face
  const showError = (text) => setMessage({ text, ok: false })

  if (!code) return <ExpiredCode />

  const approve = async (session, method) => {
    const { data, error } = await client.rpc('qr_approve', { p_code: code, p_refresh: session.refresh_token })
    if (error || !data) return showError(t('הקוד פג תוקף. רעננו את דף הכניסה במחשב וסרקו שוב'))
    setMessage(null)
    setApproved(method)
  }

  const run = async (work) => {
    setBusy(true)
    setMessage(null)
    try {
      await work()
    } finally {
      setBusy(false)
    }
  }

  const withFace = () =>
    run(async () => {
      if (!passkeysSupported()) return showError(t('הדפדפן בטלפון לא תומך בזיהוי פנים. אשרו עם אימייל וסיסמה'))
      const { data, error } = await client.auth.signInWithPasskey()
      if (error || !data?.session) return showError(error ? passkeyErrorText(error) : t('האישור נכשל. נסו שוב'))
      await approve(data.session, 'face')
    })

  const withPassword = (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    run(async () => {
      const { data, error } = await client.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: form.get('password'),
      })
      if (error) return showError(authErrorText(error))
      await approve(data.session, 'password')
    })
  }

  const registerFace = () =>
    run(async () => {
      const { error } = await client.auth.registerPasskey()
      if (error) return showError(passkeyErrorText(error))
      setApproved('face')
      setMessage({ text: t('זיהוי פנים הוגדר. בפעם הבאה רק סורקים ומאשרים'), ok: true })
    })

  if (approved)
    return (
      <PhoneCard icon="check_circle" title={t('המחשב נכנס לחשבון ✓')} subtitle={t('אפשר לסגור את הדף הזה.')}>
        {approved === 'password' && passkeysSupported() && (
          <Button variant="soft" className="w-full py-3" disabled={busy} onClick={registerFace}>
            {t('להגדיר זיהוי פנים בטלפון הזה לפעם הבאה')}
          </Button>
        )}
        <PhoneMessage message={message} />
      </PhoneCard>
    )

  return (
    <PhoneCard icon="computer" title={t('כניסה ל-DocuHome במחשב')} subtitle={t('מאשרים כאן, והמחשב נכנס לחשבון שלכם')}>
      <Button icon="face" iconSize={22} className="w-full py-3" disabled={busy} onClick={withFace}>
        {t('אישור עם זיהוי פנים')}
      </Button>
      <details className="text-start">
        <summary className="cursor-pointer py-sm text-center text-label-md text-primary">
          {t('עוד לא הגדרתם זיהוי פנים? אישור עם אימייל וסיסמה')}
        </summary>
        <form onSubmit={withPassword} className="mt-3 flex flex-col gap-3" noValidate>
          <input name="email" type="email" autoComplete="email" aria-label={t('אימייל')} placeholder={t('אימייל')} className={inputClass()} />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            aria-label={t('סיסמה')}
            placeholder={t('סיסמה')}
            className={inputClass()}
          />
          <Button type="submit" variant="secondary" className="w-full py-3" disabled={busy}>
            {t('אישור')}
          </Button>
        </form>
      </details>
      <PhoneMessage message={message} />
    </PhoneCard>
  )
}
