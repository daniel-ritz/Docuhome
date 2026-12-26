import { useState } from 'react'
import Button from '../components/Button.jsx'
import { inputClass } from '../components/Field.jsx'
import PhoneCard, { ExpiredCode, PhoneMessage } from '../components/PhoneCard.jsx'
import { usePhoneCode } from '../hooks/usePhoneCode.js'
import { authErrorText, passkeyErrorText, passkeysSupported } from '../lib/authErrors.js'
import { createTemporaryClient } from '../lib/supabase.js'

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
    if (error || !data) return showError('הקוד פג תוקף. רעננו את דף הכניסה במחשב וסרקו שוב')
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
      if (!passkeysSupported()) return showError('הדפדפן בטלפון לא תומך בזיהוי פנים. אשרו עם אימייל וסיסמה')
      const { data, error } = await client.auth.signInWithPasskey()
      if (error || !data?.session) return showError(error ? passkeyErrorText(error) : 'האישור נכשל. נסו שוב')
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
      setMessage({ text: 'זיהוי פנים הוגדר. בפעם הבאה רק סורקים ומאשרים', ok: true })
    })

  if (approved)
    return (
      <PhoneCard icon="check_circle" title="המחשב נכנס לחשבון ✓" subtitle="אפשר לסגור את הדף הזה.">
        {approved === 'password' && passkeysSupported() && (
          <Button variant="soft" className="w-full py-3" disabled={busy} onClick={registerFace}>
            להגדיר זיהוי פנים בטלפון הזה לפעם הבאה
          </Button>
        )}
        <PhoneMessage message={message} />
      </PhoneCard>
    )

  return (
    <PhoneCard icon="computer" title="כניסה ל-DocuHome במחשב" subtitle="מאשרים כאן, והמחשב נכנס לחשבון שלכם">
      <Button icon="face" iconSize={22} className="w-full py-3" disabled={busy} onClick={withFace}>
        אישור עם זיהוי פנים
      </Button>
      <details className="text-right">
        <summary className="cursor-pointer py-sm text-center text-label-md text-primary">
          עוד לא הגדרתם זיהוי פנים? אישור עם אימייל וסיסמה
        </summary>
        <form onSubmit={withPassword} className="mt-3 flex flex-col gap-3" noValidate>
          <input name="email" type="email" autoComplete="email" aria-label="אימייל" placeholder="אימייל" className={inputClass()} />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            aria-label="סיסמה"
            placeholder="סיסמה"
            className={inputClass()}
          />
          <Button type="submit" variant="secondary" className="w-full py-3" disabled={busy}>
            אישור
          </Button>
        </form>
      </details>
      <PhoneMessage message={message} />
    </PhoneCard>
  )
}
