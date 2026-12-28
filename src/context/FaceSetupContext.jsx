import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { authErrorText, passkeyErrorText, passkeysSupported } from '../lib/authErrors.js'
import Dialog from '../components/Dialog.jsx'
import { TextField } from '../components/Field.jsx'
import { useAuth } from './AuthContext.jsx'
import { useData } from './DataContext.jsx'
import { useToast } from './ToastContext.jsx'
import { rich, t } from '../lib/i18n.js'

const FaceSetupContext = createContext(() => {})
// מחזיר פונקציה שמתחילה הגדרה של כניסה עם זיהוי פנים
export const useFaceSetup = () => useContext(FaceSetupContext)

const THREE_DAYS = 3 * 864e5

export function FaceSetupProvider({ children }) {
  const { recovery, endRecovery, loginMethod } = useAuth()
  const { ready, settings, saveSettings } = useData()
  const toast = useToast()
  const [dialog, setDialog] = useState(null) // offer | done

  const setupFace = useCallback(async () => {
    if (!passkeysSupported()) return toast(t('הדפדפן הזה לא תומך בזיהוי פנים'))
    toast(t('בחלון שנפתח בחרו בטלפון וסרקו את ה-QR'))
    const { error } = await supabase.auth.registerPasskey()
    if (error) return toast(passkeyErrorText(error))
    await saveSettings({ faceOnly: true, faceLater: undefined }).catch(() => {})
    setDialog('done')
  }, [saveSettings, toast])

  // אחרי כניסה עם סיסמה מציעים להגדיר זיהוי פנים
  useEffect(() => {
    if (!ready) return
    const method = loginMethod.current
    if (method !== 'password' || settings.faceOnly || settings.faceLater > Date.now() || !passkeysSupported()) return
    const timer = setTimeout(() => {
      loginMethod.current = null
      setDialog('offer')
    }, 700)
    return () => clearTimeout(timer)
  }, [ready, settings, loginMethod])

  const later = () => {
    setDialog(null)
    saveSettings({ faceLater: Date.now() + THREE_DAYS }).catch(() => {})
  }

  const saveNewPassword = async (form) => {
    const password = form.get('password')
    if (password.length < 8) return toast(t('לפחות 8 תווים'))
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return toast(authErrorText(error))
    endRecovery()
    toast(t('הסיסמה עודכנה'))
  }

  return (
    <FaceSetupContext.Provider value={setupFace}>
      {children}
      {ready && dialog === 'offer' && !recovery && (
        <Dialog
          title={t('רוצים להיכנס מעכשיו עם זיהוי פנים?')}
          okText={t('כן, בואו נגדיר')}
          onClose={later}
          onSubmit={() => {
            setDialog(null)
            setupFace()
          }}
        >
          <p className="text-body-lg">
            {t('במקום סיסמה: בכל כניסה יופיע במחשב קוד QR, סורקים אותו בטלפון ומאשרים בזיהוי פנים.')}
          </p>
          <ol className="flex list-decimal flex-col gap-xs ps-5 text-body-md text-on-surface-variant">
            <li>{t('לוחצים "כן, בואו נגדיר".')}</li>
            <li>
              {rich('בחלון שנפתח בוחרים {device}.', { device: <strong>{t('טלפון או טאבלט')}</strong> })}
            </li>
            <li>{t('סורקים את ה-QR בטלפון ומאשרים בזיהוי פנים.')}</li>
          </ol>
          <p className="text-label-md text-on-surface-variant">{t('הסיסמה ממשיכה לעבוד, זו פשוט עוד דרך מהירה להיכנס.')}</p>
        </Dialog>
      )}
      {ready && dialog === 'done' && (
        <Dialog title={t('זיהוי הפנים הוגדר ✓')} closeText={t('סגירה')} onClose={() => setDialog(null)}>
          <p className="text-body-lg">
            {rich('מעכשיו אפשר להיכנס עם {method}.', { method: <strong>{t('כניסה עם זיהוי פנים בטלפון')}</strong> })}
          </p>
          <p className="text-body-md text-on-surface-variant">{t('הכניסה עם מייל וסיסמה ממשיכה לעבוד כרגיל.')}</p>
        </Dialog>
      )}
      {recovery && (
        <Dialog title={t('בחירת סיסמה חדשה')} okText={t('שמירה')} onClose={endRecovery} onSubmit={saveNewPassword}>
          <TextField label={t('סיסמה חדשה (לפחות 8 תווים)')} name="password" type="password" autoComplete="new-password" />
        </Dialog>
      )}
    </FaceSetupContext.Provider>
  )
}
