import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { base64ToFile } from '../lib/files.js'
import { phoneLink, qrSvg, randomCode } from '../lib/qr.js'
import { t } from '../lib/i18n.js'

const POLL_EVERY = 2000
const MAX_WAIT = 15 * 60e3

// המחשב מציג QR, הטלפון מצלם, והתמונה מגיעה לכאן דרך Supabase
export function usePhoneCapture(onPhotos) {
  const [svg, setSvg] = useState('')
  const [status, setStatus] = useState({ text: t('ממתין לתמונה מהטלפון…'), ok: true })
  const callback = useRef(onPhotos)
  callback.current = onPhotos

  useEffect(() => {
    let active = true
    let busy = false
    let timer
    const code = randomCode()
    const poll = randomCode()

    const start = async () => {
      const { error } = await supabase.rpc('cap_start', { p_code: code, p_poll: poll })
      if (!active) return
      if (error) return setStatus({ text: t('הצילום מהטלפון לא זמין כרגע. אפשר להעלות מהמחשב.'), ok: false })
      setSvg(qrSvg(phoneLink('/phone-capture', code)))
      const startedAt = Date.now()
      timer = setInterval(async () => {
        if (Date.now() - startedAt > MAX_WAIT) {
          clearInterval(timer)
          return setStatus({ text: t('הקוד פג תוקף. סגרו את החלון ונסו שוב.'), ok: false })
        }
        if (busy) return
        busy = true
        const { data } = await supabase.rpc('cap_take', { p_code: code, p_poll: poll })
        busy = false
        if (!active || !data?.length) return
        clearInterval(timer)
        callback.current(data.map((p, i) => base64ToFile(p.data, t('צילום-מהטלפון-{n}.jpg', { n: i + 1 }), p.mime)))
      }, POLL_EVERY)
    }
    start()
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  return { svg, status }
}
