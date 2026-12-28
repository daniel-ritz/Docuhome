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
import { rich, t } from '../lib/i18n.js'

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
      toast(t('הפרופיל נשמר'))
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  return (
    <SettingsSection icon="person" title={t('פרופיל אישי')}>
      <form onSubmit={save} className="flex flex-col gap-5" noValidate>
        <div className="grid grid-cols-1 gap-md md:grid-cols-3">
          <TextField label={t('שם מלא')} name="name" autoComplete="name" defaultValue={displayName} />
          <TextField label={t('אימייל')} name="email" type="email" placeholder="name@example.com" defaultValue={profile.email ?? user?.email} />
          <TextField label={t('טלפון')} name="phone" type="tel" placeholder="05X-XXXXXXX" defaultValue={profile.phone} />
        </div>
        <Button type="submit" className="self-start">
          {t('שמירת פרופיל')}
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
    if (password.length < 8) return setError(t('הסיסמה צריכה להיות לפחות 8 תווים'))
    if (password !== form.get('repeat')) return setError(t('הסיסמאות לא זהות'))
    const { error: failure } = await supabase.auth.updateUser({ password })
    if (failure) return setError(authErrorText(failure))
    setError('')
    formElement.reset()
    toast(t('הסיסמה עודכנה'))
  }

  return (
    <SettingsSection icon="lock" title={t('סיסמה')}>
      <form onSubmit={save} className="flex flex-col gap-md" noValidate>
        <div className="grid grid-cols-1 gap-md md:grid-cols-2">
          <TextField label={t('סיסמה חדשה (לפחות 8 תווים)')} name="password" type="password" autoComplete="new-password" />
          <TextField label={t('שוב, לאימות')} name="repeat" type="password" autoComplete="new-password" />
        </div>
        {error && (
          <p role="alert" className="text-label-md text-error">
            {error}
          </p>
        )}
        <Button type="submit" className="self-start">
          {t('עדכון סיסמה')}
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
        title={t('כניסה עם זיהוי פנים')}
        subtitle={t('זיהוי פנים פעיל: אפשר להיכנס בסריקת QR בטלפון, וגם עם מייל וסיסמה כרגיל.')}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="success" icon="verified_user">
            {t('זיהוי פנים פעיל')}
          </Badge>
          <Button variant="secondary" icon="add" iconSize={18} onClick={setupFace}>
            {t('הוספת טלפון נוסף')}
          </Button>
        </div>
      </SettingsSection>
    )
  return (
    <SettingsSection
      icon="face"
      title={t('כניסה עם זיהוי פנים')}
      subtitle={t('מגדירים פעם אחת, ומאז אפשר להיכנס גם בסריקת QR בטלפון ואישור בזיהוי פנים, בלי להקליד סיסמה.')}
    >
      <ol className="flex list-decimal flex-col gap-xs ps-5 text-body-md text-on-surface-variant">
        <li>{t('לוחצים על הכפתור למטה.')}</li>
        <li>
          {rich('בחלון שנפתח בוחרים {device} (iPhone, iPad או Android).', { device: <strong>{t('טלפון או טאבלט')}</strong> })}
        </li>
        <li>{t('סורקים את ה-QR במצלמה של הטלפון ומאשרים בזיהוי פנים. הטלפון שומר את המפתח.')}</li>
      </ol>
      <Button icon="add" onClick={setupFace} className="self-start">
        {t('הגדרת זיהוי פנים')}
      </Button>
    </SettingsSection>
  )
}
