import qrcode from 'qrcode-generator'
import { isEnglish } from './appearance.js'

// קוד סודי אקראי לחיבור בין המחשב לטלפון
export const randomCode = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export const isValidCode = (code) => /^[A-Za-z0-9_-]{20,}$/.test(code || '')

// כשהמחשב באנגלית, גם הדף בטלפון נפתח באנגלית.
// הקוד נמצא אחרי # כדי שלא יישלח לשרת ולא יישמר ביומנים
export const phoneLink = (path, code) => `${window.location.origin}${path}${isEnglish() ? '?lang=en' : ''}#${code}`

export const qrSvg = (text) => {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true })
}
