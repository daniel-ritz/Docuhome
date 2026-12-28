// זוכר בדפדפן הזה שכבר יש למבקר חשבון, כדי שלא יראה שוב את דף הנחיתה.
// נשמר רק סימון "כן", בלי שם, אימייל או פרטי כניסה.
const KEY = 'docuhome-has-account'
// כניסה שנשמרה מביקור קודם: גם מי שנרשם לפני שהיה דף נחיתה נחשב מבקר חוזר
const SAVED_LOGIN = /^sb-.+-auth-token$/

export function rememberAccount() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // הדפדפן חוסם שמירה: בפעם הבאה יוצג דף הנחיתה
  }
}

export function hasAccount() {
  try {
    return localStorage.getItem(KEY) === '1' || Object.keys(localStorage).some((key) => SAVED_LOGIN.test(key))
  } catch {
    return false
  }
}
