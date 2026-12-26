import { useEffect, useState } from 'react'
import { isValidCode } from '../lib/qr.js'

// הקוד הסודי מה-QR נמצא אחרי # בכתובת. קוראים אותו פעם אחת ומוחקים אותו מהכתובת.
export function usePhoneCode() {
  const [code] = useState(() => window.location.hash.slice(1))
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname)
  }, [])
  return isValidCode(code) ? code : null
}
