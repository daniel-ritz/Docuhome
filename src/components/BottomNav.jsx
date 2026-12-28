import { Link } from 'react-router-dom'
import { useNavigation } from '../hooks/useNavigation.js'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

// תפריט תחתון, בנייד בלבד
export default function BottomNav() {
  const links = useNavigation()
  return (
    <nav
      aria-label={t('תפריט ראשי')}
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-outline-variant bg-surface px-xs pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          aria-current={link.active ? 'page' : undefined}
          className={`flex min-w-0 flex-1 flex-col items-center gap-xs py-sm text-label-md ${link.active ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className={`relative flex h-8 w-14 items-center justify-center rounded-full ${link.active ? 'bg-primary-soft' : ''}`}>
            <Icon name={link.icon} size={22} />
            {link.count > 0 && (
              <span className="absolute right-1.5 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-xs text-label-md tabular-nums text-on-primary">
                {link.count}
              </span>
            )}
          </span>
          <span>{link.short}</span>
        </Link>
      ))}
    </nav>
  )
}
