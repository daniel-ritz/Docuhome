import { SUPABASE_KEY, SUPABASE_URL } from './config.js'
import { supabase } from './supabase.js'

const FAILED = 'הכניסה עם Google נכשלה. נסו שוב, או התחברו עם אימייל וסיסמה'

// כשהכניסה עם Google כבויה ב-Supabase, המעבר לשם מציג דף שגיאה טכני. לכן בודקים לפני שיוצאים מהאתר.
async function googleEnabled() {
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
    if (!response.ok) return true
    const { external } = await response.json()
    return external?.google !== false
  } catch {
    return true
  }
}

// מעביר את הדפדפן לבחירת חשבון ב-Google. מחזיר הודעת שגיאה אם אי אפשר לעבור.
export async function startGoogleLogin() {
  if (!(await googleEnabled())) return 'הכניסה עם Google עוד לא הופעלה. בינתיים התחברו עם אימייל וסיסמה.'
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      // תמיד לבחור חשבון, כי במחשב משפחתי יכולים להיות כמה
      queryParams: { prompt: 'select_account' },
    },
  })
  return error ? FAILED : null
}

// חזרה בלי כניסה (ביטול או תקלה) מגיעה עם error בכתובת, אחרי ? או אחרי #
export function readReturnError() {
  const { search, hash } = window.location
  const params = [new URLSearchParams(search), new URLSearchParams(hash.slice(1))].find((p) => p.has('error'))
  if (!params) return null
  if (params.get('error_code') === 'otp_expired') return 'הקישור מהמייל כבר לא בתוקף. בקשו קישור חדש'
  return params.get('error') === 'access_denied' ? 'הכניסה בוטלה. אפשר לנסות שוב' : FAILED
}
