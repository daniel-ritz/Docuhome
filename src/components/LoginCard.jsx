import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { startGoogleLogin } from '../lib/googleLogin.js'
import { rememberAccount } from '../lib/returning.js'
import { supabase } from '../lib/supabase.js'
import { authErrorText, passkeyErrorText, passkeysSupported } from '../lib/authErrors.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import Button, { buttonClass } from './Button.jsx'
import Card from './Card.jsx'
import { inputClass, Label, TextField } from './Field.jsx'
import GoogleIcon from './GoogleIcon.jsx'
import QrLoginBox from './QrLoginBox.jsx'

const TEXT = {
  login: {
    title: 'כניסה לחשבון',
    subtitle: 'התחברו כדי לצפות במסמכים ובאחריות של הבית',
    submit: 'כניסה ל-DocuHome',
    question: 'אין לכם חשבון?',
    other: 'הרשמה',
  },
  signup: {
    title: 'יצירת חשבון',
    subtitle: 'נרשמים פעם אחת, והמסמכים נשמרים בענן',
    submit: 'יצירת חשבון',
    question: 'כבר יש לכם חשבון?',
    other: 'כניסה',
  },
}

export default function LoginCard({ emailRef }) {
  const { user, loginMethod, returnError, clearReturnError } = useAuth()
  const { loadError, clearLoadError } = useData()
  const isDesktop = useIsDesktop()
  const location = useLocation()
  // מי שהגיע מכפתור ההרשמה בדף הנחיתה רואה ישר את טופס ההרשמה
  const [mode, setMode] = useState(location.state?.signup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(returnError ? { text: returnError, ok: false } : null) // { text, ok }

  const signup = mode === 'signup'
  const text = TEXT[mode]
  const homeUrl = `${window.location.origin}/`
  const showError = (value) => setMessage({ text: value, ok: false })
  const showInfo = (value) => setMessage({ text: value, ok: true })

  const shown = user
    ? { text: 'טוען את המסמכים שלך…', ok: true }
    : message || (loadError ? { text: loadError, ok: false } : null)

  // ההודעה כבר מוצגת כאן, ולא צריכה להופיע שוב בפעם הבאה
  useEffect(() => {
    if (returnError) clearReturnError()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const googleLogin = async () => {
    clearLoadError()
    setBusy(true)
    showInfo('עוברים ל-Google…')
    const failure = await startGoogleLogin()
    setBusy(false)
    if (failure) showError(failure)
  }

  const submit = async (e) => {
    e.preventDefault()
    clearLoadError()
    const address = email.trim()
    if (!address || !password) return showError('מלאו אימייל וסיסמה')
    if (signup && password.length < 8) return showError('הסיסמה צריכה להיות לפחות 8 תווים')
    setBusy(true)
    setMessage(null)
    loginMethod.current = 'password'
    try {
      if (!signup) {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password })
        if (error) showError(authErrorText(error))
        return
      }
      const { data, error } = await supabase.auth.signUp({
        email: address,
        password,
        options: { data: { full_name: fullName.trim() }, emailRedirectTo: homeUrl },
      })
      if (error) return showError(authErrorText(error))
      rememberAccount()
      if (!data.session) {
        setMode('login')
        showInfo('שלחנו לך אימייל אישור. לחצו על הקישור שבו ואז התחברו.')
      }
    } finally {
      setBusy(false)
    }
  }

  const faceLogin = async () => {
    if (!passkeysSupported()) return showError('הדפדפן הזה לא תומך בכניסה עם זיהוי פנים')
    showInfo('אשרו בחלון שנפתח בזיהוי פנים')
    loginMethod.current = 'passkey'
    const { error } = await supabase.auth.signInWithPasskey()
    if (error) showError(passkeyErrorText(error))
  }

  const forgotPassword = async () => {
    const address = email.trim()
    if (!address) {
      showError('כתבו קודם את כתובת האימייל')
      emailRef.current.focus()
      return
    }
    const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: homeUrl })
    if (error) showError(authErrorText(error))
    else showInfo('שלחנו לך אימייל עם קישור לאיפוס הסיסמה')
  }

  return (
    <Card className="flex flex-col gap-lg p-lg sm:p-xl">
      <div className="flex flex-col gap-xs">
        <h2 className="font-heading text-headline-md text-on-surface">{text.title}</h2>
        <p className="text-body-md text-on-surface-variant">{text.subtitle}</p>
      </div>

      {isDesktop ? (
        <QrLoginBox
          enabled={!user}
          onApproved={() => {
            loginMethod.current = 'qr'
          }}
          onError={showError}
        />
      ) : (
        <Button variant="soft" icon="face" iconSize={22} className="w-full py-3" onClick={faceLogin}>
          כניסה עם זיהוי פנים
        </Button>
      )}

      <button
        type="button"
        className={buttonClass('secondary', 'w-full py-3')}
        disabled={busy || Boolean(user)}
        onClick={googleLogin}
      >
        <GoogleIcon />
        <span>המשך עם Google</span>
      </button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-outline-variant" />
        <span className="text-label-sm text-outline">או באמצעות אימייל</span>
        <div className="h-px flex-1 bg-outline-variant" />
      </div>

      <form className="flex flex-col gap-md" onSubmit={submit} noValidate>
        {signup && (
          <TextField
            label="שם מלא"
            autoComplete="name"
            placeholder="איך לקרוא לכם?"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        )}
        <label className="flex flex-col gap-1.5">
          <Label>כתובת אימייל</Label>
          <input
            ref={emailRef}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass()}
          />
        </label>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password">
              <Label>סיסמה</Label>
            </label>
            {!signup && (
              <button type="button" onClick={forgotPassword} className="text-label-md text-primary hover:underline">
                שכחתי סיסמה?
              </button>
            )}
          </div>
          <input
            id="password"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            placeholder={signup ? 'לפחות 8 תווים' : 'הזינו סיסמה'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass()}
          />
        </div>
        <p role="alert" className={`min-h-[16px] text-label-md ${shown?.ok ? 'text-primary' : 'text-error'}`}>
          {shown?.text}
        </p>
        <Button type="submit" disabled={busy || Boolean(user)} className="w-full py-3">
          {text.submit}
        </Button>
        <p className="text-center text-body-md text-on-surface-variant">
          {text.question}{' '}
          <button
            type="button"
            className="text-label-lg text-primary hover:underline"
            onClick={() => {
              setMode(signup ? 'login' : 'signup')
              setMessage(null)
            }}
          >
            {text.other}
          </button>
        </p>
      </form>
    </Card>
  )
}
