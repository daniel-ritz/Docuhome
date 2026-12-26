import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { authErrorText, passkeyErrorText, passkeysSupported } from '../lib/authErrors.js'
import Dialog from '../components/Dialog.jsx'
import { TextField } from '../components/Field.jsx'
import { useAuth } from './AuthContext.jsx'
import { useData } from './DataContext.jsx'
import { useToast } from './ToastContext.jsx'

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
    if (!passkeysSupported()) return toast('הדפדפן הזה לא תומך בזיהוי פנים')
    toast('בחלון שנפתח בחרו בטלפון וסרקו את ה-QR')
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
    if (password.length < 8) return toast('לפחות 8 תווים')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return toast(authErrorText(error))
    endRecovery()
    toast('הסיסמה עודכנה')
  }

  return (
    <FaceSetupContext.Provider value={setupFace}>
      {children}
      {ready && dialog === 'offer' && !recovery && (
        <Dialog
          title="רוצים להיכנס מעכשיו עם זיהוי פנים?"
          okText="כן, בואו נגדיר"
          onClose={later}
          onSubmit={() => {
            setDialog(null)
            setupFace()
          }}
        >
          <p className="text-body-lg">
            במקום סיסמה: בכל כניסה יופיע במחשב קוד QR, סורקים אותו בטלפון ומאשרים בזיהוי פנים.
          </p>
          <ol className="flex list-decimal flex-col gap-xs pr-5 text-body-md text-on-surface-variant">
            <li>לוחצים "כן, בואו נגדיר".</li>
            <li>
              בחלון שנפתח בוחרים <strong>טלפון או טאבלט</strong>.
            </li>
            <li>סורקים את ה-QR בטלפון ומאשרים בזיהוי פנים.</li>
          </ol>
          <p className="text-label-md text-on-surface-variant">הסיסמה ממשיכה לעבוד, זו פשוט עוד דרך מהירה להיכנס.</p>
        </Dialog>
      )}
      {ready && dialog === 'done' && (
        <Dialog title="זיהוי הפנים הוגדר ✓" closeText="סגירה" onClose={() => setDialog(null)}>
          <p className="text-body-lg">
            מעכשיו אפשר להיכנס עם <strong>כניסה עם זיהוי פנים בטלפון</strong>.
          </p>
          <p className="text-body-md text-on-surface-variant">הכניסה עם מייל וסיסמה ממשיכה לעבוד כרגיל.</p>
        </Dialog>
      )}
      {recovery && (
        <Dialog title="בחירת סיסמה חדשה" okText="שמירה" onClose={endRecovery} onSubmit={saveNewPassword}>
          <TextField label="סיסמה חדשה (לפחות 8 תווים)" name="password" type="password" autoComplete="new-password" />
        </Dialog>
      )}
    </FaceSetupContext.Provider>
  )
}
