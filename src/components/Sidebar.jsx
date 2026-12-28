import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useLogout } from '../hooks/useLogout.js'
import { useNavigation } from '../hooks/useNavigation.js'
import { initials } from '../lib/products.js'
import { IconBadge } from './Card.jsx'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'
import { t } from '../lib/i18n.js'

// תפריט צד, במחשב בלבד
export default function Sidebar() {
  const links = useNavigation()
  const logout = useLogout()
  const { user } = useAuth()
  const { displayName } = useData()
  const name = displayName || t('המשתמש שלי')

  return (
    <aside className="ink-panel sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-e border-outline-variant bg-surface p-lg lg:flex">
      <div className="flex flex-col gap-xl">
        <Link to="/" className="px-sm">
          <Logo />
        </Link>
        <nav aria-label={t('תפריט ראשי')} className="flex flex-col gap-1.5">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={link.active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-md px-3.5 py-2.5 text-label-lg transition-colors duration-state ${link.active ? 'bg-primary-soft text-on-primary-soft' : 'text-on-surface-variant hover:bg-surface-container'}`}
            >
              <Icon name={link.icon} />
              <span>{link.text}</span>
              {link.count > 0 && (
                <span className="ms-auto flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-primary px-1.5 text-label-md tabular-nums text-on-primary">
                  {link.count}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-lg">
        <div className="flex min-w-0 items-center gap-3">
          <IconBadge className="h-10 w-10 rounded-full text-label-lg">{initials(name)}</IconBadge>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-lg text-on-surface">{name}</span>
            <span className="truncate text-label-sm text-on-surface-variant">{user?.email}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label={t('יציאה מהחשבון')}
          className="text-outline transition-colors duration-state hover:text-on-surface"
        >
          <Icon name="logout" />
        </button>
      </div>
    </aside>
  )
}
