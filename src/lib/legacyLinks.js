// קישורים מהגרסה הקודמת של האתר (עם #) ממשיכים לעבוד
const PATTERNS = [
  [/^#qr=([A-Za-z0-9_-]{20,})$/, (m) => `/phone-login#${m[1]}`],
  [/^#cap=([A-Za-z0-9_-]{20,})$/, (m) => `/phone-capture#${m[1]}`],
  [/^#product-([\w-]+)$/, (m) => `/product/${m[1]}`],
  [/^#edit-([\w-]+)$/, (m) => `/product/${m[1]}/edit`],
  [/^#(add|scan|reminders|settings)$/, (m) => `/${m[1]}`],
  [/^#dashboard$/, () => '/'],
]

export function redirectLegacyLink() {
  const { pathname, hash } = window.location
  if (pathname !== '/' && pathname !== '/index.html') return
  for (const [pattern, target] of PATTERNS) {
    const match = hash.match(pattern)
    if (match) {
      window.history.replaceState(null, '', target(match))
      return
    }
  }
}
