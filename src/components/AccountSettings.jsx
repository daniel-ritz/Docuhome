import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useFaceSetup } from '../context/FaceSetupContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { authErrorText } from '../lib/authErrors.js'
import { supabase } from '../lib/supabase.js'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import { TextField } from './Field.jsx'
import SettingsSection from './SettingsSection.jsx'

export function ProfileSettings() {
  const { user } = useAuth()
  const { settings, displayName, saveSettings } = useData()
  const toast = useToast()
  const profile = settings.profile || {}

  const save = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const value = (name) => String(form.get(name)).trim()
    try {
      await saveSettings({ profile: { name: value('name'), email: value('email'), phone: value('phone') } })
      toast('הפרופיל נשמר')
    } catch {
      toast('השמירה נכשלה')
    }
  }

  return (
    <SettingsSection icon="person" title="פרופיל אישי">
      <form onSubmit={save} className="flex flex-col gap-5" noValidate>
        <div className="grid grid-cols-1 gap-md md:grid-cols-3">
          <TextField label="שם מלא" name="name" autoComplete="name" defaultValue={displayName} />
          <TextField label="אימייל" name="email" type="email" placeholder="name@example.com" defaultValue={profile.email ?? user?.email} />
          <TextField label="טלפון להתראות" name="phone" type="tel" placeholder="05X-XXXXXXX" defaultValue={profile.phone} />
        </div>
        <Button type="submit" className="self-start">
          שמירת פרופיל
        </Button>
      </form>
    </SettingsSection>
  )
}

export function PasswordSettings() {
  const toast = useToast()
  const [error, setError] = useState('')

  const save = async (e) => {
    e.preventDefault()
    const formElement = e.currentTarget
    const form = new FormData(formElement)
    const password = form.get('password')
    if (password.length < 8) return setError('הסיסמה צריכה להיות לפחות 8 תווים')
    if (password !== form.get('repeat')) return setError('הסיסמאות לא זהות')
    const { error: failure } = await supabase.auth.updateUser({ password })
    if (failure) return setError(authErrorText(failure))
    setError('')
    formElement.reset()
    toast('הסיסמה עודכנה')
  }

  return (
    <SettingsSection icon="lock" title="סיסמה">
      <form onSubmit={save} className="flex flex-col gap-md" noValidate>
        <div className="grid grid-cols-1 gap-md md:grid-cols-2">
          <TextField label="סיסמה חדשה (לפחות 8 תווים)" name="password" type="password" autoComplete="new-password" />
          <TextField label="שוב, לאימות" name="repeat" type="password" autoComplete="new-password" />
        </div>
        {error && (
          <p role="alert" className="text-label-md text-error">
            {error}
          </p>
        )}
        <Button type="submit" className="self-start">
          עדכון סיסמה
        </Button>
      </form>
    </SettingsSection>
  )
}

export function FaceSettings() {
  const { settings } = useData()
  const setupFace = useFaceSetup()

  if (settings.faceOnly)
    return (
      <SettingsSection
        icon="face"
        title="כניסה עם זיהוי פנים"
        subtitle="זיהוי פנים פעיל: אפשר להיכנס בסריקת QR בטלפון, וגם עם מייל וסיסמה כרגיל."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="success" icon="verified_user">
            זיהוי פנים פעיל
          </Badge>
          <Button variant="secondary" icon="add" iconSize={18} onClick={setupFace}>
            הוספת טלפון נוסף
          </Button>
        </div>
      </SettingsSection>
    )
  return (
    <SettingsSection
      icon="face"
      title="כניסה עם זיהוי פנים"
      subtitle="מגדירים פעם אחת, ומאז אפשר להיכנס גם בסריקת QR בטלפון ואישור בזיהוי פנים, בלי להקליד סיסמה."
    >
      <ol className="flex list-decimal flex-col gap-xs pr-5 text-body-md text-on-surface-variant">
        <li>לוחצים על הכפתור למטה.</li>
        <li>
          בחלון שנפתח בוחרים <strong>טלפון או טאבלט</strong> (iPhone, iPad או Android).
        </li>
        <li>סורקים את ה-QR במצלמה של הטלפון ומאשרים בזיהוי פנים. הטלפון שומר את המפתח.</li>
      </ol>
      <Button icon="add" onClick={setupFace} className="self-start">
        הגדרת זיהוי פנים
      </Button>
    </SettingsSection>
  )
}
