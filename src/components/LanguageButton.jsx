import { setLang, useLang } from '../lib/appearance.js'
import Icon from './Icon.jsx'

// מחליף בין עברית לאנגלית, במסכים שלפני הכניסה. מציג את השפה שאליה עוברים.
export default function LanguageButton({ className = '' }) {
  const other = useLang() === 'en' ? { id: 'he', text: 'עברית' } : { id: 'en', text: 'English' }
  return (
    <button
      type="button"
      lang={other.id}
      onClick={() => setLang(other.id)}
      className={`inline-flex min-h-[44px] items-center gap-xs text-label-lg text-on-surface-variant hover:text-on-surface ${className}`}
    >
      <Icon name="language" size={18} />
      {other.text}
    </button>
  )
}
