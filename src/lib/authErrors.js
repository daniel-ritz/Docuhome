import { t } from './i18n.js'
const AUTH = [
  [/Invalid login credentials/i, 'האימייל או הסיסמה לא נכונים'],
  [/Email not confirmed/i, 'צריך לאשר את כתובת האימייל. בדקו את תיבת הדואר (גם בספאם)'],
  [/already registered|already been registered/i, 'כבר יש חשבון עם האימייל הזה. נסו להתחבר'],
  [/Password should be at least|weak/i, 'הסיסמה קצרה מדי. לפחות 8 תווים'],
  [/rate limit|too many/i, 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות'],
  [/valid email|invalid format/i, 'כתובת האימייל לא תקינה'],
]
const PASSKEY = [
  [/NotAllowed|not allowed|timed out|cancel|abort/i, 'הכניסה בוטלה או שעבר הזמן. נסו שוב'],
  [/not support|WebAuthn/i, 'הדפדפן הזה לא תומך בכניסה עם זיהוי פנים. נסו Chrome, Safari או Edge מעודכנים'],
  [/disabled|not enabled/i, 'הכניסה עם זיהוי פנים עוד לא הופעלה ב-Supabase'],
  [/not found|no passkey|credential/i, 'לא מצאתי זיהוי פנים שמור לחשבון. היכנסו עם סיסמה והוסיפו אותו בהגדרות'],
]

const find = (list, message) => {
  const match = list.find(([pattern]) => pattern.test(message))
  return match && t(match[1])
}

export const authErrorText = (error) => {
  const message = String(error?.message || '')
  return find(AUTH, message) || message || t('משהו השתבש. נסו שוב')
}
export const passkeyErrorText = (error) => find(PASSKEY, String(error?.message || '')) || authErrorText(error)

export const passkeysSupported = () => Boolean(window.PublicKeyCredential)
