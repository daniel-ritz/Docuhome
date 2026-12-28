import { useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { countAlerts } from '../lib/products.js'

const LINKS = [
  { to: '/', icon: 'grid_view', text: 'לוח בקרה', short: 'בית' },
  { to: '/add', icon: 'add_circle', text: 'הוספת מוצר', short: 'הוספה' },
  { to: '/scan', icon: 'document_scanner', text: 'סריקת קבלה', short: 'סריקה' },
  { to: '/reminders', icon: 'notifications', text: 'תזכורות', short: 'תזכורות' },
  { to: '/settings', icon: 'settings', text: 'הגדרות', short: 'הגדרות' },
]

// הקישורים של התפריט, עם סימון העמוד הפעיל ומספר התזכורות
export function useNavigation() {
  const { pathname } = useLocation()
  const { items, soonDays } = useData()
  const active = pathname.startsWith('/product/') || pathname === '/documents' ? '/' : pathname
  const alerts = countAlerts(items, soonDays)
  return LINKS.map((link) => ({ ...link, active: link.to === active, count: link.to === '/reminders' ? alerts : 0 }))
}
