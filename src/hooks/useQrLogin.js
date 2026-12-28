import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { phoneLink, qrSvg, randomCode } from '../lib/qr.js'
import { t } from '../lib/i18n.js'

const POLL_EVERY = 2000
const CODE_LIFETIME = 150000

/**
 * כניסה עם QR, כמו WhatsApp Web: המחשב מציג קוד, הטלפון מאשר, והמחשב נכנס.
 * onApproved נקראת לפני הכניסה, onError אם היא נכשלה.
 */
export function useQrLogin({ enabled, onApproved, onError }) {
  const [svg, setSvg] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!enabled) return
    let active = true
    let busy = false
    let current = null

    const createCode = async () => {
      const code = randomCode()
      const poll = randomCode()
      const { error } = await supabase.rpc('qr_start', { p_code: code, p_poll: poll })
      if (!active) return
      if (error) {
        setSvg('')
        setMessage(t('הכניסה עם QR לא זמינה כרגע'))
        // מנסים שוב רק כשהקוד היה אמור להתחלף
        current = { failed: true, createdAt: Date.now() }
        return
      }
      current = { code, poll, createdAt: Date.now() }
      setSvg(qrSvg(phoneLink('/phone-login', code)))
      setMessage('')
    }

    const checkApproval = async () => {
      const { data: refreshToken } = await supabase.rpc('qr_take', { p_code: current.code, p_poll: current.poll })
      if (!refreshToken || !active) return
      current = null
      setMessage(t('אושר בטלפון, נכנסים…'))
      onApproved()
      const { error } = await supabase.auth.refreshSession({ refresh_token: refreshToken })
      if (error && active) {
        setMessage('')
        onError(t('הכניסה מהטלפון נכשלה. נסו לסרוק שוב'))
      }
    }

    const tick = async () => {
      if (busy || document.hidden) return
      busy = true
      try {
        if (!current || Date.now() - current.createdAt > CODE_LIFETIME) await createCode()
        else if (!current.failed) await checkApproval()
      } catch {
        // בעיית רשת רגעית: ננסה שוב בעוד שתי שניות
      } finally {
        busy = false
      }
    }

    const timer = setInterval(tick, POLL_EVERY)
    tick()
    return () => {
      active = false
      clearInterval(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  return { svg, message }
}
