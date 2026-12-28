import Icon from './Icon.jsx'
import { getStatus } from '../lib/products.js'
import { useData } from '../context/DataContext.jsx'
import { t } from '../lib/i18n.js'

const TONES = {
  soft: 'bg-primary-soft text-on-primary-soft',
  neutral: 'bg-surface-container text-on-surface-variant',
  success: 'bg-success-container text-on-success-container',
}

export default function Badge({ tone, icon, className = '', children }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-label-md ${TONES[tone] || ''} ${className}`}>
      {icon && <Icon name={icon} size={15} />}
      <span>{children}</span>
    </span>
  )
}

export function StatusBadge({ endDate, className = '' }) {
  const { soonDays } = useData()
  const status = getStatus(endDate, soonDays)
  return (
    <Badge icon={status.icon} className={`${status.badge} ${className}`}>
      {t(status.text)}
    </Badge>
  )
}
