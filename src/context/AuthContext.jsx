import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { readReturnError } from '../lib/googleLogin.js'
import { rememberAccount } from '../lib/returning.js'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// חזרה מ-Google או מקישור במייל (אישור חשבון או איפוס סיסמה) מגיעה עם ?code= בכתובת
const cameWithCode = () => /[?&]code=/.test(window.location.search)

export function AuthProvider({ children }) {
  const [returning] = useState(cameWithCode)
  const [returnError, setReturnError] = useState(readReturnError)
  const [booting, setBooting] = useState(returning)
  const [user, setUser] = useState(null)
  const [recovery, setRecovery] = useState(false)
  // איך נכנסו הפעם: password / passkey / qr
  const loginMethod = useRef(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // מי שיש לו חשבון לא יראה שוב את דף הנחיתה, גם אחרי שהכניסה נסגרת
      if (session?.user || returning) rememberAccount()
      if (event === 'INITIAL_SESSION') {
        setBooting(false)
        if (returning && !session) setReturnError('הכניסה לא הושלמה. נסו להתחבר שוב')
        // האתר תמיד נפתח במסך הכניסה: כניסה מביקור קודם נסגרת במכשיר הזה
        if (session && !returning) {
          setTimeout(() => supabase.auth.signOut({ scope: 'local' }), 0)
          return
        }
      }
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') setUser(null)
      // רענון שקט של החיבור לא צריך לטעון הכל מחדש, לכן משווים לפי המזהה
      else if (session?.user) setUser((prev) => (prev?.id === session.user.id ? prev : session.user))
    })
    return () => data.subscription.unsubscribe()
  }, [returning])

  const value = useMemo(
    () => ({
      user,
      recovery,
      loginMethod,
      returnError,
      clearReturnError: () => setReturnError(null),
      endRecovery: () => setRecovery(false),
      signOut: () => supabase.auth.signOut(),
    }),
    [user, recovery, returnError],
  )
  if (booting) return null
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
