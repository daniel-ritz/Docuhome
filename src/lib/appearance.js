import { useSyncExternalStore } from 'react'

// השפה (he / en) ומצב התצוגה (dark / light). נשמרים בדפדפן הזה בלבד, כך שהם עובדים גם לפני הכניסה לחשבון.
// הסקריפט הקצר ב-index.html קובע אותם על תגית <html> עוד לפני שהאתר נטען, וכאן ממשיכים ממנו.
const root = document.documentElement
const listeners = new Set()
const save = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // הדפדפן חוסם שמירה: הבחירה תישמר רק עד סגירת הדף
  }
}
const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getLang = () => (root.lang === 'en' ? 'en' : 'he')
export const isEnglish = () => getLang() === 'en'
export const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark')

export function setLang(lang) {
  root.lang = lang
  root.dir = lang === 'en' ? 'ltr' : 'rtl'
  save('docuhome-lang', lang)
  notify()
}

export function setTheme(theme) {
  root.dataset.theme = theme
  root.style.colorScheme = theme
  // הצבע של פס הדפדפן והשעון בטלפון
  const color = getComputedStyle(root).getPropertyValue('--browser-bar').trim()
  document.querySelector('meta[name="theme-color"]').content = color
  save('docuhome-theme', theme)
  notify()
}

// App משתמש ב-useLang, ולכן החלפת שפה מציירת מחדש את כל האתר בלי לטעון אותו שוב
export const useLang = () => useSyncExternalStore(subscribe, getLang)
export const useTheme = () => useSyncExternalStore(subscribe, getTheme)
