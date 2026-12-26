import { useEffect, useState } from 'react'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// מספר שרץ מ-0 עד הערך שלו כשהוא מופיע (בלי תנועה למי שביקש פחות תנועה)
export function useCountUp(value, duration = 900) {
  const [shown, setShown] = useState(() => (reduced() ? value : 0))
  useEffect(() => {
    if (reduced()) return setShown(value)
    let frame
    const start = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration)
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])
  return shown
}
