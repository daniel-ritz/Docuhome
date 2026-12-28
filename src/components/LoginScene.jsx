import { useEffect, useRef, useState } from 'react'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useLang, useTheme } from '../lib/appearance.js'
import { createLoginScene, webglAvailable } from '../lib/loginScene.js'

// הסצנה בתלת מימד של מסך הכניסה. נטענת בנפרד, כך ששאר האתר לא מחכה לה.
export default function LoginScene({ className = '' }) {
  const canvas = useRef(null)
  const lang = useLang()
  const theme = useTheme()
  const isDesktop = useIsDesktop()
  const [failed, setFailed] = useState(() => !webglAvailable())

  useEffect(() => {
    if (failed || !canvas.current) return
    try {
      return createLoginScene(canvas.current, { compact: !isDesktop })
    } catch {
      setFailed(true)
    }
  }, [failed, isDesktop, lang, theme])

  if (failed) return <div className={`scene-fallback ${className}`} aria-hidden="true" />
  return <canvas ref={canvas} className={`block h-full w-full touch-pan-y ${className}`} aria-hidden="true" />
}
