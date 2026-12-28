import { Link } from 'react-router-dom'
import { buttonClass } from '../Button.jsx'
import LanguageButton from '../LanguageButton.jsx'
import Logo from '../Logo.jsx'
import { t } from '../../lib/i18n.js'

const LINKS = [
  { href: '#film', text: 'הסרטון' },
  { href: '#try', text: 'סריקה לדוגמה' },
  { href: '#features', text: 'מה מקבלים' },
  { href: '#faq', text: 'שאלות' },
]

export default function LandingHeader() {
  return (
    <header className="landing-header sticky top-0 z-30 border-b border-outline-variant">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-md px-page lg:h-20">
        <Logo />
        <nav aria-label={t('חלקי הדף')} className="hidden items-center gap-xl lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="py-3 text-label-lg text-on-surface-variant hover:text-on-surface">
              {t(link.text)}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-xs sm:gap-md">
          <LanguageButton />
          <Link to="/login" className="px-sm py-3 text-label-lg text-on-surface hover:text-primary">
            {t('כניסה')}
          </Link>
          <Link to="/login" state={{ signup: true }} className={buttonClass('primary', 'hidden min-h-[44px] sm:inline-flex')}>
            {t('התחילו בחינם')}
          </Link>
        </div>
      </div>
    </header>
  )
}
