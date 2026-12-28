import { Link } from 'react-router-dom'
import { useLogout } from '../hooks/useLogout.js'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'
import { t } from '../lib/i18n.js'

// פס עליון, בנייד בלבד
export default function MobileHeader() {
  const logout = useLogout()
  return (
    <header className="ink-panel flex items-center justify-between border-b border-outline-variant bg-surface px-page py-3 lg:hidden">
      <Link to="/">
        <Logo />
      </Link>
      <button
        type="button"
        onClick={logout}
        aria-label={t('יציאה מהחשבון')}
        className="flex h-11 w-11 items-center justify-center rounded-md text-on-surface-variant"
      >
        <Icon name="logout" size={22} />
      </button>
    </header>
  )
}
